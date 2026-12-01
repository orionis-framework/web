'use client';

import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { defaultLocale, locales } from '@/i18n/routing';

export function DocumentRoot({ className, children }: { className: string; children: ReactNode }) {
  const { locale } = useParams<{ locale?: string }>();
  const language = locales.find((supported) => supported === locale) ?? defaultLocale;

  return (
    <html lang={language} className={className} suppressHydrationWarning>
      {children}
    </html>
  );
}
