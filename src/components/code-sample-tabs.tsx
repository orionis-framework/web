'use client';

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { Terminal } from 'lucide-react';
import { asset } from '@/lib/asset';
import type { Locale } from '@/i18n/routing';
import type { DocumentationPage } from '@/lib/site';
import { DocumentationLink } from './documentation-link';
import { CopyCodeButton } from './copy-code-button';

const commandRunners = ['python -B reactor', 'orionis'] as const;

export interface CodeSampleTab {
  id: string;
  guide: DocumentationPage;
  label: string;
  fileName?: string;
  code: string;
  highlightedCode: ReactNode;
  command?: string;
}

interface CodeSampleTabsProps {
  tabs: CodeSampleTab[];
  locale: Locale;
  guideLabel: string;
  tabsLabel: string;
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
  copyLabel,
  copiedLabel,
  copyCommandLabel = copyLabel,
  commandRunnerLabel = 'Creation command',
}: CodeSampleTabsProps) {
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? '');
  const [commandRunner, setCommandRunner] = useState<(typeof commandRunners)[number]>(
    commandRunners[0],
  );
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const command = activeTab?.command ? `${commandRunner} ${activeTab.command}` : undefined;

  if (!activeTab) return null;

  function selectTab(index: number) {
    const nextIndex = (index + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];

    setActiveTabId(nextTab.id);
    tabsRef.current[nextIndex]?.focus();
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectTab(index + 1);
    } else if (event.key === 'ArrowLeft') {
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
    <div className="code-editor min-w-0">
      <div className="editor-tabs">
        <div role="tablist" aria-label={tabsLabel} className="editor-tablist">
          {tabs.map((tab, index) => {
            const isSelected = tab.id === activeTab.id;

            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabsRef.current[index] = element;
                }}
                id={`${tab.id}-tab`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${tab.id}-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTabId(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className="editor-tab"
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="editor-filebar">
        <div className="editor-filename">
          <Image src={asset('/python-logo.svg')} alt="" width={16} height={16} />
          <span>{activeTab.fileName ?? activeTab.label}</span>
        </div>
        <span className="editor-language">Python 3.14+</span>
        <CopyCodeButton code={activeTab.code} label={copyLabel} copiedLabel={copiedLabel} />
      </div>

      {tabs.map((tab) => {
        const isSelected = tab.id === activeTab.id;

        return (
          <div
            key={tab.id}
            id={`${tab.id}-panel`}
            role="tabpanel"
            aria-labelledby={`${tab.id}-tab`}
            tabIndex={0}
            hidden={!isSelected}
            className="code-panel"
          >
            <div className="code-body">
              <div className="code-line-numbers" aria-hidden="true">
                {Array.from({ length: tab.code.split('\n').length }, (_, index) => index + 1).map(
                  (lineNumber) => (
                    <span key={lineNumber}>{lineNumber}</span>
                  ),
                )}
              </div>
              <pre>
                <code lang="python" className="hljs">
                  {tab.highlightedCode}
                </code>
              </pre>
            </div>
          </div>
        );
      })}
      {command && (
        <div className="code-command-section">
          <div className="code-command-toolbar">
            <span>{commandRunnerLabel}</span>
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
            <Terminal size={16} aria-hidden="true" />
            <code>{command}</code>
            <CopyCodeButton code={command} label={copyCommandLabel} copiedLabel={copiedLabel} />
          </div>
        </div>
      )}
      <div className="editor-guide">
        <DocumentationLink
          locale={locale}
          guide={activeTab.guide}
          label={guideLabel}
          topic={activeTab.label}
        />
      </div>
    </div>
  );
}
