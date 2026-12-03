import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import {
  boardView,
  MAX_SCENE_ZOOM,
  MIN_SCENE_ZOOM,
  clampSceneZoom,
  fitSceneDistance,
  stepSceneZoom,
} from './scene-camera';

describe('scene zoom controls', () => {
  it('keeps wheel, pinch and button values inside the available zoom range', () => {
    expect(clampSceneZoom(-Infinity)).toBe(MIN_SCENE_ZOOM);
    expect(clampSceneZoom(0)).toBe(MIN_SCENE_ZOOM);
    expect(clampSceneZoom(Infinity)).toBe(MAX_SCENE_ZOOM);
    expect(clampSceneZoom(10)).toBe(MAX_SCENE_ZOOM);
    expect(clampSceneZoom(1)).toBe(1);
    expect(clampSceneZoom(Number.NaN)).toBe(1);
  });

  it('makes zoom-in and zoom-out reversible away from the limits', () => {
    const closer = stepSceneZoom(1, 1);
    expect(closer).toBeGreaterThan(1);
    expect(stepSceneZoom(closer, -1)).toBeCloseTo(1);
    const farther = stepSceneZoom(1, -1);
    expect(farther).toBeLessThan(1);
    expect(stepSceneZoom(farther, 1)).toBeCloseTo(1);
  });

  it('stops repeated button presses at each limit and lets visitors move away again', () => {
    let zoom = 1;
    for (let index = 0; index < 40; index++) zoom = stepSceneZoom(zoom, 1);
    expect(zoom).toBe(MAX_SCENE_ZOOM);
    expect(stepSceneZoom(zoom, -1)).toBeLessThan(MAX_SCENE_ZOOM);
    for (let index = 0; index < 40; index++) zoom = stepSceneZoom(zoom, -1);
    expect(zoom).toBe(MIN_SCENE_ZOOM);
    expect(stepSceneZoom(zoom, 1)).toBeGreaterThan(MIN_SCENE_ZOOM);
  });
});

describe('initial scene framing', () => {
  it.each([0.5, 1, 1.55, 1.85, 2.8])(
    'keeps the moving board and raised lid in frame at aspect ratio %s',
    (aspect) => {
      const distance = fitSceneDistance(aspect);
      const camera = new PerspectiveCamera(boardView.fov, aspect, 0.1, 100);
      const target = new Vector3(...boardView.target);
      camera.position
        .copy(target)
        .addScaledVector(new Vector3(...boardView.direction).normalize(), distance);
      camera.lookAt(target);
      camera.updateMatrixWorld();

      for (const [halfWidth, y, halfDepth] of [
        [5.18, -1.12, 3.34],
        [1.41, 1.81, 1.41],
      ]) {
        for (const x of [-halfWidth, halfWidth]) {
          for (const z of [-halfDepth, halfDepth]) {
            for (const yaw of [-boardView.sweepAngle, 0, boardView.sweepAngle]) {
              const point = new Vector3(x, y, z)
                .applyAxisAngle(new Vector3(0, 1, 0), yaw)
                .project(camera);
              expect(Math.abs(point.x)).toBeLessThan(0.97);
              expect(Math.abs(point.y)).toBeLessThan(0.97);
            }
          }
        }
      }
    },
  );

  it('moves back in a narrow viewport and when a narrower lens is used', () => {
    expect(fitSceneDistance(0.5)).toBeGreaterThan(fitSceneDistance(2));
    expect(fitSceneDistance(1.5, 25)).toBeGreaterThan(fitSceneDistance(1.5, 45));
  });

  it('keeps the closest default-lens camera outside the physical sculpture', () => {
    expect(fitSceneDistance(3) / MAX_SCENE_ZOOM).toBeGreaterThan(6);
  });

  it('rejects unusable viewport or lens measurements', () => {
    for (const aspect of [0, -1, Infinity, NaN]) {
      expect(() => fitSceneDistance(aspect)).toThrow(RangeError);
    }
    for (const fov of [0, -1, 180, Infinity, NaN]) {
      expect(() => fitSceneDistance(1, fov)).toThrow(RangeError);
    }
  });
});
