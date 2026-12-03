import { ArrowUpRight } from 'lucide-react';

export function DocumentationLink({
  href,
  hrefLang,
  label,
  topic,
}: {
  href: string;
  hrefLang?: string;
  label: string;
  topic: string;
}) {
  return (
    <a
      className="button button-secondary guide-button"
      href={href}
      hrefLang={hrefLang}
      aria-label={`${label} · ${topic}`}
    >
      {label}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
