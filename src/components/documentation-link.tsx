import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import { documentationUrl, type DocumentationGuide } from '@/lib/site';

export function DocumentationLink({
  locale,
  guide,
  label,
  topic,
}: {
  locale: Locale;
  guide: DocumentationGuide;
  label: string;
  topic: string;
}) {
  return (
    <a
      className="button button-secondary guide-button"
      href={documentationUrl(locale, guide)}
      hrefLang={locale}
      aria-label={`${label} · ${topic}`}
    >
      {label}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
