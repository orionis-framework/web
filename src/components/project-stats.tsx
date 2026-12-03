'use client';

import { SiGithub } from '@icons-pack/react-simple-icons';
import { ArrowUpRight, Package, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { loadProjectStats, type ProjectStats as Stats } from '@/lib/project-stats';
import { site } from '@/lib/site';

interface ProjectStatsProps {
  locale: Locale;
  starsLabel: string;
  versionLabel: string;
  unavailableLabel: string;
}

export function ProjectStats({
  locale,
  starsLabel,
  versionLabel,
  unavailableLabel,
}: ProjectStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadProjectStats({ signal: controller.signal }).then((latest) => {
      if (!controller.signal.aborted) setStats(latest);
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="project-stats" aria-live="polite" aria-busy={stats === null}>
      <a href={site.repo} className="project-stat" target="_blank" rel="noreferrer">
        <SiGithub size={23} color="currentColor" aria-hidden="true" />
        <span className="stat-copy">
          <span className="stat-value">
            {stats && stats.stars !== null ? (
              <>
                {new Intl.NumberFormat(locale).format(stats.stars)}
                <Star size={16} aria-hidden="true" />
              </>
            ) : (
              'GitHub'
            )}
          </span>
          <span>{stats?.stars === null ? unavailableLabel : starsLabel}</span>
        </span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a href={site.pypi} className="project-stat" target="_blank" rel="noreferrer">
        <Package size={25} strokeWidth={1.5} aria-hidden="true" />
        <span className="stat-copy">
          <span className="stat-value">{stats?.version ? `v${stats.version}` : 'PyPI'}</span>
          <span>{stats?.version === null ? unavailableLabel : versionLabel}</span>
        </span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
}
