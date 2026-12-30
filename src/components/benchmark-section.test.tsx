import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import environment from '@/content/benchmark-environment.json';
import snapshot from '@/content/benchmark-summary.json';
import { BenchmarkSection } from './benchmark-section';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const newerEnvironment = {
  ...environment,
  recorded_at: new Date(Date.parse(environment.recorded_at) + 60_000).toISOString(),
};

function lookup(summary: unknown = snapshot, metadata: unknown = newerEnvironment) {
  return (url: string) =>
    Promise.resolve(Response.json(url.includes('/summary.json') ? summary : metadata));
}

function metric() {
  return document.querySelector('.benchmark-highlight strong')?.textContent;
}

describe('HTTP benchmark', () => {
  it.each(['en', 'es'] as const)('reads and links the 1.x reports in %s', async (locale) => {
    const repository = 'https://github.com/orionis-framework/framework';
    const source =
      'https://raw.githubusercontent.com/orionis-framework/framework/refs/heads/1.x/benchmarks/results/';
    const server = new DOMParser().parseFromString(
      renderToString(<BenchmarkSection locale={locale} />),
      'text/html',
    );
    expect(server.querySelector('noscript a')?.getAttribute('href')).toBe(
      `${repository}/blob/1.x/benchmarks/results/summary.md`,
    );

    const fetchMock = vi.fn(lookup());
    vi.stubGlobal('fetch', fetchMock);
    render(<BenchmarkSection locale={locale} />);
    const ready = locale === 'es' ? 'Explora la ejecución' : 'Explore the run';
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(ready));

    const urls = fetchMock.mock.calls.map(([url]) => url);
    expect(urls).toHaveLength(2);
    const revision = new URL(urls[0]).searchParams.get('refresh');
    expect(revision).toMatch(/^\d+$/);
    expect(urls).toEqual(
      expect.arrayContaining([
        `${source}summary.json?refresh=${revision}`,
        `${source}environment.json?refresh=${revision}`,
      ]),
    );

    const details =
      locale === 'es' ? 'Fecha, entorno y metodología' : 'Date, environment and methodology';
    fireEvent.click(screen.getByText(details));
    const evidence = locale === 'es' ? 'Ver todas las pruebas' : 'Explore the evidence';
    const metadata = locale === 'es' ? 'Entorno completo' : 'Full environment';
    expect(screen.getByRole('link', { name: `${evidence} ↗` })).toHaveAttribute(
      'href',
      `${repository}/tree/1.x/benchmarks/results`,
    );
    expect(screen.getByRole('link', { name: `${metadata} ↗` })).toHaveAttribute(
      'href',
      `${source}environment.json`,
    );
  });

  it('renders the same loading panel on the server and client until the run and environment arrive', async () => {
    const server = new DOMParser().parseFromString(
      renderToString(<BenchmarkSection locale="en" />),
      'text/html',
    );
    expect(server.querySelector('[role="status"]')?.textContent).toBe('Loading results…');
    expect(server.querySelector('.benchmark-highlight strong')?.textContent).toBe('—');
    expect(server.querySelector('.benchmark-highlight small')?.textContent).toBe('—');
    expect(server.querySelector('.benchmark-controls button')).toBeNull();
    expect(server.querySelector('.benchmark-row span')?.textContent).toBe('—');
    for (const value of server.querySelectorAll('.benchmark-row b')) {
      expect(value.textContent).toBe('—');
    }
    let release!: (response: Response) => void;
    const metadata = new Promise<Response>((resolve) => {
      release = resolve;
    });
    const updated = {
      ...snapshot,
      settings: { ...snapshot.settings, workers: [8] },
      results: snapshot.results
        .filter((row) => row.workers === 1)
        .map((row) => ({ ...row, workers: 8, requests_per_second: 41000 })),
    };
    vi.stubGlobal('fetch', (url: string) =>
      url.includes('/environment.json') ? metadata : Promise.resolve(Response.json(updated)),
    );
    render(<BenchmarkSection locale="en" />);
    expect(metric()).toBe('—');
    expect(screen.getByRole('status')).toHaveTextContent('Loading results…');
    expect(screen.queryByRole('group', { name: 'Workers' })).not.toBeInTheDocument();
    const initialRows = document.querySelectorAll('.benchmark-row').length;
    await act(async () => {
      release(Response.json(newerEnvironment));
    });
    expect(metric()).toBe('41,000');
    expect(screen.getByRole('button', { name: '8 workers' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Best Orionis result with 8 workers.')).toBeVisible();
    expect(document.querySelectorAll('.benchmark-row')).toHaveLength(initialRows);
    expect(screen.getByRole('status')).toHaveTextContent('Explore the run');
  });

  it('identifies the dated saved run when the first lookup is invalid and recovers on reconnect', async () => {
    const fetchMock = vi.fn(lookup({}));
    vi.stubGlobal('fetch', fetchMock);
    render(<BenchmarkSection locale="es" />);
    const status = screen.getByRole('status');
    await waitFor(() => expect(status).toHaveTextContent('Resultado guardado'));
    expect(status.querySelector('time')).toHaveAttribute('datetime', environment.recorded_at);
    expect(screen.getByRole('button', { name: '1 worker' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(metric()).toMatch(/\d/);
    fetchMock.mockImplementation(lookup());
    fireEvent(window, new Event('online'));
    await waitFor(() => expect(status).toHaveTextContent('Explora la ejecución'));
  });

  it('keeps the selected worker and measured results through errors and ignores older runs', async () => {
    const fetchMock = vi.fn(lookup());
    vi.stubGlobal('fetch', fetchMock);
    render(<BenchmarkSection locale="en" />);
    const status = screen.getByRole('status');
    await waitFor(() => expect(status).toHaveTextContent('Explore the run'));
    const controls = within(screen.getByRole('group', { name: 'Workers' }));
    const worker = controls.getByRole('button', { name: '2 workers' });
    fireEvent.click(worker);
    const selectedMetric = metric();
    fetchMock.mockRejectedValue(new TypeError('offline'));
    fireEvent(window, new Event('focus'));
    await waitFor(() => expect(status).toHaveTextContent('Saved result'));
    expect(status.querySelector('time')).toHaveAttribute('datetime', newerEnvironment.recorded_at);
    expect(metric()).toBe(selectedMetric);

    fetchMock.mockImplementation(
      lookup({ ...snapshot, settings: { ...snapshot.settings, workers: [1] } }, environment),
    );
    await act(async () => {
      fireEvent(window, new Event('online'));
    });
    expect(worker).toHaveAttribute('aria-pressed', 'true');
    expect(metric()).toBe(selectedMetric);
  });
});
