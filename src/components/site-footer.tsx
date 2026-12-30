import { ArrowRight, ArrowUpRight, Terminal } from 'lucide-react';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { CopyCodeButton } from './copy-code-button';
import { FooterCosmo } from './footer-cosmo';
import { FooterCopyright } from './footer-copyright';
import { ProjectStats } from './project-stats';
import type { Locale } from '@/i18n/routing';
import { asset } from '@/lib/asset';
import { documentationUrl, inspectorUrl, reactorCommand, site } from '@/lib/site';
import styles from './home-cosmo.module.css';

interface SiteFooterProps {
  locale: Locale;
  showGettingStarted?: boolean;
}

export async function SiteFooter({ locale, showGettingStarted = false }: SiteFooterProps) {
  const translate = await getTranslations({ locale, namespace: 'Home' });
  const docsUrl = documentationUrl(locale);
  const cosmoUrl = asset(`/${locale}/cosmo/`);
  const footerGroups: {
    label: string;
    links: { label: string; href: string; internal?: boolean }[];
  }[] = [
    {
      label: translate('footer.learn'),
      links: [
        { label: translate('nav.docs'), href: docsUrl },
        {
          label: translate('footer.installation'),
          href: documentationUrl(locale, 'getting-started/installation'),
        },
        {
          label: translate('footer.quickStart'),
          href: documentationUrl(locale, 'getting-started/quick-start'),
        },
        { label: 'OpenAPI · Swagger UI', href: documentationUrl(locale, 'openapi') },
        { label: translate('footer.api'), href: site.apiReference },
        { label: translate('nav.inspector'), href: inspectorUrl(locale) },
      ],
    },
    {
      label: translate('footer.project'),
      links: [
        { label: 'GitHub', href: site.repo },
        { label: 'PyPI', href: site.pypi },
        { label: translate('footer.releases'), href: `${site.repo}/releases` },
        {
          label: translate('footer.granianLicense'),
          href: asset(site.granian.license),
          internal: true,
        },
      ],
    },
    {
      label: translate('footer.community'),
      links: [
        {
          label: translate('nav.sponsors'),
          href: `${asset(`/${locale}/`)}#sponsors`,
          internal: true,
        },
        { label: translate('footer.cosmo'), href: cosmoUrl, internal: true },
        {
          label: translate('footer.contribute'),
          href: documentationUrl(locale, 'contribute/guide'),
        },
        { label: translate('footer.issues'), href: `${site.repo}/issues` },
        {
          label: translate('footer.contributors'),
          href: documentationUrl(locale, 'contribute/contributors'),
        },
      ],
    },
  ];

  return (
    <footer id="community" className="site-footer">
      <div className="page-container">
        {showGettingStarted && (
          <section id="project-tools" className="footer-cta" aria-labelledby="start-title">
            <div>
              <p className="eyebrow">{translate('start.eyebrow')}</p>
              <h2 id="start-title">
                {translate('start.titleFirst')}
                <br />
                <span>{translate('start.titleSecond')}</span>
              </h2>
              <p>{translate('start.description')}</p>
              <div className="hero-actions">
                <a
                  href={documentationUrl(locale, 'utilities/guidelines')}
                  hrefLang={locale}
                  className="button button-footer"
                >
                  {translate('start.guide')} <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
              <p className={styles.introduction}>
                {translate.rich('start.cosmo', {
                  link: (chunks) => <a href={cosmoUrl}>{chunks}</a>,
                })}
              </p>
            </div>
            <div className={styles.installArea}>
              <FooterCosmo />
              {[
                {
                  label: translate('start.inspect'),
                  command: `uv run --no-sync python -I -B -m orionis.guidelines --operation Route.get --lang ${locale}`,
                },
                { label: translate('start.reactor'), command: reactorCommand(locale) },
              ].map(({ label, command }) => (
                <figure key={command} className={styles.commandStep}>
                  <figcaption>{label}</figcaption>
                  <div className="install-command">
                    <Terminal size={19} aria-hidden="true" />
                    <code>
                      {command
                        .split(/(--[\w-]+)/)
                        .map((part) =>
                          part.startsWith('--') ? <span key={part}>{part}</span> : part,
                        )}
                    </code>
                    <CopyCodeButton
                      code={command}
                      label={`${translate('examples.copyCommand')} (${command})`}
                      copiedLabel={translate('examples.copied')}
                    />
                  </div>
                </figure>
              ))}
            </div>
          </section>
        )}
        <div className="footer-main">
          <div className="footer-brand">
            <a href={asset(`/${locale}/`)}>
              <Image src={asset('/favicon.svg')} alt="" width={44} height={44} />
              <strong>Orionis Framework</strong>
            </a>
            <p>{translate('footer.description')}</p>
            <ProjectStats
              locale={locale}
              starsLabel={translate('footer.stars')}
              versionLabel={translate('footer.version')}
              unavailableLabel={translate('footer.unavailable')}
            />
          </div>
          <div className="footer-links">
            {footerGroups.map((group) => (
              <div key={group.label}>
                <h3>{group.label}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target={link.internal ? undefined : '_blank'}
                        rel={link.internal ? undefined : 'noreferrer'}
                      >
                        {link.label}
                        {link.internal ? (
                          <ArrowRight size={13} aria-hidden="true" />
                        ) : (
                          <ArrowUpRight size={13} aria-hidden="true" />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="footer-wordmark" aria-hidden="true">
          ORIONIS<span>.</span>
        </div>
        <div className="footer-bottom">
          <FooterCopyright />
          <span>
            <span className="status-mark" aria-hidden="true" />
            {translate('footer.madeFor')}
          </span>
        </div>
      </div>
    </footer>
  );
}
