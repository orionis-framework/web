import { act, cleanup, render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { FooterCopyright } from './footer-copyright';
import en from '@/i18n/messages/en.json';
import es from '@/i18n/messages/es.json';

const messages = { en, es };

function copyright(locale: keyof typeof messages, buildYear: number) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
      <FooterCopyright buildYear={buildYear} />
    </NextIntlClientProvider>
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it.each(['en', 'es'] as const)('hydrates an older static export in %s', (locale) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-01T00:00:01Z'));
  const view = copyright(locale, 2026);
  const container = document.createElement('div');
  container.innerHTML = renderToString(view);
  const license = locale === 'en' ? 'MIT License.' : 'Licencia MIT.';
  expect(container).toHaveTextContent(
    `© 2023 - 2026 Raul Mauricio Uñate & Orionis Team. ${license}`,
  );

  const onRecoverableError = vi.fn();
  render(view, { container, hydrate: true, onRecoverableError });

  expect(container).toHaveTextContent(
    `© 2023 - 2027 Raul Mauricio Uñate & Orionis Team. ${license}`,
  );
  expect(onRecoverableError).not.toHaveBeenCalled();
});

it('advances the year at UTC midnight while the page remains open', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-31T23:59:59Z'));
  const { container } = render(copyright('en', 2026));
  expect(container).toHaveTextContent('2023 - 2026');

  act(() => vi.advanceTimersByTime(1000));

  expect(container).toHaveTextContent('2023 - 2027');
});
