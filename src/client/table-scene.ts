import * as THREE from 'three';
import type { Card, GameSnapshot } from './game-stream.ts';
import type { TableAction } from './table-click.ts';
import { cardFaceArt } from './card-face-art.ts';
import { publicCardLayout } from './table-public-layout.ts';
export type TableHit = Readonly<{
  action: TableAction;
  left: number;
  top: number;
  width: number;
  height: number;
}>;

export type HandTarget = Readonly<{
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  clip: string;
  safe: boolean;
}>;
export type TableSeat = Readonly<{
  number: number;
  name?: string;
  position: number;
  own: boolean;
  x: number;
  y: number;
  status: string;
  presence: string;
  indicator: string;
  handCount: number;
}>;

/** Read-only, authorized current-state presentation. No commands or observation history. */
export function createTableScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  const release = () => {
    for (const value of textures) value.dispose();
    for (const value of materials) value.dispose();
    for (const value of geometries) value.dispose();
    textures.clear();
    materials.clear();
    geometries.clear();
    renderer.dispose();
  };
  try {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#29221d');
    const camera = new THREE.OrthographicCamera(-12, 12, 12, -12, 0.1, 100);
    // Fixed 35° from the tabletop normal: stronger depth, never panel/turn driven.
    const tilt = (35 * Math.PI) / 180;
    camera.position.set(0, -30 * Math.sin(tilt), 30 * Math.cos(tilt));
    camera.up.set(0, 1, 0);
    camera.lookAt(0, -0.7, 0);
    // Hand layout unprojects before the first render; it needs the final pose,
    // not the matrix lookAt updated before changing the camera quaternion.
    camera.updateMatrixWorld(true);
    scene.add(new THREE.AmbientLight('#ffffff', 1.1));
    const keyLight = new THREE.DirectionalLight('#ffe3b4', 2.1);
    keyLight.position.set(-8, 6, 15);
    scene.add(keyLight);
    const material = <T extends THREE.Material>(value: T): T => {
      materials.add(value);
      return value;
    };
    const geometry = <T extends THREE.BufferGeometry>(value: T): T => {
      geometries.add(value);
      return value;
    };
    function texture(paint: (context: CanvasRenderingContext2D) => void, size = false) {
      const image = document.createElement('canvas');
      image.width = size ? 512 : 256;
      image.height = size ? 512 : 356;
      const context = image.getContext('2d');
      if (!context) throw new Error('Card drawing unavailable');
      paint(context);
      const result = new THREE.CanvasTexture(image);
      result.colorSpace = THREE.SRGBColorSpace;
      textures.add(result);
      return result;
    }
    // Tune the existing procedural finish, not the separately gated W-A artwork.
    // Fixed surface coordinates only: no state, clock or randomness; paint once.
    const wood = texture((c) => {
      const image = c.createImageData(512, 512);
      for (let y = 0; y < 512; y++)
        for (let x = 0; x < 512; x++) {
          const warp = x + 12 * Math.sin(y / 137) + 7 * Math.sin(y / 53 + x / 191);
          const vein = Math.sin(warp / 4.6 + 2 * Math.sin(warp / 23 + y / 157));
          const fiber = Math.sin(warp * 1.7 + Math.sin(y / 29)) * 0.008;
          // Broad upper-left finish stays on the wood; faces remain neutral.
          const warmth = 0.12 * ((256 - x) / 256 + (256 - y) / 256);
          const tone = 0.98 + warmth + vein * 0.023 + Math.sin(warp / 47) * 0.02 + fiber;
          const i = (y * 512 + x) * 4;
          image.data[i] = 156 * tone;
          image.data[i + 1] = 108 * tone;
          image.data[i + 2] = 70 * tone;
          image.data[i + 3] = 255;
        }
      c.putImageData(image, 0, 0);
    }, true);
    const rim = new THREE.Mesh(
      geometry(new THREE.CylinderGeometry(9.4, 9.4, 0.42, 96)),
      material(new THREE.MeshStandardMaterial({ color: '#4e3526', roughness: 0.84 })),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.z = -0.24;
    scene.add(rim);
    scene.add(
      new THREE.Mesh(
        geometry(new THREE.CircleGeometry(9, 96)),
        material(new THREE.MeshStandardMaterial({ map: wood, roughness: 0.86 })),
      ),
    );
    const lip = new THREE.Mesh(
      geometry(new THREE.TorusGeometry(9.08, 0.17, 12, 96)),
      material(new THREE.MeshStandardMaterial({ color: '#765437', roughness: 0.82 })),
    );
    lip.position.z = -0.04;
    scene.add(lip);
    const cardShape = new THREE.Shape();
    cardShape.moveTo(-0.44, -0.7);
    cardShape.lineTo(0.44, -0.7);
    cardShape.quadraticCurveTo(0.5, -0.7, 0.5, -0.64);
    cardShape.lineTo(0.5, 0.64);
    cardShape.quadraticCurveTo(0.5, 0.7, 0.44, 0.7);
    cardShape.lineTo(-0.44, 0.7);
    cardShape.quadraticCurveTo(-0.5, 0.7, -0.5, 0.64);
    cardShape.lineTo(-0.5, -0.64);
    cardShape.quadraticCurveTo(-0.5, -0.7, -0.44, -0.7);
    const cardGeometry = geometry(new THREE.ShapeGeometry(cardShape));
    const uv = cardGeometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.5, uv.getY(i) / 1.4 + 0.5);
    const back = material(
      new THREE.MeshBasicMaterial({
        map: texture((c) => {
          c.fillStyle = '#fffcf3';
          c.fillRect(0, 0, 256, 356);
          c.fillStyle = '#243b53';
          c.fillRect(10, 10, 236, 336);
          c.strokeStyle = '#a9b9c9';
          c.lineWidth = 2;
          c.strokeRect(20, 20, 216, 316);
          for (let y = 38; y < 330; y += 28)
            for (let x = 34; x < 230; x += 28) {
              c.beginPath();
              c.moveTo(x, y - 8);
              c.lineTo(x + 8, y);
              c.lineTo(x, y + 8);
              c.lineTo(x - 8, y);
              c.closePath();
              c.stroke();
            }
        }),
      }),
    );
    const edgeGeometry = geometry(
      new THREE.ExtrudeGeometry(cardShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.005,
        bevelSegments: 1,
        steps: 1,
      }),
    );
    // Bevel cap must stay strictly behind the face plane (no coplanar z-fighting).
    edgeGeometry.translate(0, 0, -0.06);
    const edge = material(new THREE.MeshStandardMaterial({ color: '#d3c9b5', roughness: 1 }));
    const shadow = material(
      new THREE.MeshBasicMaterial({
        map: texture((c) => {
          c.clearRect(0, 0, 256, 356);
          c.shadowColor = '#1b120b90';
          c.shadowBlur = 26;
          c.fillStyle = '#1b120b28';
          c.beginPath();
          c.roundRect(20, 28, 216, 300, 16);
          c.fill();
        }),
        transparent: true,
        depthWrite: false,
      }),
    );
    const faces = new Map<string, THREE.MeshBasicMaterial>();
    let cards = new THREE.Group();
    scene.add(cards);
    let snapshot: GameSnapshot | null = null;
    let seatId = '';
    let width = 1;
    let height = 1;
    let disposed = false;
    let geometryKey = '';
    let handOffset = 0;
    const handMeshes = new Map<string, THREE.Mesh>();
    let handScroll = false;
    const raycaster = new THREE.Raycaster();
    let surfaces: THREE.Mesh[] = [];
    let targets = new WeakMap<THREE.Object3D, TableAction>();
    function face(card: Card) {
      const key = `${card.face.rank}:${card.face.suit}`;
      let result = faces.get(key);
      if (!result) {
        const { rank, suit } = card.face;
        const name =
          ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' } as Record<number, string>)[rank] ?? String(rank);
        const symbol =
          ({ hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' } as Record<string, string>)[
            suit
          ] ?? '?';
        result = material(
          new THREE.MeshBasicMaterial({
            map: texture((c) => {
              c.fillStyle = '#fffcf3';
              c.fillRect(0, 0, 256, 356);
              c.fillStyle = suit === 'hearts' || suit === 'diamonds' ? '#a12832' : '#191919';
              c.font = 'bold 42px Georgia, serif';
              c.fillText(name, 16, 48);
              c.font = '40px Georgia, serif';
              c.fillText(symbol, 16, 90);
              c.save();
              c.translate(256, 356);
              c.rotate(Math.PI);
              c.font = 'bold 42px Georgia, serif';
              c.fillText(name, 16, 48);
              c.font = '40px Georgia, serif';
              c.fillText(symbol, 16, 90);
              c.restore();
              c.textAlign = 'center';
              c.font = '100px Georgia, serif';
              c.fillText(symbol, 128, 210);
            }),
          }),
        );
        faces.set(key, result);
        const source = cardFaceArt(card);
        if (source) {
          const current = result;
          const map = current.map as THREE.CanvasTexture;
          const image = new Image();
          const cancel = () => {
            image.onload = null;
            image.onerror = null;
            current.removeEventListener('dispose', cancel);
          };
          // Eviction/reset/teardown cancels late decoding before it can redraw
          // an obsolete authorized face or upload a disposed texture.
          current.addEventListener('dispose', cancel);
          image.onerror = cancel; // Keep the readable flat rank/suit fallback.
          image.onload = () => {
            cancel();
            if (disposed || faces.get(key) !== current) return;
            const canvas = map.image as HTMLCanvasElement;
            const context = canvas.getContext('2d');
            if (!context) return;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            map.needsUpdate = true;
            render(); // One on-demand paint; never an idle asset polling loop.
          };
          image.src = source;
        }
      }
      return result;
    }
    function cardAt(x: number, y: number, z: number, rotation = 0, visible?: Card) {
      const mesh = new THREE.Mesh(cardGeometry, visible ? face(visible) : back);
      const shade = new THREE.Mesh(cardGeometry, shadow);
      shade.position.set(0.045, -0.065, -0.045);
      shade.scale.set(1.2, 1.16, 1);
      mesh.add(shade, new THREE.Mesh(edgeGeometry, edge));
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotation;
      cards.add(mesh);
      surfaces.push(mesh);
      return mesh;
    }
    // One public-only placement drives meshes, motion, labels and drop geometry.
    function tableCard(index: number, count: number) {
      const scale = (Math.min(90, Math.max(78, width / 5)) * (camera.right - camera.left)) / width;
      return publicCardLayout(index, count, scale);
    }
    function tableProjection(index: number, count: number) {
      const { x, y, z, scale, rotation } = tableCard(index, count);
      const project = (dx: number, dy: number) => {
        const p = new THREE.Vector3(x + dx, y + dy, z).project(camera);
        return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2 };
      };
      const center = project(0, 0);
      const w = (project(scale / 2, 0).x - center.x) * 2;
      const h = (project(0, -scale * 0.7).y - center.y) * 2;
      const rotate = (dx: number, dy: number) =>
        project(
          dx * Math.cos(rotation) - dy * Math.sin(rotation),
          dx * Math.sin(rotation) + dy * Math.cos(rotation),
        );
      const right = rotate(scale / 2, 0);
      const down = rotate(0, -scale * 0.7);
      const corners = [-1, 1].flatMap((a) =>
        [-1, 1].map((b) => rotate((a * scale) / 2, b * scale * 0.7)),
      );
      // Orthographic projection is affine: preserve tabletop tilt/rotation in
      // the existing DOM travel overlay rather than ending at an upright card.
      const transform = `matrix(${((right.x - center.x) * 2) / w}, ${((right.y - center.y) * 2) / w}, ${((down.x - center.x) * 2) / h}, ${((down.y - center.y) * 2) / h}, 0, 0)`;
      return {
        ...center,
        width: w,
        height: h,
        transform,
        left: Math.min(...corners.map((p) => p.x)),
        right: Math.max(...corners.map((p) => p.x)),
        top: Math.min(...corners.map((p) => p.y)),
      };
    }
    function handBounds(id: string): HandTarget | null {
      const mesh = handMeshes.get(id);
      if (!mesh) return null;
      scene.updateMatrixWorld(true);
      const corners = [
        [-0.5, -0.7],
        [0.5, -0.7],
        [0.5, 0.7],
        [-0.5, 0.7],
      ].map(([x, y]) => {
        const p = new THREE.Vector3(x!, y!, 0).applyMatrix4(mesh.matrixWorld).project(camera);
        return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2 };
      });
      const left = Math.min(...corners.map((p) => p.x)),
        top = Math.min(...corners.map((p) => p.y));
      const w = Math.max(...corners.map((p) => p.x)) - left,
        h = Math.max(...corners.map((p) => p.y)) - top;
      return {
        id,
        left,
        top,
        width: w,
        height: h,
        clip: `polygon(${corners.map((p) => `${((p.x - left) / w) * 100}% ${((p.y - top) / h) * 100}%`).join(',')})`,
        safe: left >= 0 && left + w <= width && top >= 0 && top + h <= height && w >= 44,
      };
    }
    function layoutHand() {
      const hand = snapshot?.state?.own.hand ?? [];
      const cardWidth = Math.min(84, Math.max(72, width / 5));
      const fan = hand.length <= 8 && 84 + Math.max(0, hand.length - 1) * 60 < width - 80;
      handScroll = !fan && hand.length > 0;
      const step = fan ? 60 : cardWidth + 12;
      const total = cardWidth + Math.max(0, hand.length - 1) * step;
      handOffset = Math.max(0, Math.min(handOffset, Math.max(0, total - width + 48)));
      hand.forEach((card, index) => {
        const delta = index - (hand.length - 1) / 2;
        const px = fan ? width / 2 + delta * step : 24 + cardWidth / 2 + index * step - handOffset;
        const py = height - 112 + (fan ? delta * delta * 1.4 : 0);
        // Screen-space hand belongs in front of the whole tabletop, not at
        // tabletop depth where its lower screen edge can sink behind the rim.
        const depth = new THREE.Vector3(0, 0, -15)
          .applyMatrix4(camera.matrixWorld)
          .project(camera).z;
        const p = new THREE.Vector3((px / width) * 2 - 1, 1 - (py / height) * 2, depth).unproject(
          camera,
        );
        const mesh = cardAt(p.x, p.y, p.z, 0, card);
        mesh.quaternion.copy(camera.quaternion);
        mesh.rotateZ(fan ? -delta * 0.065 : 0);
        mesh.scale.setScalar((cardWidth * (camera.right - camera.left)) / width);
        // Match native z-order with actual face depth, including card thickness.
        // Coplanar faces otherwise make raycast tie order differ from the fan.
        if (fan) mesh.translateZ(index * 0.07 * mesh.scale.x);
        handMeshes.set(card.id, mesh);
      });
    }
    function seats(): TableSeat[] {
      const state = snapshot?.state;
      if (!state) return [];
      const local = state.players.findIndex((p) => p.id === seatId);
      if (local < 0) return [];
      return state.players.map((p, index) => {
        const position = (index - local + state.players.length) % state.players.length;
        const angle = (position * Math.PI * 2) / state.players.length;
        const point = new THREE.Vector3(-9 * Math.sin(angle), -9 * Math.cos(angle), 0).project(
          camera,
        );
        const presence = snapshot?.connections.find((c) => c.seatId === p.id);
        const indicator =
          snapshot?.paused || snapshot?.hasProcedure
            ? ''
            : state.phase === 'round' && state.round?.turnSeatId === p.id
              ? 'Turn'
              : state.phase === 'between-rounds' && state.leaderId === p.id
                ? 'Next lead'
                : '';
        return {
          number: index + 1,
          ...(p.name ? { name: p.name } : {}),
          handCount: p.handCount,
          position,
          own: p.id === seatId,
          x: Math.max(12, Math.min(88, (point.x + 1) * 50)),
          y: position === 0 ? 96 : (1 - point.y) * 50,
          status: p.status,
          presence: presence
            ? `${presence.connected ? 'connected' : 'absent'} / ${presence.controller}`
            : '',
          indicator,
        };
      });
    }
    function bounds(mesh: THREE.Object3D): TableHit | null {
      const action = targets.get(mesh);
      if (!action) return null;
      scene.updateMatrixWorld(true);
      const corners = [
        [-0.5, -0.7],
        [0.5, -0.7],
        [-0.5, 0.7],
        [0.5, 0.7],
      ].map(([a, b]) =>
        new THREE.Vector3(a!, b!, 0).applyMatrix4(mesh.matrixWorld).project(camera),
      );
      const left = Math.min(...corners.map((p) => ((p.x + 1) * width) / 2));
      const top = Math.min(...corners.map((p) => ((1 - p.y) * height) / 2));
      return {
        action,
        left,
        top,
        width: Math.max(...corners.map((p) => ((p.x + 1) * width) / 2)) - left,
        height: Math.max(...corners.map((p) => ((1 - p.y) * height) / 2)) - top,
      };
    }
    function render() {
      if (!disposed && !document.hidden) renderer.render(scene, camera);
      return seats();
    }
    return {
      update(view: GameSnapshot | null, localSeatId: string) {
        snapshot = view;
        seatId = localSeatId;
        const nextKey = JSON.stringify([
          localSeatId,
          width,
          height,
          handOffset,
          view?.state?.own.hand,
          view?.state?.players.map((p) => [p.id, p.handCount, p.stumpCount]),
          view?.state?.table,
          view?.state?.own.stumps,
          view?.state?.deckCount,
          view?.state?.discardCount,
        ]);
        // Presence/procedure publications update HTML labels without redrawing
        // unchanged cards. A null view must repaint the neutral scene on return
        // from a hidden tab: its invalidation may have skipped GPU work there.
        if (geometryKey === nextKey) return view ? seats() : render();
        geometryKey = nextKey;
        scene.remove(cards);
        surfaces = [];
        handMeshes.clear();
        targets = new WeakMap();
        cards = new THREE.Group();
        scene.add(cards);
        const state = view?.state;
        const used = new Set<string>();
        for (const c of [...(state?.own.hand ?? []), ...(state?.table ?? [])])
          used.add(`${c.face.rank}:${c.face.suit}`);
        for (const [key, value] of faces)
          if (!used.has(key)) {
            value.map?.dispose();
            if (value.map) textures.delete(value.map);
            value.dispose();
            materials.delete(value);
            faces.delete(key);
          }
        if (state) {
          const local = state.players.findIndex((p) => p.id === seatId);
          if (local < 0) return render();
          state.players.forEach((p, i) => {
            const angle =
              (((i - local + state.players.length) % state.players.length) * Math.PI * 2) /
              state.players.length;
            const x = -Math.sin(angle),
              y = -Math.cos(angle);
            if (i !== local)
              for (let n = 0; n < Math.min(p.handCount, 3); n++)
                cardAt(x * 7.4 + (n - 1) * 0.3, y * 7.4, 0.05 + n * 0.01, -angle);
            for (let n = 0; n < p.stumpCount; n++) {
              const spacing =
                i === local ? Math.max(1.6, (56 * (camera.right - camera.left)) / width) : 1.15;
              const stump = cardAt(
                x * 5.6 + (n - (p.stumpCount - 1) / 2) * Math.cos(angle) * spacing,
                y * 5.6 - (n - (p.stumpCount - 1) / 2) * Math.sin(angle) * spacing,
                0.05,
                -angle,
              );
              if (i === local && state.own.stumps[n]) {
                stump.scale.setScalar(Math.max(1.3, (46 * (camera.right - camera.left)) / width));
                targets.set(stump, { type: 'open-stump', cardId: state.own.stumps[n]! });
              }
            }
          });
          if (state.deckCount) {
            const deck = cardAt(-3.8, 0, 0.06);
            deck.scale.setScalar(Math.max(1.3, (46 * (camera.right - camera.left)) / width));
            targets.set(deck, { type: 'draw-card' });
          }
          if (state.discardCount) cardAt(3.8, 0, 0.06);
          state.table.forEach((c, i) => {
            const { x, y, z, scale, rotation } = tableCard(i, state.table.length);
            cardAt(x, y, z, rotation, c).scale.setScalar(scale);
          });
          layoutHand();
        }
        return render();
      },
      pick(x: number, y: number, minimumSize: number): TableHit | null {
        if (disposed || !snapshot?.state || x < 0 || y < 0 || x > width || y > height) return null;
        scene.updateMatrixWorld(true);
        raycaster.setFromCamera(
          new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2),
          camera,
        );
        // A noninteractive frontmost card occludes targets behind it.
        const mesh = raycaster.intersectObjects(surfaces, false)[0]?.object;
        if (!mesh) return null;
        const hit = bounds(mesh);
        return hit && hit.width >= minimumSize && hit.height >= minimumSize ? hit : null;
      },
      dealingPath(actorId: string, destination: 'hand' | 'stump') {
        const state = snapshot?.state;
        if (!state || disposed) return null;
        const actor = state.players.findIndex((p) => p.id === actorId);
        const local = state.players.findIndex((p) => p.id === seatId);
        if (actor < 0 || local < 0) return null;
        const angle =
          (((actor - local + state.players.length) % state.players.length) * Math.PI * 2) /
          state.players.length;
        const x = -Math.sin(angle),
          y = -Math.cos(angle);
        const project = (a: number, b: number, z: number) => {
          const point = new THREE.Vector3(a, b, z).project(camera);
          return { x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2 };
        };
        const count = state.players[actor]!.stumpCount;
        if (destination === 'stump' && count === 0) return null;
        const offset =
          ((count - 1) / 2) *
          (actor === local ? Math.max(1.6, (56 * (camera.right - camera.left)) / width) : 1.15);
        return {
          from: project(-3.8, 0, 0.06),
          width: project(-3.15, 0, 0.06).x - project(-4.45, 0, 0.06).x,
          height: project(-3.8, -0.91, 0.06).y - project(-3.8, 0.91, 0.06).y,
          to:
            destination === 'hand'
              ? project(x * 7.4, y * 7.4, 0.05)
              : project(
                  x * 5.6 + offset * Math.cos(angle),
                  y * 5.6 - offset * Math.sin(angle),
                  0.05,
                ),
          seat: actor + 1,
        };
      },
      playPath(actorId: string, cardId: string) {
        const hand = this.dealingPath(actorId, 'hand');
        const table = snapshot?.state?.table;
        if (!hand || !table) return null;
        const index = table.findIndex((card) => card.id === cardId);
        // A fresh public played face may already have left in the atomic action.
        const point = tableProjection(index < 0 ? 0 : index, index < 0 ? 1 : table.length);
        return {
          from: hand.to,
          to: { x: point.x, y: point.y },
          toTransform: point.transform,
          width: point.width,
          height: point.height,
          seat: hand.seat,
        };
      },
      pickupPath(actorId: string, tableSize: number) {
        const hand = this.dealingPath(actorId, 'hand');
        if (!hand || tableSize < 1) return null;
        // Source is the bottom of the explicitly observed pre-pickup stack,
        // not the (possibly empty/new-round) final table.
        const point = tableProjection(0, tableSize);
        return {
          from: { x: point.x, y: point.y },
          fromTransform: point.transform,
          to: hand.to,
          width: point.width,
          height: point.height,
          seat: hand.seat,
        };
      },
      openingPath(actorId: string, stumpCount: number, index: number | null) {
        const hand = this.dealingPath(actorId, 'hand');
        const state = snapshot?.state;
        if (!hand || !state || stumpCount < 1) return null;
        const actor = state.players.findIndex((p) => p.id === actorId);
        const local = state.players.findIndex((p) => p.id === seatId);
        const angle =
          (((actor - local + state.players.length) % state.players.length) * Math.PI * 2) /
          state.players.length;
        // Own observations identify the old slot. Other viewers have only a
        // public actor/zone, never an inferred hidden stump identity or side.
        const offset =
          index === null
            ? 0
            : (index - (stumpCount - 1) / 2) *
              (actor === local ? Math.max(1.6, (56 * (camera.right - camera.left)) / width) : 1.15);
        const point = new THREE.Vector3(
          -Math.sin(angle) * 5.6 + offset * Math.cos(angle),
          -Math.cos(angle) * 5.6 - offset * Math.sin(angle),
          0.05,
        ).project(camera);
        const scale =
          actor === local ? Math.max(1.3, (46 * (camera.right - camera.left)) / width) : 1;
        return {
          from: { x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2 },
          to: hand.to,
          width: (hand.width / 1.3) * scale,
          height: (hand.height / 1.3) * scale,
          seat: hand.seat,
        };
      },
      transferPath(fromSeatId: string, toSeatId: string) {
        const from = this.dealingPath(fromSeatId, 'hand');
        const to = this.dealingPath(toSeatId, 'hand');
        if (!from || !to) return null;
        return {
          from: from.to,
          to: to.to,
          width: from.width / 1.3,
          height: from.height / 1.3,
          seat: to.seat,
        };
      },
      discardPath() {
        if (!snapshot?.state || disposed) return null;
        const project = (x: number, y: number, z: number) => {
          const point = new THREE.Vector3(x, y, z).project(camera);
          return { x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2 };
        };
        const card = tableProjection(0, 1);
        return {
          from: { x: card.x, y: card.y },
          fromTransform: card.transform,
          to: project(3.8, 0, 0.06),
          width: card.width,
          height: card.height,
          seat: null,
        };
      },
      handTargets() {
        return [...handMeshes.keys()].flatMap((id) => {
          const b = handBounds(id);
          return b ? [b] : [];
        });
      },
      handTarget: handBounds,
      handScrollable() {
        return handScroll;
      },
      scrollHand(delta: number, index?: number) {
        if (index !== undefined) {
          const card = snapshot?.state?.own.hand[index];
          if (card && handBounds(card.id)?.safe) return;
          handOffset = index * (Math.min(84, Math.max(72, width / 5)) + 12);
        } else handOffset += delta;
        geometryKey = '';
        if (snapshot) this.update(snapshot, seatId);
      },
      handAtPoint(id: string, x: number, y: number) {
        if (!handBounds(id)?.safe) return false;
        scene.updateMatrixWorld(true);
        raycaster.setFromCamera(
          new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2),
          camera,
        );
        return raycaster.intersectObjects(surfaces, false)[0]?.object === handMeshes.get(id);
      },
      handAnchor() {
        return { x: width / 2, y: height - 112 };
      },
      tableLabel() {
        const count = Math.max(1, snapshot?.state?.table.length ?? 0);
        const cards = Array.from({ length: count }, (_, i) => tableProjection(i, count));
        return {
          x: (Math.min(...cards.map((p) => p.left)) + Math.max(...cards.map((p) => p.right))) / 2,
          y: Math.min(...cards.map((p) => p.top)) - 6,
        };
      },
      tableAnchor() {
        const p = tableProjection(0, 1);
        return { x: p.x, y: p.y };
      },
      stumpTargets(): TableHit[] {
        return surfaces.flatMap((s) => {
          const a = targets.get(s);
          const b = a?.type === 'open-stump' ? bounds(s) : null;
          return b ? [b] : [];
        });
      },
      deckTarget(): TableHit | null {
        const mesh = surfaces.find((surface) => targets.get(surface)?.type === 'draw-card');
        return mesh ? bounds(mesh) : null;
      },
      resize(nextWidth: number, nextHeight: number) {
        const nextW = Math.max(1, nextWidth);
        const nextH = Math.max(1, nextHeight);
        if (width === nextW && height === nextH) return seats();
        width = nextW;
        height = nextH;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        geometryKey = '';
        const halfHeight = Math.max(10, (10.5 * height) / width);
        camera.left = (-halfHeight * width) / height;
        camera.right = (halfHeight * width) / height;
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
        return snapshot ? render() : seats();
      },
      render,
      dispose() {
        if (disposed) return;
        disposed = true;
        snapshot = null;
        faces.clear();
        scene.clear();
        // StrictMode may recreate a renderer on the same canvas: release resources
        // without forceContextLoss(), which would break that immediate reuse.
        release();
      },
    };
  } catch {
    release();
    throw new Error('Table drawing unavailable');
  }
}
