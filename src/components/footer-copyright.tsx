'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { site } from '@/lib/site';

function currentYear() {
  return new Date().getUTCFullYear();
}

function subscribeToYear(onChange: () => void) {
  const day = 86_400_000;
  function scheduleMidnight(): number {
    return window.setTimeout(
      () => {
        onChange();
        timer = scheduleMidnight();
      },
      day - (Date.now() % day),
    );
  }
  let timer = scheduleMidnight();
  return () => window.clearTimeout(timer);
}

export function FooterCopyright() {
  const translate = useTranslations('Home.footer');
  const year = useSyncExternalStore<number | null>(subscribeToYear, currentYear, () => null);
  return (
    <p>
      {translate('copyright', { years: year === null ? '' : `2023 - ${year} `, name: site.author })}
    </p>
  );
}
