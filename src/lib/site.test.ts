import { afterEach, assert, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { documentationUrl, getPageMetadata, localeUrl, site } from './site';
import { getFeatures } from '@/content/features';
import sitemap from '@/app/sitemap';
import packageInfo from '../../package.json';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('official site metadata', () => {
  it('opens the Inspector guide at its browser-testing section in each language', () => {
    const inspector = getFeatures().find((feature) => feature.slug === 'inspector');
    assert.isDefined(inspector);
    expect(documentationUrl('en', inspector.guide)).toBe(
      'https://docs.orionis-framework.com/en/mcp/testing/#inspect-an-http-server-in-the-browser',
    );
    expect(documentationUrl('es', inspector.guide)).toBe(
      'https://docs.orionis-framework.com/es/mcp/testing/#inspeccionar-un-servidor-http-desde-el-navegador',
    );
  });

  it('links both languages directly to the current documentation pages', () => {
    for (const locale of ['en', 'es'] as const) {
      expect(documentationUrl(locale)).toBe(
        `https://docs.orionis-framework.com/${locale}/getting-started/`,
      );
      for (const page of [
        'getting-started/installation',
        'contribute/guide',
        'contribute/contributors',
      ] as const) {
        expect(documentationUrl(locale, page)).toBe(
          `https://docs.orionis-framework.com/${locale}/${page}/`,
        );
      }
    }
  });

  it('uses the requested author and project installer consistently', () => {
    expect(site.author).toBe('Raul Mauricio U\u00f1ate & Orionis Team');
    expect(packageInfo.author).toBe(site.author);
    expect(site.installCommand).toBe('uvx --from orionis-installer orionis new');
    expect(getPageMetadata('en').authors).toEqual([{ name: site.author }]);
  });

  it('publishes localized canonical URLs and language alternatives', () => {
    for (const locale of ['en', 'es'] as const) {
      expect(getPageMetadata(locale)).toMatchObject({
        alternates: {
          canonical: `${site.url}/${locale}/`,
          languages: { en: `${site.url}/en/`, es: `${site.url}/es/`, 'x-default': `${site.url}/` },
        },
        openGraph: { locale: locale === 'es' ? 'es_ES' : 'en_US', url: localeUrl(locale) },
      });
    }
    expect(getPageMetadata('en').description).not.toBe(getPageMetadata('es').description);
  });

  it('uses the local SEO image with its actual dimensions for social previews', () => {
    expect(getPageMetadata('es')).toMatchObject({
      openGraph: {
        images: [
          { url: `${site.url}/images/seo/seo.png`, width: 1731, height: 909, type: 'image/png' },
        ],
      },
      twitter: { card: 'summary_large_image', images: [{ url: `${site.url}/images/seo/seo.png` }] },
    });
  });

  it('lists only canonical locale pages in the sitemap', () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      `${site.url}/en/`,
      `${site.url}/es/`,
      `${site.url}/en/cosmo/`,
      `${site.url}/es/cosmo/`,
    ]);
    expect(sitemap()[0].alternates?.languages).toEqual({
      en: `${site.url}/en/`,
      es: `${site.url}/es/`,
      'x-default': `${site.url}/`,
    });
    for (const entry of sitemap().filter(({ url }) => url.endsWith('/cosmo/'))) {
      expect(entry.alternates?.languages).toEqual({
        en: `${site.url}/en/cosmo/`,
        es: `${site.url}/es/cosmo/`,
        'x-default': `${site.url}/cosmo/`,
      });
    }
  });

  it('explicitly allows OpenAI crawlers and advertises the public sitemap', () => {
    const robots = readFileSync(resolve('public', 'robots.txt'), 'utf8').replace(/\r\n/g, '\n');
    const groups = robots.trim().split(/\n\s*\n/);

    for (const userAgent of ['*', 'OAI-SearchBot', 'GPTBot', 'ChatGPT-User']) {
      expect(groups).toContain(`User-agent: ${userAgent}\nAllow: /`);
    }

    expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow:\s*\S/im);
  });

  it('allows indexing and following links on both localized pages', () => {
    for (const locale of ['en', 'es'] as const) {
      expect(getPageMetadata(locale).robots).toEqual({ index: true, follow: true });
    }
  });

  it('preserves project sub-paths in canonical and social-image URLs', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/orionis-web');
    const { getPageMetadata: getPrefixedMetadata } = await import('./site');
    expect(getPrefixedMetadata('es')).toMatchObject({
      alternates: { canonical: `${site.url}/orionis-web/es/` },
      openGraph: { images: [{ url: `${site.url}/orionis-web/images/seo/seo.png` }] },
    });
    expect(
      getPrefixedMetadata('es', { path: 'cosmo/', title: 'Conoce a Cosmo', description: 'Cosmo' }),
    ).toMatchObject({
      alternates: { canonical: `${site.url}/orionis-web/es/cosmo/` },
      openGraph: { url: `${site.url}/orionis-web/es/cosmo/`, title: 'Conoce a Cosmo' },
    });
  });
});
