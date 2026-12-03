import type * as THREE from 'three';
import type { BoardAppearance } from './reactor-scene';
import { phaseDuration } from './lifecycle';

/** A surface-mounted multichip package with separable substrates and a gold lid inlay. */
export function createReactorCore(three: typeof THREE, appearance: BoardAppearance) {
  const { fontFamily } = appearance;
  const group = new three.Group();
  group.name = 'Orionis processor';
  const graphite = new three.MeshStandardMaterial({
    color: '#26323c',
    metalness: 0.66,
    roughness: 0.34,
  });
  const ceramic = new three.MeshStandardMaterial({
    color: '#131e26',
    metalness: 0.24,
    roughness: 0.56,
  });
  const titanium = new three.MeshStandardMaterial({
    color: '#798b98',
    metalness: 0.83,
    roughness: 0.31,
  });
  const nickel = new three.MeshStandardMaterial({
    color: '#c2bba2',
    metalness: 0.77,
    roughness: 0.32,
  });

  // Center the fillet inside the requested dimensions so adjacent pieces fit flush.
  function plate(
    parent: THREE.Group,
    width: number,
    height: number,
    radius: number,
    bevel: number,
    y: number,
    material: THREE.Material,
  ) {
    const half = width / 2 - bevel;
    const tangent = half - radius;
    const outline = new three.Shape();
    outline.moveTo(-tangent, -half);
    outline.lineTo(tangent, -half);
    outline.quadraticCurveTo(half, -half, half, -tangent);
    outline.lineTo(half, tangent);
    outline.quadraticCurveTo(half, half, tangent, half);
    outline.lineTo(-tangent, half);
    outline.quadraticCurveTo(-half, half, -half, tangent);
    outline.lineTo(-half, -tangent);
    outline.quadraticCurveTo(-half, -half, -tangent, -half);

    const depth = height - 2 * bevel;
    const geometry = new three.ExtrudeGeometry(outline, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 5,
      steps: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    geometry.rotateX(-Math.PI / 2);
    const piece = new three.Mesh(geometry, material);
    piece.position.y = y;
    piece.castShadow = true;
    piece.receiveShadow = true;
    parent.add(piece);
    return piece;
  }

  function print(width: number, height: number, draw: (ink: CanvasRenderingContext2D) => void) {
    const bitmap = document.createElement('canvas');
    bitmap.width = width;
    bitmap.height = height;
    const ink = bitmap.getContext('2d')!;
    draw(ink);
    const texture = new three.CanvasTexture(bitmap);
    texture.colorSpace = three.SRGBColorSpace;
    texture.anisotropy = 4;
    return new three.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
  }

  function topPrint(parent: THREE.Group, width: number, y: number, material: THREE.Material) {
    const surface = new three.Mesh(new three.PlaneGeometry(width, width), material);
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = y;
    parent.add(surface);
  }

  function engravedName(parent: THREE.Group, text: string, z: number, y: number) {
    const ink = print(640, 112, (context) => {
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = `600 90px ${fontFamily || 'sans-serif'}`;
      context.letterSpacing = '6px';
      context.fillStyle = '#dce4e7';
      context.fillText(text, 320, 60, 610);
    });
    const label = new three.Mesh(new three.PlaneGeometry(1.44, 0.24), ink);
    label.position.set(0, y, z);
    parent.add(label);
  }

  const base = new three.Group();
  const middle = new three.Group();
  const lid = new three.Group();
  base.name = 'Granian';
  middle.name = 'Container';
  lid.name = 'Orionis';
  group.add(base, middle, lid);
  base.position.y = -0.6;

  // The narrower spacers leave a shadow gap between the three machined strata.
  plate(base, 2.94, 0.36, 0.13, 0.026, 0, ceramic);
  plate(base, 2.95, 0.045, 0.13, 0.012, -0.14, graphite);
  plate(base, 2.55, 0.09, 0.13, 0.015, 0.2, graphite);
  engravedName(base, 'GRANIAN', 1.472, 0.084);

  plate(middle, 2.88, 0.35, 0.14, 0.036, 0, graphite);
  plate(middle, 2.89, 0.044, 0.14, 0.011, -0.13, titanium);
  plate(middle, 2.48, 0.1, 0.12, 0.02, 0.2, ceramic);
  engravedName(middle, 'CONTAINER', 1.442, 0.02);

  // Contact fingers and paired silicon dies become visible in the exploded view.
  const innerCircuit = print(384, 384, (ink) => {
    ink.translate(192, 192);
    ink.strokeStyle = '#ae986a';
    ink.fillStyle = '#c1a86e';
    ink.lineWidth = 2;
    for (let side = 0; side < 4; side++) {
      for (let i = -6; i <= 6; i++) {
        const x = i * 13;
        ink.fillRect(x - 2.5, -171, 5, 18);
        ink.beginPath();
        ink.moveTo(x, -153);
        ink.lineTo(x, -126 + Math.abs(i) * 2);
        ink.lineTo(x * 0.75, -106 + Math.abs(i) * 3);
        ink.lineTo(x * 0.75, -73);
        ink.stroke();
      }
      ink.rotate(Math.PI / 2);
    }
    for (const x of [-67, 4]) {
      ink.fillStyle = '#0c1923';
      ink.fillRect(x, -61, 62, 122);
      ink.strokeStyle = '#879399';
      ink.strokeRect(x, -61, 62, 122);
      ink.fillStyle = '#52717c';
      for (let cell = 0; cell < 12; cell++) {
        ink.fillRect(x + 5 + (cell % 3) * 18, -55 + Math.floor(cell / 3) * 28, 14, 23);
      }
    }
  });
  topPrint(base, 2.25, 0.247, innerCircuit);
  topPrint(middle, 2.18, 0.252, innerCircuit);

  plate(lid, 2.79, 0.36, 0.15, 0.05, 0, graphite);
  plate(lid, 2.81, 0.092, 0.15, 0.027, 0.183, titanium);
  const edge = new three.MeshBasicMaterial({ color: appearance.cyan, toneMapped: false });
  plate(lid, 2.75, 0.028, 0.14, 0.006, 0.236, edge);
  plate(lid, 2.73, 0.084, 0.13, 0.022, 0.284, titanium);

  // The grain varies the reflection of the metal. Short, irregular strokes fade into
  // a uniform satin finish at a distance as the texture's mip levels take over.
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = grainCanvas.height = 512;
  const brush = grainCanvas.getContext('2d')!;
  brush.fillStyle = '#bcbcbc';
  brush.fillRect(0, 0, 512, 512);
  let seed = 571;
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 2400; i++) {
    brush.fillStyle = sample() < 0.5 ? 'rgba(36,36,36,0.19)' : 'rgba(255,255,255,0.28)';
    brush.fillRect(sample() * 622 - 110, sample() * 512, 16 + sample() * 102, 0.6 + sample());
  }
  const grain = new three.CanvasTexture(grainCanvas);
  grain.anisotropy = 4;
  const brushedMetal = new three.MeshPhysicalMaterial({
    color: '#3d474f',
    metalness: 0.76,
    roughness: 0.52,
    roughnessMap: grain,
    bumpMap: grain,
    bumpScale: 0.0012,
    anisotropy: 0.44,
  });
  // Inset the cap slightly into its titanium carrier to leave a fine perimeter reveal.
  const capWidth = 2.65;
  const cap = plate(lid, capWidth, 0.036, 0.11, 0.009, 0.312, brushedMetal);
  const { position, uv } = cap.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / capWidth, 0.5 - position.getZ(i) / capWidth);
  }

  const lettering = print(768, 768, (ink) => {
    // A screened index dot and a pair of fine registration marks key the lid.
    ink.fillStyle = '#a4b2b8';
    ink.beginPath();
    ink.arc(63, 65, 8, 0, 2 * Math.PI);
    ink.fill();
    ink.strokeStyle = '#738088';
    ink.lineWidth = 3;
    ink.beginPath();
    ink.moveTo(675, 55);
    ink.lineTo(710, 55);
    ink.lineTo(710, 91);
    ink.moveTo(91, 710);
    ink.lineTo(55, 710);
    ink.lineTo(55, 675);
    ink.stroke();
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.fillStyle = '#e9eff1';
    ink.font = `700 104px ${fontFamily || 'sans-serif'}`;
    ink.letterSpacing = '9px';
    ink.fillText('ORIONIS', 388, 593, 650);
  });
  topPrint(lid, 2.6, 0.332, lettering);

  // Eight satin-gold facets share a single outline and sit flush with the lid.
  const silhouette = [
    [0, -0.76],
    [0.13, -0.16],
    [0.68, 0],
    [0.13, 0.16],
    [0, 0.76],
    [-0.13, 0.16],
    [-0.68, 0],
    [-0.13, -0.16],
  ];
  const facets: number[] = [];
  const colors: number[] = [];
  const lightGold = new three.Color('#ffca57');
  const deepGold = new three.Color('#b5822a');
  for (let side = 0; side < silhouette.length; side++) {
    const [x1, z1] = silhouette[side];
    const [x2, z2] = silhouette[(side + 1) % silhouette.length];
    facets.push(0, 0.016, 0, x2, 0, z2, x1, 0, z1);
    const gold = side % 2 ? deepGold : lightGold;
    for (let corner = 0; corner < 3; corner++) colors.push(gold.r, gold.g, gold.b);
  }
  const inlay = new three.BufferGeometry();
  inlay.setAttribute('position', new three.Float32BufferAttribute(facets, 3));
  inlay.setAttribute('color', new three.Float32BufferAttribute(colors, 3));
  inlay.computeVertexNormals();
  // Sweep a narrow reflection across the inlay using its own material and UVs.
  // Clamping the texture at either end leaves the metal visible between transfers.
  const inlayUV = new Float32Array((facets.length / 3) * 2);
  for (let i = 0; i < facets.length / 3; i++) {
    inlayUV[2 * i] = 0.5 + facets[3 * i] / 1.36;
    inlayUV[2 * i + 1] = 0.5;
  }
  inlay.setAttribute('uv', new three.BufferAttribute(inlayUV, 2));
  const reflectionCanvas = document.createElement('canvas');
  reflectionCanvas.width = 128;
  reflectionCanvas.height = 1;
  const strip = reflectionCanvas.getContext('2d')!;
  const gradient = strip.createLinearGradient(0, 0, 128, 0);
  gradient.addColorStop(0, '#292929');
  gradient.addColorStop(0.38, '#292929');
  gradient.addColorStop(0.5, '#ffffff');
  gradient.addColorStop(0.62, '#292929');
  gradient.addColorStop(1, '#292929');
  strip.fillStyle = gradient;
  strip.fillRect(0, 0, 128, 1);
  const reflection = new three.CanvasTexture(reflectionCanvas);
  reflection.repeat.x = 0.62;
  const gold = new three.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.48,
    roughness: 0.34,
    emissive: '#e6a82e',
    emissiveMap: reflection,
    emissiveIntensity: 0.09,
  });
  const star = new three.Mesh(inlay, gold);
  star.position.set(0, 0.334, -0.26);
  lid.add(star);

  // One folded gull-wing lead profile is stamped around all four sides of the package.
  const leadProfile = new three.Shape();
  leadProfile.moveTo(0, -0.01);
  leadProfile.lineTo(0.08, -0.01);
  leadProfile.lineTo(0.145, -0.175);
  leadProfile.lineTo(0.23, -0.175);
  leadProfile.lineTo(0.23, -0.21);
  leadProfile.lineTo(0.12, -0.21);
  leadProfile.lineTo(0.055, -0.047);
  leadProfile.lineTo(0, -0.047);
  leadProfile.closePath();
  const leadGeometry = new three.ExtrudeGeometry(leadProfile, {
    depth: 0.064,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 1,
    steps: 1,
  });
  leadGeometry.translate(0, 0, -0.032);
  const perSide = 16;
  const leads = new three.InstancedMesh(leadGeometry, nickel, 4 * perSide);
  const dummy = new three.Object3D();
  for (let side = 0; side < 4; side++) {
    const angle = (side * Math.PI) / 2;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    dummy.rotation.y = angle;
    for (let pin = 0; pin < perSide; pin++) {
      const offset = (pin - (perSide - 1) / 2) * 0.146;
      dummy.position.set(cosine * 1.44 + sine * offset, 0, -sine * 1.44 + cosine * offset);
      dummy.updateMatrix();
      leads.setMatrixAt(side * perSide + pin, dummy.matrix);
    }
  }
  leads.receiveShadow = true;
  base.add(leads);

  const standby = new three.Color('#25535b');
  const requestLight = new three.Color(appearance.cyan);
  const responseLight = new three.Color(appearance.gold);
  const { lerp, smootherstep } = three.MathUtils;
  function update(elapsed: number, phase: number, expanded: number, reducedMotion: boolean) {
    const progress = (elapsed / phaseDuration) % 1;
    let middleLift = 0;
    let lidLift = 0;
    if (!reducedMotion && phase === 0) {
      middleLift = 0.62 * (1 - smootherstep(progress, 0.02, 0.42));
      lidLift = 0.7 * (1 - smootherstep(progress, 0.18, 0.75));
    } else if (!reducedMotion && phase === 4) {
      // Release the lid first. The last pose is exactly the next bootstrap's first pose.
      lidLift = 0.7 * smootherstep(progress, 0.22, 0.78);
      middleLift = 0.62 * smootherstep(progress, 0.42, 0.95);
    }
    middle.position.y = -0.18 + 0.56 * lerp(middleLift, 1, expanded);
    lid.position.y = 0.29 + 1.18 * lerp(lidLift, 1, expanded);

    const traffic = phase === 2 || phase === 3;
    const pass = (progress * 2) % 1;
    // The board carries two packets through the processor per request or response.
    // They cross its center at 22% and 72% of the phase.
    const arrival = 1 - smootherstep(Math.abs(pass - 0.44), 0, 0.34);
    const signal = reducedMotion ? 0.72 : arrival;
    const sweep = reducedMotion ? 0.5 : smootherstep(pass, 0.17, 0.71);
    const direction = phase === 3 ? 1 - sweep : sweep;
    reflection.offset.x = traffic ? 0.5 - 0.62 * lerp(-0.35, 1.35, direction) : 1;
    const seated = reducedMotion ? 1 : 1 - lidLift / 0.7;
    const edgePower = traffic ? 0.23 + 0.77 * signal : 0.06 + 0.4 * seated;
    edge.color.copy(standby).lerp(phase === 3 ? responseLight : requestLight, edgePower);
    gold.emissiveIntensity = traffic ? 0.25 + 1.85 * signal : 0.12 + 0.22 * seated;
  }

  update(0, 0, 0, false);
  return { group, update };
}
