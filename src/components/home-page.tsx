import { BenchmarkSection } from './benchmark-section';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Blocks,
  Bot,
  Box,
  CalendarDays,
  Check,
  Database,
  FileCog,
  Send,
  ScanSearch,
  FlaskConical,
  FolderOpen,
  Gauge,
  Image as ImageIcon,
  Layers,
  Languages,
  KeyRound,
  Mail,
  Puzzle,
  Radio,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import xml from 'highlight.js/lib/languages/xml';
import { ProjectStarter } from './project-starter';
import { CodeSampleTabs, type CodeSampleTab } from './code-sample-tabs';
import { ArchitectureScene } from './architecture-scene';
import { ProtocolSwitch } from './protocol-switch';
import { RealtimeDiagram } from './realtime-diagram';
import { ReactorSection } from './reactor-section';
import { OpenApiSection } from './openapi-section';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { Cosmo } from './cosmo';
import styles from './home-cosmo.module.css';
import { ecosystemFeatures, featureContent, getFeatures, type IconName } from '@/content/features';
import { codeSamples, openApiRoute } from '@/content/code-samples';
import { inertiaFiles } from '@/content/inertia-samples';
import type { Locale } from '@/i18n/routing';
import { asset } from '@/lib/asset';
import { highlightedCodeNodes } from '@/lib/highlighted-code';
import { documentationUrl, inspectorUrl, site } from '@/lib/site';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';

const syntaxHighlighter = hljs.newInstance();
syntaxHighlighter.registerLanguage('python', python);
syntaxHighlighter.registerLanguage('javascript', javascript);
syntaxHighlighter.registerLanguage('xml', xml);

const lightModernControlKeywords = new Set([
  'as',
  'assert',
  'await',
  'break',
  'case',
  'continue',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'if',
  'import',
  'lazy',
  'match',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const lightModernStorageKeywords = new Set([
  'async',
  'class',
  'def',
  'global',
  'lambda',
  'nonlocal',
]);

const lightModernLogicalOperators = new Set(['and', 'in', 'is', 'not', 'or']);

const lightModernBuiltinTypes = new Set([
  'bool',
  'bytearray',
  'bytes',
  'classmethod',
  'complex',
  'dict',
  'enumerate',
  'filter',
  'float',
  'frozendict',
  'frozenset',
  'int',
  'list',
  'map',
  'memoryview',
  'object',
  'property',
  'range',
  'reversed',
  'set',
  'slice',
  'staticmethod',
  'str',
  'super',
  'tuple',
  'type',
  'zip',
]);

function styleUnclassifiedPythonCalls(highlightedCode: string) {
  const spans = /<span class="([^"]+)">|<\/span>|([^<]+)/g;
  const activeScopes: string[] = [];
  let styledCode = '';

  for (const match of highlightedCode.matchAll(spans)) {
    const [markup, openedScope, text] = match;

    if (openedScope) {
      activeScopes.push(openedScope);
      styledCode += markup;
      continue;
    }

    if (markup === '</span>') {
      activeScopes.pop();
      styledCode += markup;
      continue;
    }

    if (text === undefined) continue;

    const isProtectedText = activeScopes.some(
      (scope) => scope === 'hljs-string' || scope === 'hljs-comment' || scope === 'hljs-meta',
    );

    styledCode += isProtectedText
      ? text
      : text.replace(
          /(^|[^A-Za-z0-9_])([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()/g,
          (_match, prefix: string, name: string) => {
            const scope = /^[A-Z]/.test(name) ? 'hljs-title class_' : 'hljs-title function_';
            return `${prefix}<span class="${scope}">${name}</span>`;
          },
        );
  }

  return styledCode;
}

function applyLightModernPythonScopes(highlightedCode: string) {
  const scopedCode = highlightedCode
    .replace(
      /<span class="hljs-keyword">([A-Za-z_][A-Za-z0-9_]*)<\/span>/g,
      (markup, token: string) => {
        const scope = lightModernControlKeywords.has(token)
          ? 'vscode-control-flow'
          : lightModernStorageKeywords.has(token)
            ? 'vscode-storage'
            : lightModernLogicalOperators.has(token)
              ? 'vscode-logical-operator'
              : undefined;

        return scope ? `<span class="hljs-keyword ${scope}">${token}</span>` : markup;
      },
    )
    .replace(
      /<span class="hljs-built_in">([A-Za-z_][A-Za-z0-9_]*)<\/span>/g,
      (markup, token: string) =>
        lightModernBuiltinTypes.has(token)
          ? `<span class="hljs-built_in vscode-type">${token}</span>`
          : markup,
    );

  return styleUnclassifiedPythonCalls(scopedCode);
}

function highlightPython(code: string) {
  return highlightedCodeNodes(
    applyLightModernPythonScopes(syntaxHighlighter.highlight(code, { language: 'python' }).value),
  );
}

const featureIcons: Record<IconName, LucideIcon> = {
  server: Server,
  layers: Layers,
  flask: FlaskConical,
  terminal: Terminal,
  fileCog: FileCog,
  workflow: Workflow,
  shieldCheck: ShieldCheck,
  box: Box,
  blocks: Blocks,
  puzzle: Puzzle,
  refreshCw: RefreshCw,
  bot: Bot,
  badgeCheck: BadgeCheck,
  database: Database,
  radio: Radio,
  mail: Mail,
  calendar: CalendarDays,
  key: KeyRound,
  folder: FolderOpen,
  languages: Languages,
  send: Send,
  scanSearch: ScanSearch,
};

export default async function HomePage({ locale }: { locale: Locale }) {
  const [translate, messages] = await Promise.all([
    getTranslations({ locale, namespace: 'Home' }),
    getMessages({ locale }),
  ]);
  const features = getFeatures();
  const codeTabs: CodeSampleTab[] = codeSamples.map((sample) => ({
    ...sample,
    label: translate(`examples.labels.${sample.id}`),
    highlightedCode: highlightPython(sample.code),
  }));
  codeTabs.push({
    id: 'inertia',
    label: translate('examples.labels.inertia'),
    href: site.inertiaGuide(locale),
    frameworkLabel: translate('examples.inertiaFiles'),
    files: inertiaFiles.map((file) => ({
      ...file,
      highlightedCode:
        file.language === 'python'
          ? highlightPython(file.code)
          : highlightedCodeNodes(
              syntaxHighlighter.highlight(file.code, { language: file.language }).value,
            ),
    })),
  });
  const examplePoints = [
    { key: 'types', icon: BadgeCheck },
    { key: 'async', icon: Workflow },
    { key: 'di', icon: Box },
  ];
  const pipeline = [
    { key: 'request', icon: Server },
    { key: 'route', icon: Workflow },
    { key: 'middleware', icon: Layers },
    { key: 'controller', icon: Box },
    { key: 'response', icon: ArrowUpRight },
  ];
  const architectureDetails = [
    { key: 'scope', icon: Box },
    { key: 'compile', icon: Gauge },
    { key: 'contracts', icon: Puzzle },
  ] as const;
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div lang={locale} className="site-shell">
        <a className="skip-link" href="#main-content">
          {translate('nav.skip')}
        </a>
        <SiteHeader locale={locale} />
        <main id="main-content" tabIndex={-1}>
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="page-container hero-inner">
              <div className="hero-copy">
                <p className="eyebrow">
                  <span className="status-mark" aria-hidden="true" />
                  {translate('hero.eyebrow')}
                </p>
                <h1 id="hero-title">
                  Orionis{' '}
                  <span>
                    Framework
                    <span className="brand-dot" aria-hidden="true">
                      .
                    </span>
                  </span>
                </h1>
                <p className="hero-tagline">
                  {translate('hero.taglineFirst')}
                  <br />
                  <span>{translate('hero.taglineSecond')}</span>
                </p>
                <p className="hero-description">
                  {translate.rich('hero.description', {
                    frontend: (names) => <a href="#inertia">{names}</a>,
                  })}
                </p>
                <div className="hero-actions">
                  <a href="#getting-started" className="button button-primary">
                    {translate('hero.installCta')}
                    <ArrowRight size={17} aria-hidden="true" />
                  </a>
                  <a
                    href={site.repo}
                    className="button button-secondary"
                    target="_blank"
                    rel="noreferrer"
                    title={translate('hero.starHint')}
                  >
                    <Star size={18} aria-hidden="true" />
                    {translate('hero.starCta')}
                  </a>
                </div>
                <a className={styles.welcome} href={asset(`/${locale}/cosmo/#gallery`)}>
                  <Cosmo variant="wave" decorative className={styles.wave} />
                  <span>
                    <strong>{translate('hero.cosmoGreeting')}</strong>
                    <span className={styles.welcomeLink}>
                      {translate('hero.cosmoStory')} <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </span>
                </a>
                <div className="hero-meta">
                  <span>
                    <BadgeCheck size={16} aria-hidden="true" />
                    {translate('hero.engine')}
                  </span>
                  <span>Python 3.14+</span>
                </div>
              </div>
              <ArchitectureScene
                labels={{
                  title: translate('scene.title'),
                  description: translate('scene.description'),
                  pause: translate('scene.pause'),
                  play: translate('scene.play'),
                  expand: translate('scene.expand'),
                  collapse: translate('scene.collapse'),
                  reset: translate('scene.reset'),
                  zoomIn: translate('scene.zoomIn'),
                  zoomOut: translate('scene.zoomOut'),
                  resetZoom: translate('scene.resetZoom'),
                  unavailable: translate('scene.unavailable'),
                  lifecycle: translate('scene.lifecycle'),
                  interact: translate('scene.interact'),
                  steps: ['bootstrap', 'startup', 'request', 'response', 'shutdown'].map(
                    (step) => ({
                      title: translate(`scene.steps.${step}.title`),
                      description: translate(`scene.steps.${step}.description`),
                      scope: translate(`scene.steps.${step}.scope`),
                    }),
                  ),
                }}
              />
            </div>
          </section>

          <div className="stack-strip">
            <div className="page-container stack-inner">
              <span className="stack-lead">
                <Sparkles size={19} aria-hidden="true" />
                {translate('proof.title')}
              </span>
              <div className="stack-list">
                {[
                  'HTTP',
                  'OpenAPI',
                  'Inertia.js',
                  'WebSocket',
                  'SSE',
                  'Realtime',
                  'ORM',
                  'Cache',
                  'Queues',
                  'MCP',
                ].map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
            </div>
          </div>

          <ProjectStarter locale={locale} />

          <CodeSampleTabs
            tabs={codeTabs}
            locale={locale}
            guideLabel={translate('examples.guide')}
            tabsLabel={translate('examples.tabsLabel')}
            explorerLabel={translate('examples.explorer')}
            linesLabel={translate('examples.lines')}
            copyLabel={translate('examples.copyCode')}
            copiedLabel={translate('examples.copied')}
            copyCommandLabel={translate('examples.copyCommand')}
            commandLabel={translate('examples.commandLabel')}
            intro={
              <div className="examples-copy">
                <p className="eyebrow">{translate('examples.eyebrow')}</p>
                <h2 id="examples-title">
                  {translate('examples.titleFirst')}
                  <br />
                  <span className="text-accent">{translate('examples.titleSecond')}</span>
                </h2>
                <p className="section-description">{translate('examples.description')}</p>
                <ul className="example-points">
                  {examplePoints.map(({ key, icon: Icon }) => (
                    <li key={key}>
                      <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
                      <div>
                        <strong>{translate(`examples.points.${key}.title`)}</strong>
                        <p>{translate(`examples.points.${key}.description`)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            }
          />
          <ReactorSection locale={locale} />

          <section
            id="features"
            className="capabilities-section section-space"
            aria-labelledby="capabilities-title"
          >
            <div className="page-container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{translate('features.eyebrow')}</p>
                  <h2 id="capabilities-title">
                    {translate('features.titleFirst')}
                    <br />
                    <span className="text-accent">{translate('features.titleSecond')}</span>
                  </h2>
                </div>
                <p className="section-description">{translate('features.description')}</p>
              </div>
              <div className="capabilities-grid">
                {features.map((feature, index) => {
                  const Icon = featureIcons[feature.icon];
                  const content = featureContent(feature, locale);
                  return (
                    <article
                      key={feature.slug}
                      id={`${feature.slug}-capability`}
                      className={`capability-card${index < 2 ? ' capability-featured' : ''}`}
                      data-accent={feature.accent}
                    >
                      <div className="capability-heading">
                        <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
                        <span>{content.tagline}</span>
                        <span className="capability-index" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 id={`${feature.slug}-title`}>{content.title}</h3>
                      <p>{content.summary}</p>
                      {feature.slug === 'http' && (
                        <ProtocolSwitch
                          labels={{
                            label: translate('transport.label'),
                            rsgi: translate('transport.rsgi'),
                            asgi: translate('transport.asgi'),
                          }}
                        />
                      )}
                      {feature.slug === 'realtime' && (
                        <RealtimeDiagram
                          label={translate('realtimeDiagram.label')}
                          clients={translate('realtimeDiagram.clients')}
                          groups={translate('realtimeDiagram.groups')}
                        />
                      )}
                      <ul className="capability-bullets">
                        {content.bullets.map((bullet) => (
                          <li key={bullet}>
                            <Check size={14} strokeWidth={2} aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="capability-actions">
                        <a
                          href={documentationUrl(locale, feature.guide)}
                          hrefLang={locale}
                          className="capability-link"
                        >
                          {translate(`features.guides.${feature.slug}`)}
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                        {feature.slug === 'inspector' && (
                          <a
                            href={inspectorUrl(locale)}
                            hrefLang={locale}
                            className="capability-link"
                          >
                            {translate('inspector.cta')}
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <OpenApiSection locale={locale} highlightedRoute={highlightPython(openApiRoute)} />

          <section
            id="architecture"
            className="architecture-section section-space"
            aria-labelledby="architecture-title"
          >
            <div className="page-container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{translate('architecture.eyebrow')}</p>
                  <h2 id="architecture-title">
                    {translate('architecture.titleFirst')}
                    <br />
                    <span className="text-accent">{translate('architecture.titleSecond')}</span>
                  </h2>
                </div>
                <p className="section-description">{translate('architecture.description')}</p>
              </div>
              <ol className="request-pipeline" aria-label={translate('architecture.pipelineLabel')}>
                {pipeline.map(({ key, icon: Icon }, index) => (
                  <li key={key}>
                    <span className="pipeline-number" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <Icon size={28} strokeWidth={1.4} aria-hidden="true" />
                    <strong>{translate(`architecture.steps.${key}`)}</strong>
                    {index < pipeline.length - 1 && (
                      <ArrowRight className="pipeline-arrow" size={21} aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ol>
              <div className="architecture-details">
                {architectureDetails.map(({ key, icon: Icon }) => (
                  <article key={key}>
                    <h3>
                      <Icon size={19} aria-hidden="true" />
                      {translate(`architecture.details.${key}.title`)}
                    </h3>
                    <p>{translate(`architecture.details.${key}.description`)}</p>
                  </article>
                ))}
              </div>
              <div className="bootstrap-note">
                <FileCog size={17} aria-hidden="true" />
                <code>bootstrap/app.py</code>
                <span>{translate('architecture.bootstrap')}</span>
              </div>
            </div>
          </section>

          <section
            id="ecosystem"
            className="ecosystem-section section-space"
            aria-labelledby="ecosystem-title"
          >
            <div className="page-container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{translate('ecosystem.eyebrow')}</p>
                  <h2 id="ecosystem-title">{translate('ecosystem.title')}</h2>
                </div>
                <p className="section-description">{translate('ecosystem.description')}</p>
              </div>
              <div className="ecosystem-grid">
                {ecosystemFeatures.map((feature) => {
                  const Icon = featureIcons[feature.icon];
                  const content = feature.content[locale];
                  return (
                    <a
                      key={feature.slug}
                      className="ecosystem-item"
                      href={documentationUrl(locale, feature.guide)}
                      hrefLang={locale}
                    >
                      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                      <div>
                        <h3>
                          {content.title} <ArrowUpRight size={15} aria-hidden="true" />
                        </h3>
                        <p>{content.summary}</p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
          <BenchmarkSection locale={locale} />
          <section
            id="sponsors"
            className="sponsors-section section-space"
            aria-labelledby="sponsors-title"
          >
            <div className="page-container sponsors-layout">
              <div>
                <h2 id="sponsors-title">{translate('nav.sponsors')}</h2>
                <p className="section-description">{translate('sponsors.description')}</p>
                <a
                  className="button button-primary"
                  href={`mailto:${site.sponsorshipEmail}?subject=${encodeURIComponent(translate('sponsors.subject'))}`}
                >
                  <Mail size={17} aria-hidden="true" />
                  {translate('sponsors.cta')}
                </a>
              </div>
              <div className="sponsor-card">
                <span className="sponsor-placeholder">
                  <ImageIcon size={32} strokeWidth={1.5} aria-hidden="true" />
                  {translate('sponsors.placeholder')}
                </span>
              </div>
            </div>
          </section>
        </main>

        <SiteFooter locale={locale} showGettingStarted />
      </div>
    </NextIntlClientProvider>
  );
}
