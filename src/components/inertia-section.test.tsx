import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { CodeSampleTabs } from './code-sample-tabs';
import { frontends, inertiaFiles } from '@/content/inertia-samples';
import en from '@/i18n/messages/en.json';
import es from '@/i18n/messages/es.json';
import type { Locale } from '@/i18n/routing';
import { site } from '@/lib/site';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function renderExample(locale: Locale, reduce: boolean) {
  const messages = { en, es }[locale];
  const examples = messages.Home.examples;
  const labels = messages.Home.inertia;
  vi.stubGlobal('matchMedia', () => ({
    matches: reduce,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  let intersect: (visible: boolean) => void;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        intersect = (visible) => callback([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  render(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <CodeSampleTabs
        intro={<h2 id="examples-title">{examples.eyebrow}</h2>}
        locale={locale}
        guideLabel={examples.guide}
        tabsLabel={examples.tabsLabel}
        explorerLabel={examples.explorer}
        linesLabel={examples.lines}
        copyLabel={examples.copyCode}
        copiedLabel={examples.copied}
        tabs={[
          { id: 'http', label: 'HTTP', guide: 'http', code: '', highlightedCode: '' },
          {
            id: 'inertia',
            label: 'Inertia',
            href: site.inertiaGuide(locale),
            frameworkLabel: examples.inertiaFiles,
            files: inertiaFiles.map((file) => ({ ...file, highlightedCode: file.code })),
          },
        ]}
      />
    </NextIntlClientProvider>,
  );
  const chooser = within(screen.getByRole('group', { name: labels.chooser }));
  return { labels, chooser, view: (visible: boolean) => act(() => intersect(visible)) };
}

it.each(['en', 'es'] as const)(
  'opens the chosen Inertia component and its Python route in %s',
  (locale) => {
    const { chooser, labels, view } = renderExample(locale, true);
    view(true);
    expect(screen.getByRole('button', { name: labels.play })).toBeVisible();
    expect(screen.getByRole('link', { name: labels.guide })).toHaveAttribute(
      'href',
      `https://docs.orionis-framework.com/${locale}/inertia/`,
    );
    for (const framework of frontends) {
      fireEvent.click(chooser.getByRole('button', { name: framework }));
      const link = screen.getByRole('link', {
        name: labels.example.replace('{framework}', framework),
      });
      expect(link).toHaveAttribute('href', '#code-editor');
      fireEvent.click(link);
      expect(screen.getByRole('tab', { name: 'Inertia' })).toHaveAttribute('aria-selected', 'true');
      const panel = screen.getByRole('tabpanel', { name: 'Inertia' });
      expect(panel.textContent).toBe(inertiaFiles.find((f) => f.framework === framework)?.code);
      fireEvent.click(screen.getByRole('button', { name: /^Python/ }));
      expect(panel).toHaveTextContent('Inertia.render(');
      expect(panel).toHaveTextContent('Route.get("/project", project)');
    }
  },
);

it('cycles only in view and stops on a manual selection or pause', () => {
  vi.useFakeTimers();
  const { view, labels, chooser } = renderExample('en', false);
  const advance = () =>
    act(() => {
      vi.advanceTimersByTime(6100);
    });
  const selected = () => chooser.getByRole('button', { pressed: true });
  advance();
  expect(selected()).toHaveAccessibleName('Vue');
  view(true);
  advance();
  expect(selected()).toHaveAccessibleName('React');
  view(false);
  advance();
  expect(selected()).toHaveAccessibleName('React');
  view(true);
  fireEvent.click(screen.getByRole('button', { name: labels.pause }));
  advance();
  expect(selected()).toHaveAccessibleName('React');
  fireEvent.click(screen.getByRole('button', { name: labels.play }));
  advance();
  expect(selected()).toHaveAccessibleName('Svelte');
  fireEvent.click(chooser.getByRole('button', { name: 'Vue' }));
  advance();
  expect(selected()).toHaveAccessibleName('Vue');
});
