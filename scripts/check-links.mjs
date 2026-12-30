import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { JSDOM } from 'jsdom';
import ts from 'typescript';

const origin = 'https://orionis-framework.com';
const docs = 'https://docs.orionis-framework.com';
const locales = ['en', 'es'];

// A static export renders the active code tab only. The other guide destinations
// are part of the same public route type, even when there is no anchor in the HTML.
function documentationPages(source) {
  const file = ts.createSourceFile('site.ts', source, ts.ScriptTarget.Latest);
  const alias = file.statements.find(
    (node) => ts.isTypeAliasDeclaration(node) && node.name.text === 'DocumentationPage',
  );
  if (!alias) throw new Error('Missing DocumentationPage in src/lib/site.ts');
  const pages = ts.isUnionTypeNode(alias.type) ? alias.type.types : [alias.type];
  return new Set(
    pages.map((type) => {
      if (!ts.isLiteralTypeNode(type) || !ts.isStringLiteral(type.literal))
        throw new Error('Expected a literal path in DocumentationPage');
      return type.literal.text;
    }),
  );
}

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? htmlFiles(path) : entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
}

async function targetFile(outputDirectory, basePath, pathname) {
  const decoded = decodeURIComponent(pathname);
  if (basePath && decoded !== basePath && !decoded.startsWith(`${basePath}/`)) return null;
  const relative = basePath ? decoded.slice(basePath.length) : decoded;
  const candidate = resolve(outputDirectory, `.${relative}`);
  if (candidate !== outputDirectory && !candidate.startsWith(`${outputDirectory}${sep}`))
    return null;
  for (const path of [candidate, join(candidate, 'index.html')]) {
    try {
      if ((await stat(path)).isFile()) return path;
    } catch {
      // Try the directory index used by the static host.
    }
  }
  return null;
}

function readPage(html) {
  // Parse the exported DOM, not snippets embedded in Next.js hydration scripts.
  const { window } = new JSDOM(html);
  const { document } = window;
  const language = document.documentElement.lang;
  const ids = new Set(Array.from(document.querySelectorAll('[id]'), (node) => node.id));
  const references = Array.from(
    document.querySelectorAll('[href],[src]'),
    (node) => node.getAttribute('href') ?? node.getAttribute('src'),
  );
  window.close();
  return { language, ids, references };
}

async function sitemapLocations(url, request) {
  if (new URL(url).origin !== docs) throw new Error(`Unexpected documentation sitemap: ${url}`);
  const response = await request(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const { window } = new JSDOM(await response.text(), { contentType: 'application/xml' });
  const urls = Array.from(window.document.querySelectorAll('loc'), (node) =>
    node.textContent.trim(),
  );
  window.close();
  if (!urls.length) throw new Error(`Empty documentation sitemap: ${url}`);
  return urls;
}

async function checkCatalog(pages, request, failures) {
  const sitemaps = await sitemapLocations(`${docs}/sitemap-index.xml`, request);
  const published = new Set();
  for (const sitemap of sitemaps) {
    for (const url of await sitemapLocations(sitemap, request))
      published.add(url.replace(/\/$/, ''));
  }
  for (const page of pages) {
    for (const locale of locales) {
      const url = `${docs}/${locale}/${page}`;
      if (!published.has(url)) failures.push(`${url}: missing from the documentation sitemap`);
    }
  }
}

async function verifyExternal(url, fragments, request) {
  const response = await request(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!url.startsWith(`${docs}/`)) {
    await response.body?.cancel();
    return;
  }
  const expected = new URL(url);
  const actual = new URL(response.url || url);
  if (
    actual.origin !== docs ||
    actual.pathname.replace(/\/$/, '') !== expected.pathname.replace(/\/$/, '')
  )
    throw new Error(`unexpected documentation redirect to ${actual.href}`);
  const { language, ids } = readPage(await response.text());
  if (language !== expected.pathname.split('/')[1])
    throw new Error(`wrong documentation language: ${language}`);
  for (const fragment of fragments) {
    if (!ids.has(fragment)) throw new Error(`missing documentation anchor #${fragment}`);
  }
}

/** Validate local exports offline. --docs additionally verifies published paths and linked fragments. */
export async function checkLinks({
  outputDirectory = resolve('out'),
  siteSource,
  basePath = (process.env.NEXT_PUBLIC_BASE_PATH?.trim() || '').replace(/\/$/, ''),
  external = false,
  checkDocs = false,
  request = fetch,
} = {}) {
  const failures = [];
  const pages = documentationPages(siteSource ?? (await readFile('src/lib/site.ts', 'utf8')));
  const externalUrls = new Map();
  const documents = new Map();
  const linkedGuides = new Map();
  let localReferences = 0;
  const files = await htmlFiles(outputDirectory);
  if (!files.length) throw new Error('No HTML in the static export. Run npm run build first.');
  for (const file of files) documents.set(file, readPage(await readFile(file, 'utf8')));

  for (const [file, { language, references }] of documents) {
    const relative = file.slice(outputDirectory.length).replaceAll(sep, '/');
    const pathname = relative.replace(/\/index\.html$/, '/');
    const pageUrl = new URL(`${basePath}${pathname}`, origin);
    const locale = pathname.startsWith('/es/') ? 'es' : 'en';
    if (language !== locale)
      failures.push(`${relative}: expected <html lang="${locale}">, got ${language || 'none'}`);
    const guides = new Set();
    if (/^\/(en|es)\//.test(pathname)) linkedGuides.set(pathname, guides);

    for (const reference of references) {
      if (/^(?:data|blob|mailto|tel):/i.test(reference)) continue;
      try {
        const url = new URL(reference, pageUrl);
        if (!['http:', 'https:'].includes(url.protocol)) {
          failures.push(`${relative}: unsupported URL ${reference}`);
          continue;
        }
        const fragment = decodeURIComponent(url.hash.slice(1));
        url.hash = '';
        if (url.origin !== origin) {
          if (url.hostname === 'docs.orionis-framework.com') {
            const slug = url.pathname.slice(4).replace(/\/$/, '');
            if (
              url.origin !== docs ||
              !url.pathname.startsWith(`/${locale}/`) ||
              !pages.has(slug)
            ) {
              failures.push(`${relative}: invalid ${locale} documentation link ${reference}`);
              continue;
            }
            guides.add(slug);
          }
          if (!externalUrls.has(url.href)) externalUrls.set(url.href, new Set());
          if (fragment && url.origin === docs) externalUrls.get(url.href).add(fragment);
          continue;
        }

        localReferences++;
        const target = await targetFile(outputDirectory, basePath, url.pathname);
        if (!target) failures.push(`${relative}: missing page or asset ${reference}`);
        else if (fragment && documents.has(target) && !documents.get(target).ids.has(fragment))
          failures.push(`${relative}: missing anchor ${reference}`);
      } catch (error) {
        failures.push(`${relative}: invalid URL ${reference} (${error.message})`);
      }
    }
  }

  for (const [path, guides] of linkedGuides) {
    const peer = (path.startsWith('/en/') ? '/es' : '/en') + path.slice(3);
    const translated = linkedGuides.get(peer);
    if (!translated) failures.push(`${path}: missing translated page ${peer}`);
    else
      for (const guide of guides) {
        if (!translated.has(guide)) failures.push(`${peer}: missing translated link to ${guide}`);
      }
  }

  if (external || checkDocs) {
    await checkCatalog(pages, request, failures);
    const pending = [...externalUrls].filter(([, fragments]) => external || fragments.size);
    await Promise.all(
      Array.from({ length: Math.min(4, pending.length) }, async () => {
        while (pending.length) {
          const [url, fragments] = pending.pop();
          try {
            await verifyExternal(url, fragments, request);
          } catch (error) {
            failures.push(`${url}: ${error.message}`);
          }
        }
      }),
    );
  }

  return {
    failures: [...new Set(failures)],
    summary:
      `Checked ${files.length} HTML files and ${localReferences} local links/assets; ` +
      `${externalUrls.size} external destinations ${external ? 'verified' : 'found'}. ` +
      (external || checkDocs
        ? `Checked ${pages.size * locales.length} localized guide routes and linked documentation anchors.`
        : 'Use --docs for the published documentation or --external for all destinations.'),
  };
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: { external: { type: 'boolean' }, docs: { type: 'boolean' } },
  });
  try {
    const { failures, summary } = await checkLinks({
      external: values.external,
      checkDocs: values.docs,
    });
    if (failures.length) throw new Error(failures.join('\n'));
    console.log(summary);
  } catch (error) {
    console.error(
      error.code === 'ENOENT'
        ? 'Missing source or static export. Run npm run build before checking links.'
        : error.message,
    );
    process.exitCode = 1;
  }
}
