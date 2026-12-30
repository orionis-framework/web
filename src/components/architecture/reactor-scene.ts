import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createReactorCore } from './reactor-core';
import { createReactorNetwork } from './reactor-network';
import { lifecycleSequence, phaseDuration } from './lifecycle';
import {
  boardView,
  clampSceneZoom,
  fitSceneDistance,
  MAX_SCENE_ZOOM,
  MIN_SCENE_ZOOM,
  stepSceneZoom,
} from './scene-camera';

export interface ReactorSettings {
  paused: boolean;
  expanded: boolean;
  reducedMotion: boolean;
  phase: number;
  zoom: number;
}

export interface BoardAppearance {
  fontFamily: string;
  cyan: string;
  gold: string;
}

interface ReactorSceneOptions {
  canvas: HTMLCanvasElement;
  host: HTMLDivElement;
  settings: ReactorSettings;
  timeline: { current: number };
  onPhase: (phase: number) => void;
  onPhaseProgress: (fraction: number) => void;
  onReducedMotion: () => void;
  onContextLost: () => void;
  onZoom: (zoom: number) => void;
  onReady: () => void;
}

export function createReactorScene({
  canvas,
  host,
  settings,
  timeline,
  onPhase,
  onPhaseProgress,
  onReducedMotion,
  onContextLost,
  onZoom,
  onReady,
}: ReactorSceneOptions) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new THREE.Scene();
  const cleanups: (() => void)[] = [];
  let disposed = false;
  let frameId = 0;

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    cleanups.forEach((cleanup) => cleanup());
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Line ||
        object instanceof THREE.Points
      ) {
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          materials.add(material);
          for (const value of Object.values(material))
            if (value instanceof THREE.Texture) textures.add(value);
        }
        if (object instanceof THREE.InstancedMesh) object.dispose();
      }
      if (object instanceof THREE.Light && 'shadow' in object) {
        (object as THREE.DirectionalLight).shadow?.dispose();
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    // A theme change reuses this canvas. Clear texture unpack flags before
    // the next renderer initializes its 3D textures on the same WebGL context.
    if (!renderer.getContext().isContextLost()) renderer.resetState();
    renderer.dispose();
  }

  try {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, host.clientWidth < 500 ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    // Studio reflections give metal and ceramic surfaces depth without remote textures.
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    cleanups.push(
      () => room.dispose(),
      () => pmrem.dispose(),
    );
    const environment = pmrem.fromScene(room, 0.035, 0.1, 100, { size: 128 });
    cleanups.push(() => environment.dispose());
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.64;

    const camera = new THREE.PerspectiveCamera(boardView.fov, 1, 0.1, 100);
    const viewDirection = new THREE.Vector3(...boardView.direction).normalize();
    const controls = new OrbitControls(camera, canvas);
    cleanups.push(() => controls.dispose());
    controls.target.set(...boardView.target);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.7;
    controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;
    controls.enableDamping = false;
    controls.rotateSpeed = 0.55;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.15;
    controls.minAzimuthAngle = -0.65;
    controls.maxAzimuthAngle = 0.85;

    scene.add(new THREE.HemisphereLight(0xd5ebfb, 0x18273b, 1.05));
    const keyLight = new THREE.DirectionalLight(0xfff1d8, 2.6);
    keyLight.position.set(-5, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    Object.assign(keyLight.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0x8acaf1, 2.2);
    rim.position.set(5, 5, -6);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xd1e8ff, 0.85);
    fill.position.set(5, 2, 8);
    scene.add(fill);

    const style = getComputedStyle(host);
    const appearance: BoardAppearance = {
      fontFamily: style.getPropertyValue('--font-titillium-web').trim(),
      cyan: style.getPropertyValue('--cyan').trim(),
      gold: style.getPropertyValue('--gold').trim(),
    };
    const core = createReactorCore(THREE, appearance);
    const network = createReactorNetwork(THREE, appearance);
    const board = new THREE.Group();
    board.add(core.group, network.group);
    scene.add(board);

    let turntableTime = 0;
    let turntableEnabled = true;
    let previousTime = 0;
    let lastProgressPercent = -1;
    let lastPaint = 0;
    let visible = true;
    let interacting = false;
    let expansion = settings.expanded ? 1 : 0;
    let firstFrameRendered = false;

    function requestDraw() {
      if (disposed) return;
      if (!frameId && visible && document.visibilityState !== 'hidden')
        frameId = requestAnimationFrame(render);
    }

    function render(time: number) {
      frameId = 0;
      if (disposed || !visible || document.visibilityState === 'hidden') {
        previousTime = 0;
        return;
      }
      const playing = !settings.paused && !settings.reducedMotion && !interacting;
      if (host.clientWidth < 500 && playing && time - lastPaint < 30) {
        frameId = requestAnimationFrame(render);
        return;
      }
      const delta = previousTime ? (time - previousTime) / 1000 : 0;
      previousTime = playing ? time : 0;
      const paintDelta = (time - lastPaint) / 1000;
      lastPaint = time;
      if (playing) {
        timeline.current += delta;
        if (turntableEnabled) {
          turntableTime += delta;
          board.rotation.y = boardView.sweepAngle * Math.sin(turntableTime * 0.45);
        }
        const phase =
          lifecycleSequence[
            Math.floor(timeline.current / phaseDuration) % lifecycleSequence.length
          ];
        if (phase !== settings.phase) {
          settings.phase = phase;
          onPhase(phase);
        }
      }
      const progressPercent = Math.floor(((timeline.current / phaseDuration) % 1) * 100);
      if (progressPercent !== lastProgressPercent) {
        lastProgressPercent = progressPercent;
        onPhaseProgress(progressPercent / 100);
      }
      const targetExpansion = Number(settings.expanded);
      expansion = settings.reducedMotion
        ? targetExpansion
        : THREE.MathUtils.damp(expansion, targetExpansion, 9, Math.min(paintDelta, 0.1));
      if (Math.abs(expansion - targetExpansion) < 0.001) expansion = targetExpansion;
      core.update(timeline.current, settings.phase, expansion, settings.reducedMotion);
      network.update(timeline.current, settings.phase, expansion, settings.reducedMotion);
      renderer.render(scene, camera);
      if (!firstFrameRendered) {
        firstFrameRendered = true;
        onReady();
      }
      if (playing || expansion !== targetExpansion) frameId = requestAnimationFrame(render);
    }

    let initializedCamera = false;
    let fitDistance = 15;
    function resize() {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      camera.aspect = aspect;
      const distance = fitSceneDistance(aspect, camera.fov);
      fitDistance = distance;
      const direction = initializedCamera
        ? camera.position.clone().sub(controls.target).normalize()
        : viewDirection;
      camera.position.copy(controls.target).addScaledVector(direction, distance / settings.zoom);
      controls.minDistance = fitDistance / MAX_SCENE_ZOOM;
      controls.maxDistance = fitDistance / MIN_SCENE_ZOOM;
      camera.updateProjectionMatrix();
      controls.update();
      initializedCamera = true;
      renderer.setSize(width, height, false);
      requestDraw();
    }
    const resizeObserver = new ResizeObserver(resize);
    cleanups.push(() => resizeObserver.disconnect());
    resizeObserver.observe(host);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() {
      settings.reducedMotion = motionQuery.matches;
      if (motionQuery.matches) {
        settings.paused = true;
        onReducedMotion();
      }
      requestDraw();
    }
    const visibilityChanged = () => {
      previousTime = 0;
      requestDraw();
    };
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibilityChanged();
    });
    cleanups.push(() => intersectionObserver.disconnect());
    intersectionObserver.observe(host);
    const contextLost = (event: Event) => {
      event.preventDefault();
      dispose();
      onContextLost();
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    document.addEventListener('visibilitychange', visibilityChanged);
    motionQuery.addEventListener('change', updateMotion);
    cleanups.push(() => {
      canvas.removeEventListener('webglcontextlost', contextLost);
      document.removeEventListener('visibilitychange', visibilityChanged);
      motionQuery.removeEventListener('change', updateMotion);
    });
    controls.addEventListener('start', () => {
      interacting = true;
      turntableEnabled = false;
      previousTime = 0;
    });
    controls.addEventListener('end', () => {
      interacting = false;
      previousTime = 0;
      requestDraw();
    });
    controls.addEventListener('change', () => {
      const nextZoom = clampSceneZoom(fitDistance / camera.position.distanceTo(controls.target));
      if (Math.abs(nextZoom - settings.zoom) > 0.0001) {
        settings.zoom = nextZoom;
        onZoom(nextZoom);
      }
      requestDraw();
    });
    function zoomTo(value: number) {
      const nextZoom = clampSceneZoom(value);
      settings.zoom = nextZoom;
      const direction = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(direction, fitDistance / nextZoom);
      controls.update();
      onZoom(nextZoom);
      requestDraw();
    }
    updateMotion();
    resize();
    return {
      draw: requestDraw,
      reset: () => {
        settings.zoom = 1;
        turntableTime = 0;
        board.rotation.y = 0;
        turntableEnabled = true;
        controls.target.set(...boardView.target);
        camera.position.copy(controls.target).addScaledVector(viewDirection, fitDistance);
        controls.update();
        onZoom(1);
        requestDraw();
      },
      zoomTo,
      zoomBy: (direction: 1 | -1) => zoomTo(stepSceneZoom(settings.zoom, direction)),
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
