'use client';

import { SiInertia, SiReact, SiSvelte, SiVuedotjs } from '@icons-pack/react-simple-icons';
import { ArrowUpRight, CodeXml, Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { frontends, type Frontend } from '@/content/inertia-samples';
import type { Locale } from '@/i18n/routing';
import { site } from '@/lib/site';
import styles from './inertia-section.module.css';

const brands = {
  Vue: { icon: SiVuedotjs, tint: '#44e7aa', extension: 'vue' },
  React: { icon: SiReact, tint: '#60dcff', extension: 'tsx' },
  Svelte: { icon: SiSvelte, tint: '#ff764d', extension: 'svelte' },
};
const interval = 6000;
const stars = [
  [62, 128],
  [116, 310],
  [175, 70],
  [263, 287],
  [370, 48],
  [498, 92],
  [605, 280],
  [484, 375],
  [270, 407],
];

function Projection() {
  return (
    <svg aria-hidden="true" className={styles.projection} viewBox="0 0 680 460" fill="none">
      <defs>
        <linearGradient id="project-beam" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".42" />
        </linearGradient>
        <radialGradient id="project-emitter">
          <stop stopColor="currentColor" stopOpacity=".52" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="project-metal" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#0c1828" />
          <stop offset=".16" stopColor="#3d5770" />
          <stop offset=".4" stopColor="#102438" />
          <stop offset=".75" stopColor="#081322" />
          <stop offset=".98" stopColor="#29435b" />
        </linearGradient>
        <path id="spark" d="M0 -7 1 -1 6 0 1 1 0 7 -1 1 -6 0 -1 -1Z" />
      </defs>
      {stars.map(([x, y]) => (
        <use key={x} href="#spark" x={x} y={y} fill="#b8e9ff" className={styles.star} />
      ))}
      <g stroke="currentColor">
        <ellipse cx="340" cy="350" rx="302" ry="66" opacity=".12" />
        <ellipse cx="340" cy="350" rx="269" ry="56" strokeDasharray="2 7" opacity=".5" />
        <ellipse cx="340" cy="350" rx="235" ry="48" opacity=".24" />
        <ellipse
          cx="340"
          cy="350"
          rx="235"
          ry="48"
          strokeDasharray="70 420 8 492"
          className={styles.stream}
        />
        <ellipse cx="340" cy="189" rx="302" ry="94" opacity=".3" transform="rotate(-13 340 189)" />
        <ellipse cx="340" cy="189" rx="302" ry="94" opacity=".17" transform="rotate(13 340 189)" />
        <ellipse
          cx="340"
          cy="189"
          rx="302"
          ry="94"
          stroke="#d5fbff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="1 218 1 670 1 440"
          transform="rotate(-13 340 189)"
          className={styles.stream}
        />
      </g>
      <ellipse cx="340" cy="351" rx="215" ry="58" fill="url(#project-emitter)" />
      <g stroke="currentColor">
        <path
          d="M198 343v10a142 34 0 0 0 284 0v-10"
          fill="url(#project-metal)"
          strokeOpacity=".7"
        />
        <ellipse cx="340" cy="343" rx="142" ry="34" fill="#0f2336" />
        <ellipse
          cx="340"
          cy="343"
          rx="135"
          ry="31"
          strokeDasharray="1 7"
          strokeWidth="3"
          opacity=".8"
        />
        <path
          d="M225 333v10a115 26 0 0 0 230 0v-10"
          fill="url(#project-metal)"
          strokeWidth="2"
          className={styles.rim}
        />
        <ellipse cx="340" cy="333" rx="115" ry="26" fill="#0a1725" />
        <ellipse cx="340" cy="333" rx="99" ry="21" opacity=".8" />
        <ellipse cx="340" cy="333" rx="83" ry="17" strokeWidth="3" className={styles.rim} />
      </g>
      <path d="M231 142H449L420 333Q340 364 260 333Z" fill="url(#project-beam)" />
      <ellipse cx="340" cy="331" rx="120" ry="31" fill="url(#project-emitter)" />
      <path d="m340 315 8 13 47 4-47 3-8 14-8-14-47-3 47-4Z" fill="#ffe38d" />
      <g stroke="currentColor" strokeLinecap="round" className={styles.rays}>
        {Array.from({ length: 19 }, (_, i) => i - 9).map((i) => (
          <path
            key={i}
            d={`M${340 + i * 8.2} 333 L${340 + i * 11} 140`}
            strokeDasharray={`2 ${40 + Math.abs(i * 17)}`}
          />
        ))}
      </g>
    </svg>
  );
}

export function InertiaSection({
  locale,
  onExample,
}: {
  locale: Locale;
  onExample: (framework: Frontend) => void;
}) {
  const t = useTranslations('Home.inertia');
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const active = frontends[index];
  const current = brands[active];

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPlaying(!motion.matches);
    syncMotion();
    motion.addEventListener('change', syncMotion);
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = window.setInterval(
      () => setIndex((old) => (old + 1) % frontends.length),
      interval,
    );
    return () => window.clearInterval(timer);
  }, [playing, visible]);

  function select(i: number) {
    setIndex(i);
    setPlaying(false);
  }

  return (
    <section
      id="inertia"
      ref={sectionRef}
      aria-labelledby="inertia-title"
      className={styles.section}
      data-running={playing && visible}
      style={{ '--tint': current.tint } as CSSProperties}
    >
      <div className={`page-container ${styles.layout}`}>
        <div className={styles.heading}>
          <p className="eyebrow">
            <SiInertia size={19} aria-hidden="true" />
            {t('eyebrow')} <span className={styles.available}>{t('available')}</span>
          </p>
          <h2 id="inertia-title">
            {t('title')}
            <br />
            <span className="text-accent">{t('accent')}</span>
          </h2>
          <p className={`section-description ${styles.description}`}>{t('description')}</p>
        </div>
        <div className={styles.stage}>
          <div className={styles.sky} aria-hidden="true">
            <Projection />
          </div>
          <div className={styles.request} aria-hidden="true">
            <span>GET</span> /project
          </div>
          <button
            type="button"
            aria-label={playing ? t('pause') : t('play')}
            title={playing ? t('pause') : t('play')}
            className={styles.pause}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? (
              <Pause size={15} aria-hidden="true" />
            ) : (
              <Play size={15} aria-hidden="true" />
            )}
          </button>
          {frontends.map((name, i) => {
            const { icon: Icon, tint } = brands[name];
            const slot = (i - index + frontends.length) % frontends.length;
            return (
              <button
                key={name}
                className={styles.medal}
                type="button"
                data-slot={slot}
                style={{ '--hue': tint } as CSSProperties}
                onClick={() => select(i)}
                aria-label={name}
                aria-pressed={i === index}
              >
                <span className={styles.crystal}>
                  <span className={styles.glass}>
                    <Icon size="100%" aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
          <span className={styles.filename} aria-hidden="true">
            Project.{current.extension}
          </span>
        </div>
        <div className={styles.actions}>
          <div className={styles.selector} role="group" aria-label={t('chooser')}>
            {frontends.map((name, i) => {
              const { icon: Icon, tint } = brands[name];
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                  style={{ '--hue': tint } as CSSProperties}
                >
                  <Icon size={19} aria-hidden="true" />
                  {name}
                </button>
              );
            })}
          </div>
          <div className={styles.links}>
            <a
              href="#code-editor"
              className="button button-primary"
              onClick={() => {
                setPlaying(false);
                onExample(active);
              }}
            >
              <CodeXml size={17} aria-hidden="true" />
              {t('example', { framework: active })}
            </a>
            <a href={site.inertiaGuide(locale)} hrefLang={locale} className={styles.guide}>
              {t('guide')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
