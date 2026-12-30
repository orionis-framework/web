import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ReactorSection } from './reactor-section';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  ['en', 'Interactive demo', 'Copy Reactor command', 'Command copied'],
  ['es', 'Demo interactiva', 'Copiar comando de Reactor', 'Comando copiado'],
] as const)(
  'copies the Reactor invocation and previews options in %s',
  async (locale, demo, copy, copied) => {
    const command = locale === 'es' ? 'uv run orionis reactor --lang es' : 'uv run orionis reactor';
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'navigator',
      Object.assign(Object.create(navigator), { clipboard: { writeText } }),
    );
    render(<ReactorSection locale={locale} />);
    expect(screen.getByRole('region', { name: /Reactor/ })).toHaveAttribute('id', 'reactor');
    expect(screen.getByRole('link', { name: /Reactor/ })).toHaveAttribute(
      'href',
      `https://docs.orionis-framework.com/${locale}/console/reactor/`,
    );
    expect(screen.getByText(command)).toBeVisible();
    expect(screen.getByRole('group', { name: demo })).toBeVisible();

    const preview = screen.getByRole('status');
    const invoke = screen.getByRole('checkbox', { name: /--invoke/ });
    const api = screen.getByRole('checkbox', { name: /--api/ });
    const controller = 'make:http-controller Order';
    expect(preview.textContent).toBe(`${controller} --api`);
    fireEvent.click(invoke);
    expect(preview.textContent).toBe(`${controller} --invoke --api`);
    fireEvent.click(api);
    expect(preview.textContent).toBe(`${controller} --invoke`);
    fireEvent.click(invoke);
    expect(preview.textContent).toBe(controller);
    expect(writeText).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: copy }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(command));
    expect(await screen.findByRole('button', { name: copied })).toBeVisible();
  },
);
