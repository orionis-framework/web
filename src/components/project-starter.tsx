'use client';

import {
  ArrowUpRight,
  Blocks,
  Bot,
  Braces,
  Check,
  Clipboard,
  File,
  Layers,
  Monitor,
  Radio,
  SquareTerminal,
  Workflow,
} from 'lucide-react';
import { SiReact, SiSvelte, SiVuedotjs } from '@icons-pack/react-simple-icons';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { starterCommands, starterIds, starters } from '@/content/starters';
import type { Locale } from '@/i18n/routing';
import { documentationUrl } from '@/lib/site';
import styles from './project-starter.module.css';

const icons = {
  slim_api: Braces,
  master: Blocks,
  ssr: Monitor,
  blank: File,
  slim_mcp: Bot,
  slim_realtime: Radio,
  slim_worker: Workflow,
  vue: SiVuedotjs,
  react: SiReact,
  svelte: SiSvelte,
};

function Commands({ id, locale }: { id: keyof typeof starters; locale: Locale }) {
  const t = useTranslations('Home.starter');
  const [status, setStatus] = useState<'copy' | 'copied' | 'manual'>('copy');
  const recipe = starters[id];
  const commands = starterCommands(id);
  const title = t(`templates.${id}.title`);

  useEffect(() => {
    if (status !== 'copied') return;
    const timeout = window.setTimeout(() => setStatus('copy'), 2200);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands.join('\n'));
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <div className={styles.preview}>
      <div className={styles.terminal}>
        <div className={styles.toolbar}>
          <span>
            <SquareTerminal size={18} aria-hidden="true" />
            {title}
          </span>
          <button type="button" onClick={copyCommands}>
            {status === 'copied' ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Clipboard size={15} aria-hidden="true" />
            )}
            <span aria-live="polite">{t(status === 'manual' ? 'copy' : status)}</span>
          </button>
        </div>
        <pre>
          <code>
            {commands.map((command, index) => (
              <span className={styles.command} key={command}>
                {command.split(/(--[a-z-]+)/).map((part) =>
                  part.startsWith('--') ? (
                    <span className={styles.flag} key={part}>
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
                {index < commands.length - 1 ? '\n' : ''}
              </span>
            ))}
          </code>
        </pre>
        {status === 'manual' && (
          <p role="status" className={styles.manual}>
            {t('manual')}
          </p>
        )}
      </div>
      <div className={styles.result} aria-live="polite" aria-atomic="true">
        <p>
          <code>{recipe.check}</code> {t(`templates.${id}.result`)}
        </p>
        <a href={documentationUrl(locale, recipe.guide)} hrefLang={locale}>
          {t(`templates.${id}.guide`)} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function ProjectStarter({ locale }: { locale: Locale }) {
  const t = useTranslations('Home.starter');
  const [selected, setSelected] = useState<keyof typeof starters>('slim_api');
  return (
    <section
      id="getting-started"
      className={`section-space ${styles.section}`}
      aria-labelledby="starter-title"
    >
      <div className="page-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Layers size={16} aria-hidden="true" />
              {t('eyebrow')}
            </p>
            <h2 id="starter-title">
              {t('title')} <span className="text-accent block">{t('accent')}</span>
            </h2>
          </div>
          <p className="section-description">
            {t('requirements')}{' '}
            <a href={documentationUrl(locale, 'getting-started/installation')} hrefLang={locale}>
              {t('installer')} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </p>
        </div>
        <div className={styles.layout}>
          <fieldset className={styles.templates}>
            <legend className="sr-only">{t('choice')}</legend>
            {starterIds.map((id) => {
              const Icon = icons[id];
              return (
                <label key={id} className={styles.option}>
                  <input
                    type="radio"
                    name="starter"
                    value={id}
                    checked={selected === id}
                    onChange={() => setSelected(id)}
                  />
                  <Icon size={20} aria-hidden="true" />
                  <span>{t(`templates.${id}.title`)}</span>
                  {selected === id && <Check size={16} aria-hidden="true" />}
                </label>
              );
            })}
          </fieldset>
          <Commands key={selected} id={selected} locale={locale} />
        </div>
      </div>
    </section>
  );
}
