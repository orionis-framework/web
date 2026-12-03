import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeSampleTabs, type CodeSampleTab, type PythonSampleTab } from './code-sample-tabs';
import { ProtocolSwitch } from './protocol-switch';
import { codeSamples } from '@/content/code-samples';
import { inertiaPreviewFiles } from '@/content/inertia-preview';
import { site } from '@/lib/site';
import englishMessages from '@/i18n/messages/en.json';
import spanishMessages from '@/i18n/messages/es.json';

const tabs: PythonSampleTab[] = [
  {
    id: 'http',
    guide: 'http/controllers',
    label: 'HTTP',
    fileName: 'controller.py',
    code: 'return response.json({})',
    highlightedCode: 'return response.json({})',
    command: 'make:http-controller StatusController',
  },
  {
    id: 'orm',
    guide: 'orm/models-and-attributes',
    label: 'ORM',
    fileName: 'user.py',
    code: 'class User(Model): pass',
    highlightedCode: 'class User(Model): pass',
    command: 'make:model User',
  },
];

function renderTabs(sampleTabs: CodeSampleTab[] = tabs) {
  return render(
    <CodeSampleTabs
      tabs={sampleTabs}
      locale="en"
      guideLabel="Read the documentation"
      tabsLabel="Examples"
      explorerLabel="Explorer"
      linesLabel="Lines"
      copyLabel="Copy code"
      copiedLabel="Copied"
      copyCommandLabel="Copy command"
      commandRunnerLabel="Creation command"
    />,
  );
}

function renderCatalog() {
  const catalog: CodeSampleTab[] = codeSamples.map((sample) => ({
    ...sample,
    highlightedCode: sample.code,
  }));
  const preview = englishMessages.Home.examples.inertiaPreview;
  catalog.push({
    id: 'inertia',
    label: 'Inertia',
    href: site.inertia,
    status: preview.status,
    frameworkLabel: preview.framework,
    files: inertiaPreviewFiles(preview.announcement).map((file) => ({
      ...file,
      highlightedCode: file.code,
    })),
  });
  return renderTabs(catalog);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('code examples', () => {
  it('shows one panel and switches the filename, command, and selected tab', () => {
    renderTabs();
    expect(screen.getByRole('tabpanel', { name: 'HTTP' })).toBeVisible();
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);

    fireEvent.click(screen.getByRole('tab', { name: 'ORM' }));
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'ORM' })).toBeVisible();
    expect(screen.getByText('user.py')).toBeVisible();
    expect(screen.getByText('python -B reactor make:model User')).toBeVisible();
  });

  it('switches command runners and keeps the selected runner across examples', () => {
    renderTabs();
    expect(
      screen.getByText('python -B reactor make:http-controller StatusController'),
    ).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'orionis' }));
    expect(screen.getByRole('button', { name: 'orionis' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('orionis make:http-controller StatusController')).toBeVisible();

    fireEvent.click(screen.getByRole('tab', { name: 'ORM' }));
    expect(screen.getByText('orionis make:model User')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'python -B reactor' }));
    expect(screen.getByText('python -B reactor make:model User')).toBeVisible();
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveAttribute('aria-selected', 'true');
  });

  it('supports arrow-key navigation with wrapping and focus', () => {
    renderTabs();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'HTTP' }), { key: 'ArrowLeft' });
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'ORM' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'HTTP' })).toHaveFocus();
  });

  it('navigates the vertical explorer and keeps the compact picker in sync', () => {
    renderTabs();
    const picker = screen.getByRole('combobox', { name: 'Examples' });
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');

    fireEvent.keyDown(screen.getByRole('tab', { name: 'HTTP' }), { key: 'ArrowUp' });
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveFocus();
    expect(picker).toHaveValue('orm');
    fireEvent.keyDown(screen.getByRole('tab', { name: 'ORM' }), { key: 'ArrowDown' });
    expect(picker).toHaveValue('http');

    fireEvent.change(picker, { target: { value: 'orm' } });
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'ORM' })).toBeVisible();
    expect(screen.getByText('user.py')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Read the documentation · ORM' })).toBeVisible();
  });

  it('links to the guide for the keyboard-selected example', () => {
    renderTabs();
    expect(screen.getByRole('link', { name: 'Read the documentation · HTTP' })).toHaveAttribute(
      'href',
      'https://docs.orionis-framework.com/en/http/controllers/',
    );
    fireEvent.keyDown(screen.getByRole('tab', { name: 'HTTP' }), { key: 'ArrowRight' });
    expect(screen.getByRole('link', { name: 'Read the documentation · ORM' })).toHaveAttribute(
      'href',
      'https://docs.orionis-framework.com/en/orm/models-and-attributes/',
    );
  });

  it('supports Home and End keys', () => {
    renderTabs();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'HTTP' }), { key: 'End' });
    expect(screen.getByRole('tab', { name: 'ORM' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'ORM' }), { key: 'Home' });
    expect(screen.getByRole('tab', { name: 'HTTP' })).toHaveFocus();
  });

  it('copies only the active code, without line numbers or editor labels', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'navigator',
      Object.assign(Object.create(navigator), { clipboard: { writeText } }),
    );
    renderTabs();
    fireEvent.click(screen.getByRole('tab', { name: 'ORM' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(tabs[1].code));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();
  });

  it.each(['python -B reactor', 'orionis'])(
    'copies the selected generator command using %s',
    async (runner) => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal(
        'navigator',
        Object.assign(Object.create(navigator), { clipboard: { writeText } }),
      );
      renderTabs();
      fireEvent.click(screen.getByRole('button', { name: runner }));
      fireEvent.click(screen.getByRole('tab', { name: 'ORM' }));
      fireEvent.click(screen.getByRole('button', { name: 'Copy command' }));

      await waitFor(() => expect(writeText).toHaveBeenCalledWith(`${runner} ${tabs[1].command}`));
    },
  );

  it('omits command controls when the example has no generator command', () => {
    renderTabs([{ ...tabs[0], command: undefined }]);
    expect(screen.getByRole('tabpanel', { name: 'HTTP' })).toBeVisible();
    expect(screen.queryByRole('group', { name: 'Creation command' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy command' })).not.toBeInTheDocument();
  });

  it('renders nothing when there are no examples', () => {
    expect(renderTabs([]).container).toBeEmptyDOMElement();
  });
});

describe('component catalog', () => {
  it('provides unique examples with translations in both languages', () => {
    const identifiers = new Set([...codeSamples.map((sample) => sample.id), 'inertia']);
    expect(identifiers.size).toBe(codeSamples.length + 1);
    for (const messages of [englishMessages, spanishMessages]) {
      expect(new Set(Object.keys(messages.Home.examples.labels))).toEqual(identifiers);
    }
    expect(codeSamples.find((sample) => sample.id === 'mcp')).toMatchObject({
      fileName: 'app/mcp/servers/orionis_server.py',
      command: 'make:mcp-server orionis',
      source: 'mcp_server.stub',
    });
  });

  it.each(['python -B reactor', 'orionis'])(
    'shows each generator command using %s without changing its arguments',
    (runner) => {
      renderCatalog();
      fireEvent.click(screen.getByRole('button', { name: runner }));

      for (const sample of codeSamples) {
        fireEvent.click(screen.getByRole('tab', { name: sample.label }));
        expect(screen.getByText(`${runner} ${sample.command}`)).toBeVisible();
        expect(screen.getByRole('button', { name: runner })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
      }
    },
  );

  it('renders and selects the HTTP client, migration and facade examples', () => {
    renderCatalog();
    expect(screen.getAllByRole('tab')).toHaveLength(codeSamples.length + 1);

    fireEvent.click(screen.getByRole('tab', { name: 'HTTP client' }));
    expect(screen.getByRole('tabpanel', { name: 'HTTP client' })).toHaveTextContent(
      'catalog.query("/products", json={"in_stock": True})',
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Migrations' }));
    expect(screen.getByRole('tabpanel', { name: 'Migrations' })).toHaveTextContent(
      'class CreateSchedulerTasksTable(Migration)',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Facades' }));
    expect(screen.getByRole('tabpanel', { name: 'Facades' })).toHaveTextContent(
      'getFacadeAccessor',
    );
    expect(
      screen.getByText('python -B reactor make:facade my_service --accessor my-service'),
    ).toBeVisible();
  });

  it('previews and copies the upcoming Inertia page in each frontend framework', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'navigator',
      Object.assign(Object.create(navigator), { clipboard: { writeText } }),
    );
    renderCatalog();
    const tab = screen.getAllByRole('tab').at(-1)!;
    expect(tab).toHaveAccessibleName('Inertia');
    fireEvent.click(tab);

    const preview = englishMessages.Home.examples.inertiaPreview;
    const files = screen.getByRole('group', { name: preview.framework });
    expect(screen.getByRole('button', { name: 'Copy code' }).parentElement).toContainElement(files);
    for (const framework of ['Vue', 'React', 'Svelte']) {
      expect(within(files).getByRole('button', { name: framework })).toBeVisible();
    }
    expect(screen.getByText(preview.status)).toBeVisible();
    expect(screen.getByRole('link', { name: /Inertia/ })).toHaveAttribute('href', site.inertia);
    expect(screen.queryByRole('button', { name: 'Copy command' })).not.toBeInTheDocument();

    for (const file of inertiaPreviewFiles(preview.announcement)) {
      const choice = within(files).getByRole('button', { name: file.framework });
      fireEvent.click(choice);
      expect(choice).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText(file.fileName)).toBeVisible();
      expect(screen.getByRole('tabpanel', { name: 'Inertia' }).textContent).toBe(file.code);
      fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
      await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(file.code));
    }
  });
});

describe('server interface preview', () => {
  it('switches between the native Rust interface and ASGI compatibility', () => {
    render(
      <ProtocolSwitch
        labels={{
          label: 'Server interface',
          rsgi: 'Native Granian interface',
          asgi: 'ASGI ecosystem compatibility',
        }}
      />,
    );
    expect(screen.getByRole('button', { name: 'RSGI' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Native Granian interface')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Granian' })).toHaveTextContent('Granian');
    expect(screen.getByRole('link', { name: 'Granian' })).toHaveAttribute(
      'href',
      'https://github.com/emmett-framework/granian',
    );

    fireEvent.click(screen.getByRole('button', { name: 'ASGI' }));
    expect(screen.getByRole('button', { name: 'ASGI' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'RSGI' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('ASGI ecosystem compatibility')).toBeVisible();
  });
});
