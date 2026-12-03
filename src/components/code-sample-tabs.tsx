'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { SiReact, SiSvelte, SiVuedotjs } from '@icons-pack/react-simple-icons';
import {
  ArrowLeftRight,
  Boxes,
  Braces,
  Cable,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Database,
  FlaskConical,
  Folders,
  Globe,
  HardDrive,
  Layers,
  ListOrdered,
  Mail,
  PanelsTopLeft,
  Radio,
  Rss,
  Route,
  SquareCode,
  Table2,
  Terminal,
  type LucideIcon,
} from 'lucide-react';
import { asset } from '@/lib/asset';
import type { Locale } from '@/i18n/routing';
import { documentationUrl, type DocumentationPage } from '@/lib/site';
import { DocumentationLink } from './documentation-link';
import { CopyCodeButton } from './copy-code-button';

const commandRunners = ['python -B reactor', 'orionis'] as const;
const frameworkIcons = { Vue: SiVuedotjs, React: SiReact, Svelte: SiSvelte };

const sampleIcons: Record<string, LucideIcon> = {
  http: Globe,
  httpClient: Braces,
  realtime: Radio,
  websocket: ArrowLeftRight,
  sse: Rss,
  orm: Database,
  cache: HardDrive,
  queues: Layers,
  mcp: Cable,
  console: Terminal,
  middleware: Route,
  mail: Mail,
  tests: FlaskConical,
  migrations: Table2,
  facades: Boxes,
  inertia: PanelsTopLeft,
};

interface EditorFile {
  fileName?: string;
  code: string;
  highlightedCode: ReactNode;
}

export interface PythonSampleTab extends EditorFile {
  id: string;
  label: string;
  guide: DocumentationPage;
  command?: string;
}

interface FrontendPreviewTab {
  id: string;
  label: string;
  href: string;
  status: string;
  frameworkLabel: string;
  files: (EditorFile & { framework: keyof typeof frameworkIcons; fileName: string })[];
}

export type CodeSampleTab = PythonSampleTab | FrontendPreviewTab;

interface CodeSampleTabsProps {
  tabs: CodeSampleTab[];
  locale: Locale;
  guideLabel: string;
  tabsLabel: string;
  explorerLabel: string;
  linesLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyCommandLabel?: string;
  commandRunnerLabel?: string;
}

export function CodeSampleTabs({
  tabs,
  locale,
  guideLabel,
  tabsLabel,
  explorerLabel,
  linesLabel,
  copyLabel,
  copiedLabel,
  copyCommandLabel = copyLabel,
  commandRunnerLabel = 'Creation command',
}: CodeSampleTabsProps) {
  const editorId = useId();
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? '');
  const [frameworkIndex, setFrameworkIndex] = useState(0);
  const [commandRunner, setCommandRunner] = useState<(typeof commandRunners)[number]>(
    commandRunners[0],
  );
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  if (!activeTab) return null;

  function fileFor(tab: CodeSampleTab) {
    return 'files' in tab ? (tab.files[frameworkIndex] ?? tab.files[0]) : tab;
  }

  const activeFile = fileFor(activeTab);
  const preview = 'files' in activeTab ? activeTab : undefined;
  const command =
    'command' in activeTab && activeTab.command
      ? `${commandRunner} ${activeTab.command}`
      : undefined;
  const path = (activeFile.fileName ?? activeTab.label).split('/');
  const fileName = path.pop();
  const directory = path.join('/');
  const lineCount = activeFile.code.split('\n').length;

  function selectTab(index: number) {
    const nextIndex = (index + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];

    setActiveTabId(nextTab.id);
    tabsRef.current[nextIndex]?.focus();
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectTab(index + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      selectTab(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectTab(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectTab(tabs.length - 1);
    }
  }

  return (
    <div className="code-editor">
      <div className="editor-titlebar">
        <div className="editor-workspace">
          <SquareCode size={20} aria-hidden="true" />
          <strong>orionis</strong>
          {directory && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <span>{preview ? activeFile.fileName : directory}</span>
            </>
          )}
        </div>
        <span className="editor-language">{preview ? preview.status : 'Python 3.14+'}</span>
      </div>

      <div className="editor-layout">
        <div className="editor-explorer">
          <div className="editor-explorer-heading">
            <Folders size={15} aria-hidden="true" />
            {explorerLabel}
          </div>
          <div
            role="tablist"
            aria-label={tabsLabel}
            aria-orientation="vertical"
            className="editor-tablist"
          >
            {tabs.map((tab, index) => {
              const isSelected = tab.id === activeTab.id;
              const Icon = sampleIcons[tab.id] ?? CodeXml;

              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabsRef.current[index] = element;
                  }}
                  id={`${editorId}-${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${editorId}-${tab.id}-panel`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTabId(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className="editor-tab"
                >
                  <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="editor-picker">
            <select
              aria-label={tabsLabel}
              aria-controls={`${editorId}-${activeTab.id}-panel`}
              value={activeTab.id}
              onChange={(event) => setActiveTabId(event.target.value)}
            >
              {tabs.map((tab) => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>

        <div className="editor-main">
          <div className="editor-filebar">
            {preview ? (
              <div className="editor-file-options" role="group" aria-label={preview.frameworkLabel}>
                {preview.files.map((file, index) => {
                  const Icon = frameworkIcons[file.framework];
                  return (
                    <button
                      key={file.fileName}
                      type="button"
                      title={file.fileName}
                      aria-label={file.framework}
                      aria-pressed={index === frameworkIndex}
                      aria-controls={`${editorId}-${activeTab.id}-panel`}
                      onClick={() => setFrameworkIndex(index)}
                    >
                      <Icon size={17} color="default" aria-hidden="true" />
                      <span>
                        {file.framework}
                        <small>{file.fileName.split('/').pop()}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="editor-filename" title={activeFile.fileName}>
                <Image src={asset('/python-logo.svg')} alt="" width={16} height={16} />
                <span>{fileName}</span>
              </div>
            )}
            <CopyCodeButton
              key={activeFile.fileName ?? activeTab.id}
              code={activeFile.code}
              label={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>

          {tabs.map((tab) => {
            const isSelected = tab.id === activeTab.id;

            return (
              <div
                key={tab.id}
                id={`${editorId}-${tab.id}-panel`}
                role="tabpanel"
                aria-labelledby={`${editorId}-${tab.id}-tab`}
                tabIndex={0}
                hidden={!isSelected}
                className="code-panel"
              >
                <pre className="code-body">
                  <code className="hljs">{fileFor(tab).highlightedCode}</code>
                </pre>
              </div>
            );
          })}
          {command && (
            <div className="code-command-section">
              <div className="code-command-toolbar">
                <span>
                  <Terminal size={15} aria-hidden="true" />
                  {commandRunnerLabel}
                </span>
                <div className="command-runner-switch" role="group" aria-label={commandRunnerLabel}>
                  {commandRunners.map((runner) => (
                    <button
                      key={runner}
                      type="button"
                      aria-pressed={commandRunner === runner}
                      onClick={() => setCommandRunner(runner)}
                    >
                      {runner}
                    </button>
                  ))}
                </div>
              </div>
              <div className="code-command">
                <span className="code-prompt" aria-hidden="true">
                  $
                </span>
                <code>{command}</code>
                <CopyCodeButton
                  key={command}
                  code={command}
                  label={copyCommandLabel}
                  copiedLabel={copiedLabel}
                />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="editor-statusbar">
        <span>
          <ListOrdered size={14} aria-hidden="true" />
          {linesLabel} <strong>{lineCount}</strong>
        </span>
        <DocumentationLink
          href={'guide' in activeTab ? documentationUrl(locale, activeTab.guide) : activeTab.href}
          hrefLang={preview ? undefined : locale}
          label={preview ? 'Inertia.js' : guideLabel}
          topic={activeTab.label}
        />
      </div>
    </div>
  );
}
