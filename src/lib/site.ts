import type { Metadata } from 'next';
import { asset } from './asset';
import { locales, type Locale } from '@/i18n/routing';

/**
 * Single source of truth for external links and global site metadata.
 */
export const site = {
  name: 'Orionis',
  fullName: 'Orionis Framework',
  author: 'Raul Mauricio U\u00f1ate & Orionis Team',
  url: 'https://orionis-framework.com',
  installCommand: 'uvx --python 3.14 --from orionis-installer orionis new',
  projectCli: 'uv run orionis',
  socialImage: '/images/seo/seo.png',
  sponsorshipEmail: 'raulmauriciounate@gmail.com',
  granian: {
    url: 'https://github.com/emmett-framework/granian',
    logo: '/images/brands/granian.png',
    license: '/licenses/granian-BSD-3-Clause.txt',
  },
  repo: 'https://github.com/orionis-framework/framework',
  docs: 'https://docs.orionis-framework.com',
  reactorGuide: (locale: Locale) => documentationUrl(locale, 'console/reactor'),
  inertiaGuide: (locale: Locale) => documentationUrl(locale, 'inertia'),
  apiReference: 'https://api.orionis-framework.com/',
  inspector: 'https://inspector.orionis-framework.com',
  pypi: 'https://pypi.org/project/orionis/',
} as const;

export type DocumentationPage =
  | 'getting-started'
  | 'getting-started/installation'
  | 'getting-started/quick-start'
  | 'application/container'
  | 'application/container/bindings-and-invocation'
  | 'application/container/facades'
  | 'application/container/scopes-and-concurrency'
  | 'application/paths-and-caching'
  | 'authentication'
  | 'cache'
  | 'cache/caching-values'
  | 'console'
  | 'console/commands-and-arguments'
  | 'console/reactor'
  | 'console/task-scheduling'
  | 'cryptography/encryption'
  | 'cryptography/hashing'
  | 'database/migrations'
  | 'http'
  | 'http-client'
  | 'http/controllers'
  | 'http/middleware'
  | 'http/routing'
  | 'inertia'
  | 'localization'
  | 'logging/configuration'
  | 'mail'
  | 'mail/composing-mail'
  | 'mcp'
  | 'mcp/http-and-clients'
  | 'mcp/servers-and-routes'
  | 'mcp/testing'
  | 'openapi'
  | 'orm'
  | 'orm/models-and-attributes'
  | 'queues'
  | 'queues/jobs-and-dispatch'
  | 'queues/workers'
  | 'realtime'
  | 'realtime/groups-and-deployment'
  | 'realtime/hubs-and-methods'
  | 'realtime/javascript-client'
  | 'realtime/streaming-and-sse'
  | 'realtime/websocket'
  | 'sessions'
  | 'storage'
  | 'testing'
  | 'testing/writing-and-running-tests'
  | 'utilities/guidelines'
  | 'validation'
  | 'views'
  | 'contribute/guide'
  | 'contribute/contributors';

export type DocumentationGuide =
  DocumentationPage | { page: DocumentationPage; anchors: Record<Locale, string> };

/** Use current documentation routes consistently across navigation and calls to action. */
export function documentationUrl(
  locale: Locale,
  guide: DocumentationGuide = 'getting-started',
): string {
  const page = typeof guide === 'string' ? guide : guide.page;
  const anchor = typeof guide === 'string' ? '' : `#${guide.anchors[locale]}`;
  const path = page === 'openapi' ? page : `${page}/`;
  return `${site.docs}/${locale}/${path}${anchor}`;
}

/** Open the Inspector in the same language as the official site. */
export function inspectorUrl(locale: Locale): string {
  return `${site.inspector}/${locale === 'es' ? 'es/' : ''}`;
}

export function reactorCommand(locale: Locale): string {
  return `${site.projectCli} reactor${locale === 'es' ? ' --lang es' : ''}`;
}

export const nav: { key: string; href: string }[] = [
  { key: 'start', href: '#getting-started' },
  { key: 'features', href: '#features' },
  { key: 'architecture', href: '#architecture' },
  { key: 'inertia', href: '#inertia' },
  { key: 'examples', href: '#examples' },
  { key: 'reactor', href: '#reactor' },
  { key: 'openapi', href: '#openapi' },
  { key: 'ecosystem', href: '#ecosystem' },
  { key: 'sponsors', href: '#sponsors' },
];

const metadataContent: Record<Locale, { title: string; description: string }> = {
  en: {
    title: 'Orionis Framework | Async-First Python, Powered by Rust',
    description:
      'Build Python apps with Vue, React or Svelte through Inertia.js. Explore Orionis APIs, OpenAPI, realtime events, the async ORM, MCP tools and the Reactor CLI.',
  },
  es: {
    title: 'Orionis Framework | Python Async-First con motor Rust',
    description:
      'Crea aplicaciones Python con Vue, React o Svelte e Inertia.js. Explora las API de Orionis, OpenAPI, eventos en tiempo real, ORM asíncrono, MCP y la CLI Reactor.',
  },
};

type PagePath = '' | 'cosmo/';

export function localeUrl(locale: Locale, path: PagePath = ''): string {
  return new URL(asset(`/${locale}/${path}`), site.url).href;
}

export function languageAlternates(path: PagePath = '') {
  return {
    ...Object.fromEntries(locales.map((language) => [language, localeUrl(language, path)])),
    'x-default': new URL(asset(`/${path}`), site.url).href,
  };
}

export function getPageMetadata(
  locale: Locale,
  content: { title: string; description: string; path?: PagePath } = metadataContent[locale],
): Metadata {
  const url = localeUrl(locale, content.path);
  const image = {
    url: new URL(asset(site.socialImage), site.url).href,
    width: 1731,
    height: 909,
    type: 'image/png',
    alt: metadataContent[locale].title,
  };

  return {
    metadataBase: new URL(site.url),
    title: content.title,
    description: content.description,
    applicationName: site.fullName,
    other: process.env.GITHUB_SHA ? { 'orionis:revision': process.env.GITHUB_SHA } : undefined,
    authors: [{ name: site.author }],
    creator: site.author,
    publisher: 'Orionis Team',
    keywords: [
      'Orionis',
      'Python',
      'async-first',
      'Granian',
      'ASGI',
      'RSGI',
      'HTTP client',
      'OpenAPI',
      'Swagger UI',
      'WebSockets',
      'SSE',
      'ORM',
      'MCP',
    ],
    alternates: {
      canonical: url,
      languages: languageAlternates(content.path),
    },
    openGraph: {
      type: 'website',
      url,
      siteName: site.fullName,
      title: content.title,
      description: content.description,
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      alternateLocale: locale === 'es' ? ['en_US'] : ['es_ES'],
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.title,
      description: content.description,
      images: [{ url: image.url, alt: image.alt }],
    },
    robots: { index: true, follow: true },
    icons: { icon: asset('/favicon.svg') },
  };
}
