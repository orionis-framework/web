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

export function FooterCopyright({ buildYear }: { buildYear: number }) {
  const translate = useTranslations('Home.footer');
  const year = useSyncExternalStore(subscribeToYear, currentYear, () => buildYear);
  return <p>{translate('copyright', { year, name: site.author })}</p>;
}
