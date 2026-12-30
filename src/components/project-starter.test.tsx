import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { ProjectStarter } from './project-starter';
import { starterCommands, starterIds, starters } from '@/content/starters';
import en from '@/i18n/messages/en.json';
import es from '@/i18n/messages/es.json';
import { documentationUrl, nav } from '@/lib/site';

const messages = { en, es };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mount(locale: keyof typeof messages, writeText: (text: string) => Promise<void>) {
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
  render(
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
      <ProjectStarter locale={locale} />
    </NextIntlClientProvider>,
  );
  return messages[locale].Home.starter;
}

it.each(['en', 'es'] as const)(
  'selects a recipe, first check and localized guide for all ten templates in %s',
  async (locale) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const t = mount(locale, writeText);
    expect(nav).toContainEqual({ key: 'start', href: `#${screen.getByRole('region').id}` });
    expect(screen.getByRole('link', { name: t.installer })).toHaveAttribute(
      'href',
      documentationUrl(locale, 'getting-started/installation'),
    );
    expect(screen.getByRole('group', { name: t.choice })).toBeVisible();
    expect(screen.getAllByRole('radio')).toHaveLength(10);
    expect(screen.getByRole('radio', { name: t.templates.slim_api.title })).toBeChecked();
    for (const id of starterIds) {
      const { title, result, guide } = t.templates[id];
      const radio = screen.getByRole('radio', { name: title });
      fireEvent.click(radio);
      expect(radio).toBeChecked();
      expect(screen.getByText(result)).toHaveTextContent(starters[id].check);
      expect(screen.getByRole('link', { name: guide })).toHaveAttribute(
        'href',
        documentationUrl(locale, starters[id].guide),
      );
      const commands = starterCommands(id).join('\n');
      expect(document.querySelector('pre code')?.textContent).toBe(commands);
      fireEvent.click(screen.getByRole('button', { name: t.copy }));
      await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(commands));
      expect(await screen.findByRole('button', { name: t.copied })).toBeVisible();
    }
  },
);

it('keeps the commands available for manual copying when clipboard access fails', async () => {
  const t = mount('es', vi.fn().mockRejectedValue(new Error('Permission denied')));
  fireEvent.click(screen.getByRole('button', { name: t.copy }));
  expect(await screen.findByRole('status')).toHaveTextContent(t.manual);
  expect(screen.getByText('cd shop')).toBeVisible();
  fireEvent.click(screen.getByRole('radio', { name: t.templates.blank.title }));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

it('uses the installer outside the app and its project CLI inside the correct directory', () => {
  expect(starterCommands('slim_api')).toEqual([
    'uvx --python 3.14 --from orionis-installer orionis new shop --stack slim_api --no-interaction',
    'cd shop',
    'uv run orionis serve',
  ]);
  expect(starterCommands('slim_worker')).toEqual([
    'uvx --python 3.14 --from orionis-installer orionis new jobs --stack slim_worker --migrate --no-interaction',
    'cd jobs',
    'uv run orionis schedule:list',
  ]);
  expect(starterCommands('slim_mcp').slice(-2)).toEqual([
    'uv run orionis mcp:list',
    'uv run orionis serve',
  ]);
  for (const id of ['vue', 'react', 'svelte'] as const) {
    expect(starterCommands(id)).toEqual([
      `uvx --python 3.14 --from orionis-installer orionis new ${id}-app --stack inertia --frontend ${id} --migrate --no-interaction`,
      `cd ${id}-app`,
      'npm install --include=dev --save-dev @orionis-framework/vite-plugin@latest',
      'npm run check',
      'uv run orionis serve --hot',
    ]);
  }
});
