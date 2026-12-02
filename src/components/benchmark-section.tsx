'use client';

import { useEffect, useState } from 'react';
import snapshot from '@/content/benchmark-summary.json';
import environment from '@/content/benchmark-environment.json';
import type { Locale } from '@/i18n/routing';

const source =
  'https://raw.githubusercontent.com/orionis-framework/framework/refs/heads/benchmark-results/http-compare/';
const evidence =
  'https://github.com/orionis-framework/framework/tree/benchmark-results/http-compare';
const savedRun = { summary: snapshot, environment, confirmed: false };

export function BenchmarkSection({ locale }: { locale: Locale }) {
  const es = locale === 'es';
  const [run, setRun] = useState<typeof savedRun | null>(null);
  const [selectedWorkers, setSelectedWorkers] = useState(1);
  const labels = es
    ? {
        loading: 'Cargando resultados…',
        ready: 'Explora la ejecución',
        saved: 'Resultado guardado',
      }
    : { loading: 'Loading results…', ready: 'Explore the run', saved: 'Saved result' };
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending || controller.signal.aborted) return;
      pending = true;
      const timeout = new AbortController();
      const timer = window.setTimeout(() => timeout.abort(), 15000);
      const signal = AbortSignal.any([controller.signal, timeout.signal]);
      const revision = Date.now();
      try {
        const read = async (file: string) => {
          const response = await fetch(source + file + '?refresh=' + revision, {
            signal,
            cache: 'no-store',
          });
          if (!response.ok) throw new Error('Benchmark unavailable');
          return response.json();
        };
        const [summary, env] = await Promise.all([read('summary.json'), read('environment.json')]);
        if (
          summary.schema_version !== 2 ||
          !Array.isArray(summary.results) ||
          !summary.results.length ||
          !Array.isArray(summary.settings?.workers) ||
          !summary.settings.workers.length ||
          !summary.settings.workers.every((w: number) => Number.isInteger(w) && w > 0) ||
          !summary.results.every(
            (r: (typeof snapshot.results)[number]) =>
              typeof r.framework === 'string' &&
              Number.isInteger(r.workers) &&
              (r.status === 'failed' ||
                (r.status === 'ok' &&
                  Number.isFinite(r.requests_per_second) &&
                  r.requests_per_second >= 0 &&
                  Number.isFinite(r.mean_latency_ms) &&
                  Number.isFinite(r.p95_latency_ms) &&
                  Number.isFinite(r.errors))),
          ) ||
          !Number.isFinite(Date.parse(env.recorded_at)) ||
          typeof env.commit !== 'string' ||
          typeof env.cpu !== 'string' ||
          typeof env.python !== 'string' ||
          !Number.isInteger(env.logical_cpus) ||
          typeof env.versions?.orionis !== 'string'
        ) {
          throw new Error('Invalid benchmark results');
        }
        if (!controller.signal.aborted) {
          setRun((current) => {
            const previous = current ?? savedRun;
            return Date.parse(env.recorded_at) >= Date.parse(previous.environment.recorded_at)
              ? { summary, environment: env, confirmed: true }
              : previous;
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setRun((current) =>
            current?.confirmed ? { ...current, confirmed: false } : (current ?? savedRun),
          );
        }
      } finally {
        window.clearTimeout(timer);
        pending = false;
      }
    }
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 60000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    window.addEventListener('focus', onVisible);
    window.addEventListener('online', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener('focus', onVisible);
      window.removeEventListener('online', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  const workerOptions = run?.summary.settings.workers ?? snapshot.settings.workers;
  const workers = workerOptions.includes(selectedWorkers) ? selectedWorkers : workerOptions[0];
  const rows = (run?.summary.results ?? [])
    .filter((r) => r.workers === workers && r.status === 'ok')
    .sort((a, b) => b.requests_per_second - a.requests_per_second);
  const chartRows = run
    ? rows.map((metrics) => ({ framework: metrics.framework, metrics }))
    : snapshot.settings.frameworks.map((framework) => ({ framework, metrics: null }));
  const top = rows[0]?.requests_per_second || 1;
  const orionis = rows.find((r) => r.framework.startsWith('orionis'));
  const number = (n: number, digits = 0) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);
  const name = (value: string) =>
    ({
      'orionis-asgi': 'Orionis ASGI',
      'orionis-rsgi': 'Orionis RSGI',
      fastapi: 'FastAPI',
      litestar: 'Litestar',
      starlette: 'Starlette',
    })[value] ?? value;
  return (
    <section
      id="benchmarks"
      className="benchmark-section page-container"
      aria-labelledby="benchmark-title"
    >
      <div className="benchmark-intro">
        <span className="eyebrow">HTTP BENCHMARK · 1.x</span>
        <h2 id="benchmark-title">
          {es ? 'Velocidad que puedes comprobar.' : 'Performance you can verify.'}
        </h2>
        <p>
          {es
            ? 'Todo el poder de Orionis. Resultados abiertos para explorar su rendimiento HTTP.'
            : 'All the power of Orionis. Open results to explore its HTTP performance.'}
        </p>
      </div>
      <div className="benchmark-panel">
        <div className="benchmark-controls">
          <span role="status">
            {!run ? labels.loading : run.confirmed ? labels.ready : labels.saved}
            {run && !run.confirmed && (
              <>
                {' '}
                ·{' '}
                <time dateTime={run.environment.recorded_at}>
                  {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
                    new Date(run.environment.recorded_at),
                  )}
                </time>
              </>
            )}
          </span>
          <div role="group" aria-label="Workers">
            {workerOptions.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={workers === w}
                disabled={!run}
                onClick={() => setSelectedWorkers(w)}
              >
                {w} {w === 1 ? 'worker' : 'workers'}
              </button>
            ))}
          </div>
        </div>
        <noscript>
          <p className="benchmark-source">
            <a href="https://github.com/orionis-framework/framework/blob/benchmark-results/http-compare/summary.md">
              {es ? 'Consultar los resultados del benchmark' : 'Read the benchmark results'}
            </a>
          </p>
        </noscript>
        <div className="benchmark-layout" aria-live="polite" aria-busy={!run}>
          <div className="benchmark-highlight">
            <span>{orionis ? name(orionis.framework) : 'Orionis'}</span>
            <strong>{orionis ? number(orionis.requests_per_second) : '—'}</strong>
            <span>{es ? 'solicitudes / segundo' : 'requests / second'}</span>
            <p>
              {orionis ? number(orionis.mean_latency_ms, 2) : '—'} ms ·{' '}
              {es ? 'latencia media' : 'mean latency'}
            </p>
            <small>
              {es ? 'Mejor resultado de Orionis con' : 'Best Orionis result with'} {workers}{' '}
              {workers === 1 ? 'worker' : 'workers'}.
            </small>
          </div>
          <div className="benchmark-chart">
            <p>
              {es
                ? 'Solicitudes por segundo · más es mejor'
                : 'Requests per second · higher is better'}
            </p>
            <p>
              {es
                ? 'Orionis (ASGI y RSGI) con Granian · FastAPI, Litestar y Starlette con Uvicorn.'
                : 'Orionis (ASGI and RSGI) with Granian · FastAPI, Litestar and Starlette with Uvicorn.'}
            </p>
            {chartRows.map(({ framework, metrics }) => (
              <div className="benchmark-row" key={framework}>
                <div>
                  <span>{name(framework)}</span>
                  <b>{metrics ? number(metrics.requests_per_second) : '—'}</b>
                </div>
                <div className="benchmark-track">
                  {metrics && (
                    <div
                      className={
                        framework.startsWith('orionis') ? 'benchmark-bar orionis' : 'benchmark-bar'
                      }
                      style={{ width: (metrics.requests_per_second / top) * 100 + '%' }}
                    />
                  )}
                </div>
                <small>
                  P95 {metrics ? number(metrics.p95_latency_ms, 2) : '—'} ms ·{' '}
                  {metrics ? number(metrics.errors) : '—'} {es ? 'errores' : 'errors'}
                </small>
              </div>
            ))}
          </div>
        </div>
        <details className="benchmark-context">
          <summary>
            {es ? 'Fecha, entorno y metodología' : 'Date, environment and methodology'}
          </summary>
          {run && (
            <>
              <p>
                {run.confirmed
                  ? es
                    ? 'Datos actualizados'
                    : 'Updated results'
                  : es
                    ? 'Último resultado disponible · actualización sin confirmar'
                    : 'Last available result · update unconfirmed'}{' '}
                ·{' '}
                <time dateTime={run.environment.recorded_at}>
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: 'UTC',
                  }).format(new Date(run.environment.recorded_at))}{' '}
                  UTC
                </time>{' '}
                · {run.environment.commit.slice(0, 7)}
              </p>
              <p>
                Python {run.environment.python} · Orionis {run.environment.versions.orionis} ·{' '}
                {run.environment.cpu} · {run.environment.logical_cpus} vCPU
              </p>
            </>
          )}
          <p>
            {es
              ? 'Mediciones de esta ejecución de CI; el rendimiento depende del entorno y de la carga. Se muestran únicamente resultados completados correctamente. ASGI y RSGI son configuraciones distintas.'
              : 'Measurements from this CI run; performance depends on environment and workload. Only successful results are shown. ASGI and RSGI are distinct configurations.'}
          </p>
          <div className="benchmark-links">
            <a href={evidence}>{es ? 'Ver todas las pruebas ↗' : 'Explore the evidence ↗'}</a>
            <a href={source + 'environment.json'}>
              {es ? 'Entorno completo ↗' : 'Full environment ↗'}
            </a>
            <a
              href={
                es
                  ? 'https://docs.orionis-framework.com/es/getting-started'
                  : 'https://docs.orionis-framework.com/en/getting-started'
              }
            >
              {es ? 'Empieza con Orionis →' : 'Get started with Orionis →'}
            </a>
          </div>
        </details>
      </div>
    </section>
  );
}
