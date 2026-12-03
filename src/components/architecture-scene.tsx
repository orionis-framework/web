'use client';

import { CircuitBoard, Layers3, Minus, Move, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { useEffect, useId, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { lifecycleSequence, phaseDuration } from './architecture/lifecycle';
import { MAX_SCENE_ZOOM, MIN_SCENE_ZOOM } from './architecture/scene-camera';

interface ArchitectureSceneProps {
  labels: {
    description: string;
    title: string;
    pause: string;
    play: string;
    expand: string;
    collapse: string;
    reset: string;
    zoomIn: string;
    zoomOut: string;
    resetZoom: string;
    unavailable: string;
    lifecycle: string;
    interact: string;
    steps: { title: string; description: string; scope: string }[];
  };
}

export function ArchitectureScene({ labels }: ArchitectureSceneProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const settingsRef = useRef({
    paused: false,
    expanded: false,
    reducedMotion: false,
    phase: 0,
    zoom: 1,
  });
  const timelineRef = useRef(0);
  const resetRef = useRef<(() => void) | null>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const zoomByRef = useRef<((direction: 1 | -1) => void) | null>(null);
  const zoomToRef = useRef<((value: number) => void) | null>(null);
  const [sceneStatus, setSceneStatus] = useState<{
    theme?: string;
    value: 'loading' | 'ready' | 'fallback';
  }>({ value: 'loading' });
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState(0);
  const [zoom, setZoom] = useState(1);
  const instructionsId = useId();
  const { resolvedTheme } = useTheme();
  const status = sceneStatus.theme === resolvedTheme ? sceneStatus.value : 'loading';

  useEffect(() => {
    const host = viewportRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !resolvedTheme) return;
    let cancelled = false;
    let dispose = () => {};
    function updateStatus(value: 'loading' | 'ready' | 'fallback') {
      if (!cancelled) setSceneStatus({ theme: resolvedTheme, value });
    }

    async function initialize() {
      const [{ createReactorScene }] = await Promise.all([
        import('./architecture/reactor-scene'),
        document.fonts.ready,
      ]);
      if (cancelled || !host || !canvas) return;
      updateStatus('loading');
      const scene = createReactorScene({
        canvas,
        host,
        settings: settingsRef.current,
        timeline: timelineRef,
        onPhase: setPhase,
        onPhaseProgress: (fraction) => {
          stepsRef.current?.style.setProperty('--phase-progress', String(fraction));
        },
        onReducedMotion: () => setPaused(true),
        onContextLost: () => updateStatus('fallback'),
        onReady: () => updateStatus('ready'),
        onZoom: setZoom,
      });
      dispose = scene.dispose;
      drawRef.current = scene.draw;
      resetRef.current = scene.reset;
      zoomByRef.current = scene.zoomBy;
      zoomToRef.current = scene.zoomTo;
    }
    initialize().catch(() => {
      dispose();
      updateStatus('fallback');
    });
    return () => {
      cancelled = true;
      dispose();
      resetRef.current = null;
      drawRef.current = null;
      zoomByRef.current = null;
      zoomToRef.current = null;
    };
  }, [resolvedTheme]);
  function selectPhase(index: number) {
    settingsRef.current.phase = index;
    settingsRef.current.paused = true;
    timelineRef.current = lifecycleSequence.indexOf(index) * phaseDuration;
    setPhase(index);
    setPaused(true);
    drawRef.current?.();
  }
  function togglePause() {
    // Reduced motion pauses autoplay. Explicit play lets the visitor opt into motion.
    if (paused) settingsRef.current.reducedMotion = false;
    settingsRef.current.paused = !paused;
    setPaused(!paused);
    drawRef.current?.();
  }
  function toggleExpanded() {
    settingsRef.current.expanded = !expanded;
    setExpanded(!expanded);
    drawRef.current?.();
  }

  return (
    <div
      className="architecture-scene"
      data-state={status}
      data-phase={phase}
      aria-busy={status === 'loading'}
      aria-hidden={status === 'loading'}
    >
      <div className="scene-header">
        <div className="scene-heading">
          <CircuitBoard size={18} aria-hidden="true" />
          {labels.title}
        </div>
        <div className="scene-controls">
          <div className="scene-zoom-controls">
            <button
              type="button"
              className="icon-button"
              onClick={() => zoomByRef.current?.(-1)}
              disabled={status !== 'ready' || zoom <= MIN_SCENE_ZOOM + 0.001}
              aria-label={labels.zoomOut}
              title={labels.zoomOut}
            >
              <Minus size={16} />
            </button>
            <button
              type="button"
              className="scene-zoom-value"
              onClick={() => zoomToRef.current?.(1)}
              disabled={status !== 'ready'}
              aria-label={labels.resetZoom}
              title={labels.resetZoom}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => zoomByRef.current?.(1)}
              disabled={status !== 'ready' || zoom >= MAX_SCENE_ZOOM - 0.001}
              aria-label={labels.zoomIn}
              title={labels.zoomIn}
            >
              <Plus size={16} />
            </button>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={togglePause}
            disabled={status !== 'ready'}
            aria-pressed={paused}
            aria-label={paused ? labels.play : labels.pause}
            title={paused ? labels.play : labels.pause}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={toggleExpanded}
            disabled={status !== 'ready'}
            aria-pressed={expanded}
            aria-label={expanded ? labels.collapse : labels.expand}
            title={expanded ? labels.collapse : labels.expand}
          >
            <Layers3 size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => resetRef.current?.()}
            disabled={status !== 'ready'}
            aria-label={labels.reset}
            title={labels.reset}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      <div ref={viewportRef} className="scene-viewport">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={labels.description}
          aria-describedby={instructionsId}
          aria-hidden={status !== 'ready'}
        />
        {status === 'fallback' && (
          <>
            <Image
              className="scene-static-board"
              src={asset('/images/architecture-board.webp')}
              alt={labels.description}
              fill
              sizes="(max-width: 759px) 100vw, 56vw"
            />
            <p className="scene-unavailable">{labels.unavailable}</p>
          </>
        )}
        <span className="scene-interact" id={instructionsId}>
          <Move size={12} aria-hidden="true" />
          {labels.interact}
        </span>
      </div>
      <div className="scene-lifecycle" role="group" aria-label={labels.lifecycle}>
        <div
          className="scene-phase-detail"
          aria-live={paused ? 'polite' : 'off'}
          aria-atomic="true"
        >
          <span className="scene-phase-number" aria-hidden="true">
            0{phase + 1}
            <span> / 05</span>
          </span>
          <div>
            <span className="scene-phase-scope">{labels.steps[phase].scope}</span>
            <p>{labels.steps[phase].description}</p>
          </div>
        </div>
        <ol ref={stepsRef} className="scene-steps">
          {labels.steps.map((step, index) => (
            <li key={step.title}>
              <button
                type="button"
                onClick={() => selectPhase(index)}
                aria-pressed={phase === index}
              >
                <span className="scene-step-track">
                  <span />
                </span>
                <span className="scene-step-label">{step.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
