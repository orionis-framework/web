import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkLinks } from './check-links.mjs';

const docs = 'https://docs.orionis-framework.com';
const siteSource = "export type DocumentationPage = 'getting-started' | 'console/reactor'";

async function fixture(t, pages) {
  const outputDirectory = await mkdtemp(join(tmpdir(), 'orionis-links-'));
  t.after(() => rm(outputDirectory, { recursive: true, force: true }));
  for (const [lang, content] of Object.entries(pages)) {
    const dir = join(outputDirectory, lang);
    await mkdir(dir);
    await writeFile(join(dir, 'index.html'), `<html lang="${lang}"><body>${content}</body></html>`);
  }
  return {
    outputDirectory,
    siteSource,
    basePath: '',
    request: () => assert.fail('Unexpected request'),
  };
}

function published(url) {
  if (url === `${docs}/sitemap-index.xml`) {
    return new Response(
      `<sitemapindex><sitemap><loc>${docs}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
    );
  }
  if (url === `${docs}/sitemap-0.xml`) {
    const entries = [
      'en/getting-started',
      'es/getting-started/',
      'en/console/reactor',
      'es/console/reactor',
    ];
    return new Response(
      `<urlset>${entries.map((path) => `<url><loc>${docs}/${path}</loc></url>`).join('')}</urlset>`,
    );
  }
  if (url === `${docs}/en/getting-started/`)
    return new Response('<html lang="en"><h2 id="first-step">');
  if (url === `${docs}/es/getting-started/`)
    return new Response('<html lang="es"><h2 id="instalación">');
  assert.fail(`Unexpected request: ${url}`);
}

test('checks translated links offline without treating code or hydration data as navigation', async (t) => {
  const site = await fixture(t, {
    en: `<h1 id="top">Welcome</h1><a href="${docs}/en/getting-started/">Docs</a><script>const sample='href="/not-a-route"'</script>`,
    es: `<a href="${docs}/es/getting-started">Guías</a><a href="/web/en/#top">EN</a>`,
  });
  const result = await checkLinks({ ...site, basePath: '/web' });
  assert.deepEqual(result.failures, []);
});

test('rejects links in the wrong language, insecure URLs, unknown guides and missing peers', async (t) => {
  const site = await fixture(t, {
    en: `<a href="${docs}/en/getting-started/">Docs</a>`,
    es: `<a href="${docs}/en/getting-started">Docs</a>
         <a href="http://docs.orionis-framework.com/es/console/reactor">Reactor</a>
         <a href="${docs}/es/retired">Old</a>`,
  });
  const { failures } = await checkLinks(site);
  assert.equal(failures.length, 4);
  assert.ok(
    failures.some((message) => message.includes('missing translated link to getting-started')),
  );
});

test('reports missing local files and fragments and invalid encodings', async (t) => {
  const site = await fixture(t, {
    en: '<a href="#unknown">Broken</a><img src="/gone.png"><a href="#%zz">Bad</a>',
  });
  const { failures } = await checkLinks(site);
  assert.match(failures.join('\n'), /missing anchor #unknown/);
  assert.match(failures.join('\n'), /missing page or asset \/gone.png/);
  assert.match(failures.join('\n'), /invalid URL #%zz/);
  assert.match(failures.join('\n'), /missing translated page \/es\//);
});

test('matches localized fragments, including percent-encoded Unicode, without contacting other sites', async (t) => {
  const site = await fixture(t, {
    en: `<a href="${docs}/en/getting-started/#first-step">Docs</a><a href="https://example.com">Example</a>`,
    es: `<a href="${docs}/es/getting-started/#instalaci%C3%B3n">Guías</a>`,
  });
  const { failures } = await checkLinks({ ...site, checkDocs: true, request: published });
  assert.deepEqual(failures, []);
});

test('finds removed sections and unpublished routes even if the tab is initially hidden', async (t) => {
  const site = await fixture(t, {
    en: `<a href="${docs}/en/getting-started/#deprecated">Docs</a>`,
    es: `<a href="${docs}/es/getting-started/">Guías</a>`,
  });
  const { failures } = await checkLinks({
    ...site,
    siteSource: siteSource + " | 'absent'",
    checkDocs: true,
    request: published,
  });
  assert.equal(failures.length, 3);
  assert.match(failures.join('\n'), /missing documentation anchor #deprecated/);
  assert.match(failures.join('\n'), /en\/absent: missing from/);
  assert.match(failures.join('\n'), /es\/absent: missing from/);
});

test('checks response language and unrelated external HTTP failures when explicitly requested', async (t) => {
  const site = await fixture(t, {
    en: `<a href="${docs}/en/getting-started/">Docs</a><a href="https://example.com">Example</a>`,
    es: `<a href="${docs}/es/getting-started/">Guías</a>`,
  });
  const { failures } = await checkLinks({
    ...site,
    external: true,
    request(url) {
      if (url === 'https://example.com/') return new Response('', { status: 404 });
      if (url === `${docs}/es/getting-started/`) return new Response('<html lang="en">');
      return published(url);
    },
  });
  assert.equal(failures.length, 2);
  assert.match(failures.join('\n'), /wrong documentation language/);
  assert.match(failures.join('\n'), /HTTP 404/);
});
