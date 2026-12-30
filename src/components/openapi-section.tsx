import { ArrowUpRight, ChevronDown, FileCode2, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { CopyCodeButton } from './copy-code-button';
import styles from './openapi-section.module.css';
import { openApiRoute } from '@/content/code-samples';
import type { Locale } from '@/i18n/routing';
import { documentationUrl } from '@/lib/site';

interface OpenApiSectionProps {
  locale: Locale;
  highlightedRoute: ReactNode;
}

const examples = [
  { status: 200, label: 'success', request: '{"quantity": 3}', response: '{"total_cents": 750}' },
  {
    status: 422,
    label: 'validation',
    request: '{}',
    response: 'errors.quantity[0].rule = "missing"',
  },
] as const;

function code(value: ReactNode) {
  return <code>{value}</code>;
}

export function OpenApiSection({ locale, highlightedRoute }: OpenApiSectionProps) {
  const translate = useTranslations('Home');
  return (
    <section
      id="openapi"
      aria-labelledby="openapi-title"
      className={`section-space ${styles.section}`}
    >
      <div className="page-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{translate('openapi.eyebrow')}</p>
            <h2 id="openapi-title">
              {translate('openapi.titleFirst')}
              <br />
              <span className="text-accent">{translate('openapi.titleSecond')}</span>
            </h2>
          </div>
          <p className={`section-description ${styles.setup}`}>
            {translate.rich('openapi.description', { code })}
          </p>
        </div>
        <div className={styles.example}>
          <div className={`code-editor ${styles.editor}`}>
            <div className="editor-filebar">
              <span className="editor-filename">
                <FileCode2 size={16} aria-hidden="true" />
                routes/api.py
              </span>
              <CopyCodeButton
                code={openApiRoute}
                label={translate('examples.copyCode')}
                copiedLabel={translate('examples.copied')}
              />
            </div>
            <div className={styles.source}>
              <pre className="code-body">
                <code className="hljs">{highlightedRoute}</code>
              </pre>
            </div>
          </div>
          <figure className={styles.operation}>
            <figcaption>
              <span className="sr-only">{translate('openapi.operation')}</span>
              <code>
                <strong>POST</strong> /quote
              </code>
              <code>application/json</code>
            </figcaption>
            <p>{translate.rich('openapi.schema', { code })}</p>
            {examples.map(({ status, label, request, response }) => (
              <details key={status} name="quote-response" open={status === 200}>
                <summary>
                  <code className={status === 200 ? styles.success : styles.error}>{status}</code>
                  {translate(`openapi.${label}`)}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <dl>
                  <div>
                    <dt>{translate('openapi.request')}</dt>
                    <dd>
                      <code>{request}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>{translate(status === 200 ? 'openapi.response' : 'openapi.error')}</dt>
                    <dd>
                      <code>{response}</code>
                    </dd>
                  </div>
                </dl>
              </details>
            ))}
          </figure>
        </div>
        <div className={styles.footer}>
          <p>
            <ShieldCheck size={20} aria-hidden="true" />
            {translate('openapi.visibility')}
          </p>
          <a
            className="button button-secondary"
            href={documentationUrl(locale, 'openapi')}
            hrefLang={locale}
          >
            {translate('openapi.guide')}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
