import type * as THREE from 'three';
import type { BoardAppearance } from './reactor-scene';
import { phaseDuration } from './lifecycle';

type Point = readonly [x: number, z: number];

const boardWidth = 10.3;
const boardDepth = 6.6;
const boardTop = -0.88;
const packageWidth = 2.13;
const packageDepth = 1.16;
const packageHeight = 0.21;
const packageTop = boardTop + packageHeight + 0.034;

const modules = [
  { name: 'HTTP', x: -3.65, z: -2.05 },
  { name: 'Realtime', x: -3.65, z: 0 },
  { name: 'MCP', x: -3.65, z: 2.05 },
  { name: 'ORM', x: 3.65, z: -2.05 },
  { name: 'Cache', x: 3.65, z: 0 },
  { name: 'Queues', x: 3.65, z: 2.05 },
] as const;

/** A single PCB carries the processor, six soldered packages and their signal traces. */
export function createReactorNetwork(
  three: typeof THREE,
  { fontFamily, cyan, gold }: BoardAppearance,
): {
  group: THREE.Group;
  update: (elapsed: number, phase: number, expanded: number, reducedMotion: boolean) => void;
} {
  const group = new three.Group();
  group.name = 'Orionis system board';

  function texture(canvas: HTMLCanvasElement) {
    const map = new three.CanvasTexture(canvas);
    map.colorSpace = three.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }

  function outline(width: number, depth: number, corner: number) {
    const x = width / 2;
    const z = depth / 2;
    const shape = new three.Shape();
    shape.moveTo(-x + corner, -z);
    shape.lineTo(x - corner, -z);
    shape.lineTo(x, -z + corner);
    shape.lineTo(x, z - corner);
    shape.lineTo(x - corner, z);
    shape.lineTo(-x + corner, z);
    shape.lineTo(-x, z - corner);
    shape.lineTo(-x, -z + corner);
    shape.closePath();
    return shape;
  }

  function extrude(shape: THREE.Shape, width: number, depth: number, height: number) {
    const geometry = new three.ExtrudeGeometry(shape, {
      depth: height,
      steps: 1,
      bevelEnabled: true,
      bevelSize: 0.022,
      bevelThickness: 0.015,
      bevelSegments: 1,
      curveSegments: 8,
    });
    const vertices = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < vertices.count; i++) {
      uv.setXY(i, vertices.getX(i) / width + 0.5, vertices.getY(i) / depth + 0.5);
    }
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }

  function trace(x: number, z: number, lane: number): Point[] {
    const side = Math.sign(x);
    const row = Math.sign(z);
    const targetZ = z + lane * 0.135;
    const offset = row === 0 ? 0.22 : row * 0.77;
    const startZ = targetZ - offset;
    const elbow = 1.73 - lane * row * 0.046;
    return [
      [side * 1.49, startZ],
      [side * elbow, startZ],
      [side * (elbow + Math.abs(offset)), targetZ],
      [x - side * (packageWidth / 2 - 0.02), targetZ],
    ];
  }

  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1536;
  boardCanvas.height = Math.round((1536 * boardDepth) / boardWidth);
  const ink = boardCanvas.getContext('2d')!;
  ink.scale(boardCanvas.width / boardWidth, boardCanvas.height / boardDepth);
  ink.translate(boardWidth / 2, boardDepth / 2);
  const mask = ink.createLinearGradient(-5, -3, 4, 3);
  mask.addColorStop(0, '#182a31');
  mask.addColorStop(0.55, '#101f29');
  mask.addColorStop(1, '#15252d');
  ink.fillStyle = mask;
  ink.fillRect(-boardWidth / 2, -boardDepth / 2, boardWidth, boardDepth);
  ink.lineJoin = 'round';

  function printedLine(points: Point[], color: string, width: number) {
    ink.beginPath();
    ink.moveTo(...points[0]);
    for (const point of points.slice(1)) ink.lineTo(...point);
    ink.lineWidth = width;
    ink.strokeStyle = color;
    ink.stroke();
  }

  function via(x: number, z: number, radius: number) {
    ink.beginPath();
    ink.arc(x, z, radius, 0, Math.PI * 2);
    ink.fillStyle = '#0a151b';
    ink.fill();
    ink.lineWidth = 0.024;
    ink.strokeStyle = '#6f8178';
    ink.stroke();
  }

  const shape = outline(boardWidth, boardDepth, 0.22);
  const passivePositions: Point[] = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = side * 4.73;
      const z = end * 2.91;
      const hole = new three.Path();
      hole.absarc(x, -z, 0.085, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      via(x, z, 0.158);

      // The solder lands extend just beyond each ceramic capacitor.
      for (let part = 0; part < 2; part++) {
        const padX = side * (1.78 + part * 0.38);
        const padZ = end * 2.76;
        passivePositions.push([padX, padZ]);
        ink.fillStyle = '#72786a';
        ink.fillRect(padX - 0.174, padZ - 0.084, 0.348, 0.168);

        const tapX = side * (4.1 + part * 0.16);
        const tapZ = end * (1.0 + part * 0.13);
        const viaX = side * (3.66 - part * 0.14);
        printedLine(
          [
            [tapX, end * 0.5],
            [tapX, tapZ - end * 0.15],
            [tapX - side * 0.15, tapZ],
            [viaX, tapZ],
          ],
          '#33494d',
          0.027,
        );
        via(viaX, tapZ, 0.04);
      }

      // A secondary fan-out ends in plated vias on each side of the processor.
      for (let lane = 0; lane < 4; lane++) {
        const padX = side * (0.37 + lane * 0.18);
        const viaX = padX + side * 0.42;
        const viaZ = end * (2.49 + lane * 0.1);
        printedLine(
          [
            [padX, end * 1.49],
            [padX, viaZ - end * 0.42],
            [viaX, viaZ],
          ],
          '#405b5c',
          0.027,
        );
        via(viaX, viaZ, 0.046);
      }
    }
  }

  for (const { x, z } of modules) {
    for (let lane = -2; lane <= 2; lane++) {
      printedLine(
        trace(x, z, lane),
        lane === 0 ? '#4a9297' : '#375459',
        lane === 0 ? 0.048 : 0.032,
      );
    }
  }

  const edge = new three.MeshStandardMaterial({
    color: '#17232e',
    metalness: 0.46,
    roughness: 0.56,
  });
  const boardThickness = 0.18;
  const board = new three.Mesh(extrude(shape, boardWidth, boardDepth, boardThickness), [
    new three.MeshStandardMaterial({ map: texture(boardCanvas), metalness: 0.19, roughness: 0.76 }),
    edge,
  ]);
  board.position.y = boardTop - boardThickness - 0.015;
  board.castShadow = board.receiveShadow = true;
  group.add(board);

  const packageGeometry = extrude(
    outline(packageWidth, packageDepth, 0.095),
    packageWidth,
    packageDepth,
    packageHeight,
  );
  const packageEdge = new three.MeshStandardMaterial({
    color: '#283540',
    metalness: 0.48,
    roughness: 0.48,
  });
  const solder = new three.MeshStandardMaterial({
    color: '#71817e',
    metalness: 0.72,
    roughness: 0.4,
  });
  const pins = new three.InstancedMesh(
    new three.BoxGeometry(0.28, 0.044, 0.06),
    solder,
    modules.length * 2 * 7,
  );
  const transform = new three.Matrix4();
  let pin = 0;

  const capacitors = new three.InstancedMesh(
    new three.BoxGeometry(0.2, 0.093, 0.14),
    new three.MeshStandardMaterial({ color: '#a18d67', roughness: 0.74, metalness: 0.12 }),
    passivePositions.length,
  );
  const terminals = new three.InstancedMesh(
    new three.BoxGeometry(0.06, 0.087, 0.15),
    solder,
    passivePositions.length * 2,
  );
  for (const [index, [x, z]] of passivePositions.entries()) {
    capacitors.setMatrixAt(index, transform.makeTranslation(x, boardTop + 0.05, z));
    terminals.setMatrixAt(index * 2, transform.makeTranslation(x - 0.13, boardTop + 0.044, z));
    terminals.setMatrixAt(index * 2 + 1, transform.makeTranslation(x + 0.13, boardTop + 0.044, z));
  }
  group.add(capacitors, terminals);

  const indicators = new three.InstancedMesh(
    new three.BoxGeometry(0.23, 0.012, 0.045),
    new three.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    modules.length,
  );
  for (const [index, { x, z, name }] of modules.entries()) {
    const face = document.createElement('canvas');
    face.width = 512;
    face.height = 256;
    const stamp = face.getContext('2d')!;
    const graphite = stamp.createLinearGradient(0, 0, 100, 256);
    graphite.addColorStop(0, '#293942');
    graphite.addColorStop(1, '#1b252f');
    stamp.fillStyle = graphite;
    stamp.fillRect(0, 0, 512, 256);
    stamp.fillStyle = '#eef7f7';
    stamp.textAlign = 'center';
    stamp.textBaseline = 'middle';
    stamp.font = `700 103px ${fontFamily || 'sans-serif'}`;
    stamp.fillText(name, 256, 139, 438);
    // Pin one is conventionally marked on the package itself.
    stamp.beginPath();
    stamp.arc(39, 35, 7, 0, Math.PI * 2);
    stamp.fillStyle = '#84969c';
    stamp.fill();

    const chip = new three.Mesh(packageGeometry, [
      new three.MeshBasicMaterial({ map: texture(face), toneMapped: false }),
      packageEdge,
    ]);
    chip.name = name;
    chip.position.set(x, packageTop - packageHeight - 0.015, z);
    chip.castShadow = true;
    group.add(chip);
    for (const side of [-1, 1]) {
      for (let lead = -3; lead <= 3; lead++) {
        transform.makeTranslation(
          x + (side * packageWidth) / 2,
          boardTop + 0.023,
          z + lead * 0.135,
        );
        pins.setMatrixAt(pin++, transform);
      }
    }
    transform.makeTranslation(x + 0.71, packageTop + 0.008, z - 0.4);
    indicators.setMatrixAt(index, transform);
  }
  group.add(pins, indicators);

  // The trace ribbons and six package outlines share geometry and one additive draw call.
  const positions: number[] = [];
  const coordinates: number[] = [];
  const nodeIds: number[] = [];
  const channels: number[] = [];
  const indices: number[] = [];

  function signalVertex(
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    node: number,
    channel: number,
  ) {
    positions.push(x, y, z);
    coordinates.push(u, v);
    nodeIds.push(node);
    channels.push(channel);
  }

  function quad(first: number) {
    indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
  }

  for (const [node, { x, z }] of modules.entries()) {
    for (const lane of [-1, 0, 1]) {
      const points = trace(x, z, lane * 2).map(([px, pz]) => new three.Vector2(px, pz));
      const normals: THREE.Vector2[] = [];
      const distances = [0];
      for (let i = 1; i < points.length; i++) {
        const delta = points[i].clone().sub(points[i - 1]);
        distances.push(distances[i - 1] + delta.length());
        normals.push(new three.Vector2(-delta.y, delta.x).normalize());
      }
      const length = distances[distances.length - 1];
      for (const [i, point] of points.entries()) {
        // A miter at each elbow keeps both the hot filament and its halo on the copper.
        const previous = normals[Math.max(0, i - 1)];
        const next = normals[Math.min(i, normals.length - 1)];
        const miter = previous.clone().add(next).normalize();
        miter.multiplyScalar(0.155 / miter.dot(next));
        const first = nodeIds.length;
        for (const edge of [-1, 1]) {
          signalVertex(
            point.x + edge * miter.x,
            boardTop + 0.018,
            point.y + edge * miter.y,
            distances[i] / length,
            edge,
            node,
            lane,
          );
        }
        if (i < points.length - 1) quad(first);
      }
    }
    const first = nodeIds.length;
    for (const sideZ of [-1, 1]) {
      for (const sideX of [-1, 1]) {
        const sx = sideX * (packageWidth / 2 + 0.17);
        const sz = sideZ * (packageDepth / 2 + 0.17);
        signalVertex(x + sx, packageTop + 0.012, z + sz, sx, sz, node, 2);
      }
    }
    quad(first);
  }

  const packets = modules.map(() => new three.Vector4());
  const tint = new three.Color();
  const pulseMaterial = new three.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: three.DoubleSide,
    forceSinglePass: true,
    toneMapped: false,
    blending: three.AdditiveBlending,
    uniforms: {
      packets: { value: packets },
      tint: { value: tint },
      packageHalfSize: { value: new three.Vector2(packageWidth / 2, packageDepth / 2) },
    },
    vertexShader: `
      attribute float nodeId;
      attribute float channel;
      uniform vec4 packets[6];
      varying vec4 packet;
      varying vec2 coord;
      varying float track;
      void main() {
        packet = packets[int(nodeId)];
        coord = uv;
        track = channel;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform vec2 packageHalfSize;
      varying vec4 packet;
      varying vec2 coord;
      varying float track;
      void main() {
        float alpha;
        float white;
        if (track > 1.5) {
          // Distance to the chamfered rim; the package lettering stays untouched.
          vec2 edge = abs(coord) - packageHalfSize;
          float rim = abs(max(max(edge.x, edge.y), (edge.x + edge.y + 0.095) * 0.7071));
          float outline = 1.0 - smoothstep(0.014, 0.052, rim);
          float halo = exp(-17.0 * rim) * (1.0 - smoothstep(0.11, 0.17, rim));
          alpha = packet.w * (0.85 * outline + 0.43 * halo);
          white = outline * 0.41;
        } else {
          // coord.x is physical arc length, so packets keep their speed through elbows.
          float along = packet.y > 0.0 ? coord.x : 1.0 - coord.x;
          float lag = abs(track) * 0.14 + max(track, 0.0) * 0.06;
          float behind = packet.x - lag - along;
          float head = exp(-96.0 * behind * behind);
          float tail = smoothstep(-0.04, 0.08, behind) * exp(-4.4 * max(behind, 0.0));
          float echo = exp(-245.0 * (behind - 0.26) * (behind - 0.26));
          float transverse = abs(coord.y);
          float filament = exp(-9.0 * transverse * transverse);
          float halo = (1.0 - smoothstep(0.30, 1.0, transverse));
          float energy = packet.z * (1.24 * head + 0.80 * tail + 0.29 * echo);
          alpha = energy * (0.88 * filament + 0.38 * halo);
          white = filament * (0.12 + 0.72 * head);
        }
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(mix(tint, vec3(1.0), white), min(alpha, 1.0));
        #include <colorspace_fragment>
      }`,
  });
  const copperSignals = new three.BufferGeometry();
  copperSignals.setAttribute('position', new three.Float32BufferAttribute(positions, 3));
  copperSignals.setAttribute('uv', new three.Float32BufferAttribute(coordinates, 2));
  copperSignals.setAttribute('nodeId', new three.Float32BufferAttribute(nodeIds, 1));
  copperSignals.setAttribute('channel', new three.Float32BufferAttribute(channels, 1));
  copperSignals.setIndex(indices);
  const signalLight = new three.Mesh(copperSignals, pulseMaterial);
  signalLight.name = 'Signal traces and package edge lights';
  group.add(signalLight);

  const lamp = new three.Color();
  function update(elapsed: number, phase: number, _expanded: number, reducedMotion: boolean) {
    const progress = reducedMotion ? 0.24 : (elapsed / phaseDuration) % 1;
    const beat = (progress * 2) % 1;
    const response = phase === 3;
    const transaction = phase === 2 || response;
    const shutdown = phase === 4;
    const smoothstep = three.MathUtils.smoothstep;
    tint.set(response || shutdown ? gold : cyan);
    let strength = 1;
    if (phase === 0) strength = 0.63 + 0.3 * smoothstep(progress, 0, 0.7);
    if (phase === 1) strength = 0.78 + 0.22 * smoothstep(progress, 0, 0.85);
    if (shutdown) strength = 0.79 * (1 - smoothstep(progress, 0.04, 0.94));
    signalLight.visible = strength > 0.004;

    for (const [index, { x }] of modules.entries()) {
      const row = index % 3;
      const service = x > 0;
      const forward = !transaction || (response ? !service : service);
      // Two transactions per phase. All three incoming channels reach the CPU
      // around 22% and 72%, then their outgoing partners carry the signal onward.
      const launch = transaction
        ? (forward ? 0.43 : 0) + row * 0.025
        : row * 0.14 + (service ? 0.1 : 0) - 0.16;
      const head = (beat - launch) / (transaction ? 0.4 : 0.53);
      const sincePort = head - (forward ? 1.0 : 0.0);
      const attack = smoothstep(sincePort, -0.28, 0.06);
      const afterglow = Math.exp(-2.65 * Math.max(sincePort - 0.06, 0));
      const edgeLight = strength * attack * afterglow;
      packets[index].set(head, forward ? 1 : -1, strength, edgeLight);
      lamp.set('#39545c').lerp(tint, Math.min(1, 0.14 * strength + edgeLight));
      indicators.setColorAt(index, lamp);
    }
    if (indicators.instanceColor) indicators.instanceColor.needsUpdate = true;
  }

  update(0, 0, 0, true);
  return { group, update };
}
