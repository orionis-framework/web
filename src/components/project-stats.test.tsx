import { act, cleanup, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProjectStats } from './project-stats';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const cards = (
  <ProjectStats
    locale="es"
    starsLabel="Estrellas en GitHub"
    versionLabel="Última versión en PyPI"
    unavailableLabel="Consultar fuente"
  />
);

describe('project statistics display', () => {
  it('renders only the source links and metric labels in the static export', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const html = new DOMParser().parseFromString(renderToString(cards), 'text/html');

    expect(Array.from(html.querySelectorAll('.stat-value'), (value) => value.textContent)).toEqual([
      'GitHub',
      'PyPI',
    ]);
    expect(html.body.textContent).not.toMatch(/\d/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['0.900.0', '1.0.0rc1', '1.0.0', '2.0.0'])(
    'reveals only the confirmed star count and version %s after the lookup',
    async (version) => {
      let resolveGitHub!: (response: Response) => void;
      const github = new Promise<Response>((resolve) => {
        resolveGitHub = resolve;
      });
      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockReturnValueOnce(github)
          .mockResolvedValueOnce(Response.json({ info: { version } })),
      );
      render(cards);

      const starsCard = screen.getByRole('link', { name: /GitHub/ });
      const versionCard = screen.getByRole('link', { name: /PyPI/ });
      expect(within(starsCard).getByText('GitHub', { selector: 'span' })).toBeVisible();
      expect(within(versionCard).getByText('PyPI')).toBeVisible();
      expect(screen.queryByText('Consultar fuente')).not.toBeInTheDocument();

      await act(async () => {
        resolveGitHub(Response.json({ stargazers_count: 12345 }));
      });

      expect(within(starsCard).getByText('12.345')).toBeVisible();
      expect(within(versionCard).getByText(`v${version}`)).toBeVisible();
    },
  );

  it('keeps the GitHub source link after a rate limit and displays the PyPI version', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('{}', { status: 403 }))
        .mockResolvedValueOnce(Response.json({ info: { version: '1.0.9' } })),
    );
    render(cards);

    expect(await screen.findByText('v1.0.9')).toBeVisible();
    const starsCard = screen.getByRole('link', { name: /GitHub/ });
    expect(within(starsCard).getByText('Consultar fuente')).toBeVisible();
    expect(starsCard).not.toHaveTextContent(/\d/);
  });

  it('shows a confirmed zero count and keeps the PyPI source link on failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ stargazers_count: 0 }))
        .mockRejectedValueOnce(new TypeError('Network error')),
    );
    render(cards);

    expect(await screen.findByText('0')).toBeVisible();
    const versionCard = screen.getByRole('link', { name: /PyPI/ });
    expect(within(versionCard).getByText('Consultar fuente')).toBeVisible();
    expect(versionCard).not.toHaveTextContent(/\d/);
  });

  it('cancels the lookup when the component unmounts', () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Network error'));
    vi.stubGlobal('fetch', fetchMock);
    const view = render(cards);
    const signal = fetchMock.mock.calls[0][1].signal as AbortSignal;
    expect(signal.aborted).toBe(false);

    view.unmount();

    expect(signal.aborted).toBe(true);
  });
});
