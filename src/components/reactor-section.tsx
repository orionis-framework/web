'use client';

import { useState } from 'react';
import { ArrowUpRight, ChevronRight, SquareTerminal } from 'lucide-react';
import { CopyCodeButton } from './copy-code-button';
import styles from './reactor-section.module.css';
import type { Locale } from '@/i18n/routing';
import { reactorCommand, site } from '@/lib/site';

const switches = ['invoke', 'api'] as const;

const messages = {
  en: {
    title: 'Explore commands',
    accent: 'with Reactor.',
    description:
      'Open Reactor in your project root. Find built-in and custom commands by name or description, then review their arguments before you run them.',
    guide: 'Reactor guide',
    copy: 'Copy Reactor command',
    copied: 'Command copied',
    demo: 'Interactive demo',
    options: 'Choose options for the Order controller',
    invoke: 'Single action',
    api: 'JSONResponse annotations',
    preview: 'Command preview',
  },
  es: {
    title: 'Explora tus comandos',
    accent: 'con Reactor.',
    description:
      'Abre Reactor en la raíz del proyecto. Busca comandos de Orionis o de tu aplicación por nombre o descripción y revisa sus argumentos antes de ejecutarlos.',
    guide: 'Guía de Reactor',
    copy: 'Copiar comando de Reactor',
    copied: 'Comando copiado',
    demo: 'Demo interactiva',
    options: 'Elige las opciones del controlador Order',
    invoke: 'Acción única',
    api: 'Anotaciones JSONResponse',
    preview: 'Vista previa del comando',
  },
} satisfies Record<Locale, Record<string, string>>;

// Reproduce the terminal's two-tone block lettering without relying on glyph support.
function ReactorTitle() {
  return (
    <svg viewBox="0 0 39 6" width="156" height="24" aria-hidden="true" fillRule="evenodd">
      <path
        fill="#60e1ff"
        d="M0 0h4v3H3V1H1v2h2v1H0ZM6 0h4v1H7v1h2v1H7v1H6ZM12 1h1V0h2v1h1v3h-4ZM13 1v2h2V1ZM18 0h4v1h-3v3h-1ZM24 0h3v1h-1v3h-1V1h-1ZM29 0h4v4h-1V1h-2v3h-1ZM35 0h4v3h-1V1h-2v2h2v1h-3Z"
      />
      <path
        fill="#78aaff"
        d="M0 4h1v2H0Zm3 0h1v2H3ZM6 4h1v1h3v1H6ZM12 4h1v2h-1Zm3 0h1v2h-1ZM18 4h1v1h3v1h-4ZM25 4h1v2h-1ZM29 4h1v1h2V4h1v2h-4ZM35 4h1v2h-1Zm3 0h1v2h-1Z"
      />
    </svg>
  );
}

export function ReactorSection({ locale }: { locale: Locale }) {
  const t = messages[locale];
  const command = reactorCommand(locale);
  const [flags, setFlags] = useState({ invoke: false, api: true });
  const preview = [
    'make:http-controller',
    'Order',
    ...switches.filter((flag) => flags[flag]).map((flag) => `--${flag}`),
  ].join(' ');

  return (
    <section id="reactor" aria-labelledby="reactor-title" className={styles.section}>
      <div className={`page-container ${styles.layout}`}>
        <div>
          <p className="eyebrow">
            <SquareTerminal size={16} aria-hidden="true" />
            Orionis CLI
          </p>
          <h2 id="reactor-title">
            {t.title} <br />
            <span className="text-accent">{t.accent}</span>
          </h2>
          <p className={`section-description ${styles.description}`}>{t.description}</p>
          <div className={styles.actions}>
            <div className={styles.command}>
              <ChevronRight size={16} aria-hidden="true" />
              <code>{command}</code>
              <CopyCodeButton code={command} label={t.copy} copiedLabel={t.copied} />
            </div>
            <a className={styles.guide} href={site.reactorGuide(locale)} hrefLang={locale}>
              {t.guide}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className={styles.terminal} role="group" aria-label={t.demo}>
          <div className={styles.banner}>
            <div>
              <ReactorTitle />
              <span>O R I O N I S</span>
            </div>
            <span className={styles.demo}>{t.demo}</span>
          </div>
          <fieldset className={styles.options}>
            <legend>{t.options}</legend>
            {switches.map((flag) => (
              <label key={flag}>
                <input
                  type="checkbox"
                  checked={flags[flag]}
                  onChange={() => setFlags((current) => ({ ...current, [flag]: !current[flag] }))}
                />
                <code>--{flag}</code>
                <span>{t[flag]}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.preview}>
            <span id="reactor-preview-label">{t.preview}</span>
            <output aria-labelledby="reactor-preview-label">
              <ChevronRight size={15} aria-hidden="true" />
              <code>{preview}</code>
            </output>
          </div>
        </div>
      </div>
    </section>
  );
}
