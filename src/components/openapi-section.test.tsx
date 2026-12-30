import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { OpenApiSection } from './openapi-section';
import { openApiRoute } from '@/content/code-samples';
import en from '@/i18n/messages/en.json';
import es from '@/i18n/messages/es.json';
import { nav } from '@/lib/site';

const messages = { en, es };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each(['en', 'es'] as const)('shows and copies the documented route in %s', async (locale) => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
  const { openapi, examples } = messages[locale].Home;
  render(
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
      <OpenApiSection locale={locale} highlightedRoute={openApiRoute} />
    </NextIntlClientProvider>,
  );
  const section = screen.getByRole('region', { name: new RegExp(openapi.titleFirst) });
  expect(nav).toContainEqual({ key: 'openapi', href: `#${section.id}` });
  expect(section).toHaveTextContent('docs="/docs"');
  expect(section).toHaveTextContent('/openapi.json');
  expect(screen.getByRole('link', { name: openapi.guide })).toHaveAttribute(
    'href',
    `https://docs.orionis-framework.com/${locale}/openapi`,
  );
  expect(screen.getByRole('figure')).toHaveTextContent('POST /quote');
  expect(screen.getByText('{"quantity": 3}')).toBeVisible();
  expect(screen.getByText('{"total_cents": 750}')).toBeVisible();
  fireEvent.click(screen.getByText(openapi.validation));
  expect(screen.getByText('errors.quantity[0].rule = "missing"')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: examples.copyCode }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(openApiRoute));
});
