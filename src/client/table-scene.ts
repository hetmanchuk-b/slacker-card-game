import * as THREE from 'three';
import type { Card, GameSnapshot } from './game-stream.ts';
import type { TableAction } from './table-click.ts';
export type TableHit = Readonly<{
  action: TableAction;
  left: number;
  top: number;
  width: number;
  height: number;
}>;

export type TableSeat = Readonly<{
  number: number;
  position: number;
  own: boolean;
  x: number;
  y: number;
  status: string;
  presence: string;
  indicator: string;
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
    camera.position.set(0, -30 * Math.sin(Math.PI / 10), 30 * Math.cos(Math.PI / 10));
    camera.up.set(0, 1, 0);
    camera.lookAt(0, -1, 0);
    const material = <T extends THREE.Material>(value: T): T => {
      materials.add(value);
      return value;
    };
    const geometry = <T extends THREE.BufferGeometry>(value: T): T => {
      geometries.add(value);
      return value;
    };
    function texture(paint: (context: CanvasRenderingContext2D) => void) {
      const image = document.createElement('canvas');
      image.width = 256;
      image.height = 356;
      const context = image.getContext('2d');
      if (!context) throw new Error('Card drawing unavailable');
      paint(context);
      const result = new THREE.CanvasTexture(image);
      result.colorSpace = THREE.SRGBColorSpace;
      textures.add(result);
      return result;
    }
    const wood = texture((c) => {
      c.fillStyle = '#96623d';
      c.fillRect(0, 0, 256, 356);
      for (let i = 0; i < 160; i++) {
        c.strokeStyle = i % 3 ? '#98663f' : '#895734';
        c.beginPath();
        for (let x = 0; x <= 256; x += 4) c.lineTo(x, i * 2.5 + Math.sin(x / 60 + i) * 3);
        c.stroke();
      }
    });
    const rim = new THREE.Mesh(
      geometry(new THREE.CylinderGeometry(9.4, 9.4, 0.35, 96)),
      material(new THREE.MeshBasicMaterial({ color: '#583a29' })),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.z = -0.2;
    scene.add(rim);
    scene.add(
      new THREE.Mesh(
        geometry(new THREE.CircleGeometry(9, 96)),
        material(new THREE.MeshBasicMaterial({ map: wood })),
      ),
    );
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
    const shadow = material(
      new THREE.MeshBasicMaterial({ color: '#20160f', transparent: true, opacity: 0.22 }),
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
      }
      return result;
    }
    function cardAt(x: number, y: number, z: number, rotation = 0, visible?: Card) {
      const shade = new THREE.Mesh(cardGeometry, shadow);
      shade.position.set(x + 0.05, y - 0.07, z - 0.005);
      shade.rotation.z = rotation;
      shade.scale.set(1.06, 1.04, 1);
      cards.add(shade);
      const mesh = new THREE.Mesh(cardGeometry, visible ? face(visible) : back);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotation;
      cards.add(mesh);
      surfaces.push(mesh);
      return mesh;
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
          position,
          own: p.id === seatId,
          x: (point.x + 1) * 50,
          y: (1 - point.y) * 50,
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
      update(view: GameSnapshot, localSeatId: string) {
        snapshot = view;
        seatId = localSeatId;
        const nextKey = JSON.stringify([
          localSeatId,
          view.state?.players.map((p) => [p.id, p.handCount, p.stumpCount]),
          view.state?.table,
          view.state?.own.stumps,
          view.state?.deckCount,
          view.state?.discardCount,
        ]);
        // Presence/procedure publications update HTML labels but do not redraw unchanged cards.
        if (geometryKey === nextKey) return seats();
        geometryKey = nextKey;
        scene.remove(cards);
        surfaces = [];
        targets = new WeakMap();
        cards = new THREE.Group();
        scene.add(cards);
        const state = view.state;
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
              const spacing = i === local ? 1.6 : 1.15;
              const stump = cardAt(
                x * 5.6 + (n - (p.stumpCount - 1) / 2) * Math.cos(angle) * spacing,
                y * 5.6 - (n - (p.stumpCount - 1) / 2) * Math.sin(angle) * spacing,
                0.05,
                -angle,
              );
              if (i === local && state.own.stumps[n]) {
                stump.scale.setScalar(1.3);
                targets.set(stump, { type: 'open-stump', cardId: state.own.stumps[n]! });
              }
            }
          });
          if (state.deckCount) {
            const deck = cardAt(-3.8, 0, 0.06);
            deck.scale.setScalar(1.3);
            targets.set(deck, { type: 'draw-card' });
          }
          if (state.discardCount) cardAt(3.8, 0, 0.06);
          state.table.forEach((c, i) =>
            cardAt((i - (state.table.length - 1) / 2) * 0.32, 0, 0.08 + i * 0.02, 0, c),
          );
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
        const offset = ((count - 1) / 2) * (actor === local ? 1.6 : 1.15);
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
        const point = new THREE.Vector3(
          index < 0 ? 0 : (index - (table.length - 1) / 2) * 0.32,
          0,
          index < 0 ? 0.08 : 0.08 + index * 0.02,
        ).project(camera);
        return {
          from: hand.to,
          to: { x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2 },
          width: hand.width / 1.3,
          height: hand.height / 1.3,
          seat: hand.seat,
        };
      },
      pickupPath(actorId: string, tableSize: number) {
        const hand = this.dealingPath(actorId, 'hand');
        if (!hand || tableSize < 1) return null;
        // Source is the bottom of the explicitly observed pre-pickup stack,
        // not the (possibly empty/new-round) final table.
        const point = new THREE.Vector3(-((tableSize - 1) / 2) * 0.32, 0, 0.08).project(camera);
        return {
          from: { x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2 },
          to: hand.to,
          width: hand.width / 1.3,
          height: hand.height / 1.3,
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
          index === null ? 0 : (index - (stumpCount - 1) / 2) * (actor === local ? 1.6 : 1.15);
        const point = new THREE.Vector3(
          -Math.sin(angle) * 5.6 + offset * Math.cos(angle),
          -Math.cos(angle) * 5.6 - offset * Math.sin(angle),
          0.05,
        ).project(camera);
        const scale = actor === local ? 1.3 : 1;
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
        return {
          from: project(0, 0, 0.08),
          to: project(3.8, 0, 0.06),
          width: project(0.5, 0, 0.08).x - project(-0.5, 0, 0.08).x,
          height: project(0, -0.7, 0.08).y - project(0, 0.7, 0.08).y,
          seat: null,
        };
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
        const halfHeight = Math.max(12, (12 * height) / width);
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
