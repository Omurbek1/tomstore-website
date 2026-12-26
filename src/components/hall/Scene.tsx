"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from "react";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  CanvasTexture,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { HallModel, HallZoneKey } from "./zones";

export type SceneItem = { id: string; title: string; price: string; photo: string | null };
export type SceneZone = { key: HallZoneKey; model: HallModel; title: string; items: SceneItem[] };
export type SceneControls = { rotate: () => void; zoom: (factor: number) => void };

type Props = {
  zones: SceneZone[];
  active: number;
  selectedId: string | null;
  dark: boolean;
  controls: Ref<SceneControls>;
  onSelect: (id: string | null) => void;
  onZone: (index: number) => void;
  onReady: () => void;
  onFail: () => void;
};

const CELL_W = 1.62;
const CELL_H = 1.72;
const FOCUS_Z = 3;
const FOCUS_SCALE = 1.5;
const FOCUS_DISTANCE = 4.8;
const FOV = 40;
const MIN_ZOOM = 0.7;
const MAX_ZOOM = 2.2;
const MAX_PITCH = 0.7;
const TAP = 8;

const LIGHT = { wall: "#dddbec", floor: "#c4c2da", shelf: "#ffffff" };
const DARK = { wall: "#160d3a", floor: "#080418", shelf: "#4a35b8" };
const NAVY = "#0f006e";
const ORANGE = "#ef8121";

// Один материал на все корпуса: цвета лежат в вершинах модели.
const bodyMaterial = new MeshLambertMaterial({ vertexColors: true });
const tagGeometry = new PlaneGeometry(1.36, 0.34);

type Layout = { cols: number; rows: number; width: number; height: number; step: number };

/** Телефон — узкий и высокий стеллаж, компьютер — широкий. */
const layoutFor = (aspect: number): Layout => {
  const cols = aspect < 0.95 ? 3 : aspect < 1.5 ? 4 : 6;
  const rows = 12 / cols;
  return { cols, rows, width: cols * CELL_W, height: rows * CELL_H, step: cols * CELL_W + 2.4 };
};

const cellAt = (index: number, count: number, { cols, rows }: Layout): [number, number] => {
  const used = Math.min(rows, Math.ceil(count / cols));
  const row = Math.floor(index / cols);
  const inRow = Math.min(cols, count - row * cols);
  const x = ((index % cols) - (inRow - 1) / 2) * CELL_W;
  // Неполный стеллаж стоит по центру высоты.
  return [x, (used - 1 - row) * CELL_H + ((rows - used) * CELL_H) / 2];
};

const roundRect = (ctx: CanvasRenderingContext2D, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.fill();
};
const siteFont = () => getComputedStyle(document.body).fontFamily || "sans-serif";

const makeTexture = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

const fit = (ctx: CanvasRenderingContext2D, text: string, max: number) => {
  if (ctx.measureText(text).width <= max) return text;
  let cut = text;
  while (cut && ctx.measureText(`${cut}…`).width > max) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
};

/** Фото без белых полей: на маленьком экране модели товар иначе не разглядеть. */
const contentBox = (img: HTMLImageElement): [number, number, number, number] => {
  const full: [number, number, number, number] = [0, 0, img.width, img.height];
  const w = 64;
  const h = Math.max(1, Math.round((w * img.height) / img.width));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return full;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  let [left, top, right, bottom] = [w, h, -1, -1];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (Math.min(data[i], data[i + 1], data[i + 2]) > 243) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < 0) return full;
  // Запас в пиксель: у миниатюры края размыты.
  left = Math.max(0, left - 1);
  top = Math.max(0, top - 1);
  right = Math.min(w, right + 2);
  bottom = Math.min(h, bottom + 2);
  const k = img.width / w;
  return [left * k, (top * img.height) / h, (right - left) * k, ((bottom - top) * img.height) / h];
};

/** Ценник на полке. */
const drawTag = ({ price, title }: SceneItem) =>
  makeTexture(512, 128, (ctx) => {
    const font = siteFont();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 512, 128, 20);
    ctx.fillStyle = "#17142b";
    ctx.textAlign = "center";
    ctx.font = `800 56px ${font}`;
    ctx.fillText(fit(ctx, price, 480), 256, 62);
    ctx.font = `600 29px ${font}`;
    ctx.fillStyle = "#5d6072";
    ctx.fillText(fit(ctx, title, 480), 256, 106);
  });

const drawSign = (title: string) =>
  makeTexture(1024, 176, (ctx) => {
    ctx.fillStyle = NAVY;
    roundRect(ctx, 1024, 176, 40);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 92px ${siteFont()}`;
    ctx.fillText(fit(ctx, title, 960), 512, 94);
  });

/** Текстура живёт, пока на экране; данные сменились — прежняя освобождается. */
const useOwnTexture = (make: () => CanvasTexture, deps: unknown[]) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const texture = useMemo(make, deps);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
};

/** Фото товара. Через /_next/image: тот же домен (иначе WebGL не примет) и малый размер. */
function usePhoto(photo: string | null, aspect: number, size: 320 | 640) {
  const invalidate = useThree((s) => s.invalidate);
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    const w = size;
    const h = Math.round(w / aspect);
    let live = true;
    let made: CanvasTexture | null = null;
    const show = (draw: (ctx: CanvasRenderingContext2D) => void) => {
      made = makeTexture(w, h, draw);
      setTexture(made);
      invalidate();
    };
    if (!photo) {
      show((ctx) => {
        ctx.fillStyle = NAVY;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = ORANGE;
        ctx.fillRect(w * 0.34, h * 0.64, w * 0.32, h * 0.03);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = `800 ${w * 0.15}px ${siteFont()}`;
        ctx.fillText("TomStore", w / 2, h * 0.54);
      });
    } else {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!live) return;
        show((ctx) => {
          const [sx, sy, sw, sh] = contentBox(img);
          const k = Math.min((w * 0.94) / sw, (h * 0.94) / sh);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, sx, sy, sw, sh, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
        });
      };
      img.src = `/_next/image?url=${encodeURIComponent(photo)}&w=${size}&q=75`;
    }
    return () => {
      live = false;
      made?.dispose();
    };
  }, [photo, aspect, size, invalidate]);

  return texture;
}

const useModel = (name: HallModel) => {
  const gltf = useLoader(GLTFLoader, `/assets/models/${name}.glb`);
  return useMemo(() => {
    const body = gltf.scene.getObjectByName("body");
    const photo = gltf.scene.getObjectByName("photo");
    if (!(body instanceof Mesh) || !(photo instanceof Mesh)) throw new Error(`model ${name}`);
    // Плоскость фото может быть наклонена — длину сторон берём по вершинам.
    const p = photo.geometry.getAttribute("position");
    const v = (i: number) => new Vector3().fromBufferAttribute(p, i);
    const aspect = v(0).distanceTo(v(1)) / v(0).distanceTo(v(2));
    return { body: body.geometry, photo: photo.geometry, aspect };
  }, [gltf, name]);
};
type Model = ReturnType<typeof useModel>;

function Photo({ model, photo, size }: { model: Model; photo: string | null; size: 320 | 640 }) {
  const texture = usePhoto(photo, model.aspect, size);
  return (
    <mesh geometry={model.photo}>
      <meshBasicMaterial key={texture?.uuid ?? "empty"} map={texture} color={texture ? "#ffffff" : "#dcdbe8"} toneMapped={false} />
    </mesh>
  );
}

function Item({ item, model, position, onSelect }: { item: SceneItem; model: Model; position: [number, number]; onSelect: (e: ThreeEvent<MouseEvent>) => void }) {
  const tag = useOwnTexture(() => drawTag(item), [item.price, item.title]);
  return (
    <group position={[position[0], position[1], 0]} onClick={onSelect}>
      <Photo model={model} photo={item.photo} size={320} />
      <mesh geometry={tagGeometry} position={[0, -0.21, 0.6]}>
        <meshBasicMaterial map={tag} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

function Zone({ zone, x, layout, selectedId, near, colors, onSelect }: {
  zone: SceneZone;
  x: number;
  layout: Layout;
  selectedId: string | null;
  near: boolean;
  colors: typeof LIGHT;
  onSelect: (id: string) => void;
}) {
  const model = useModel(zone.model);
  const invalidate = useThree((s) => s.invalidate);
  const bodies = useRef<InstancedMesh>(null);
  const sign = useOwnTexture(() => drawSign(zone.title), [zone.title]);
  const count = zone.items.length;
  // Фото отдела грузим, когда до него дошли, и больше не выбрасываем.
  const [seen, setSeen] = useState(near);
  if (near && !seen) setSeen(true);

  useLayoutEffect(() => {
    const mesh = bodies.current;
    if (!mesh) return;
    const m = new Matrix4();
    zone.items.forEach((item, i) => {
      const [cx, cy] = cellAt(i, count, layout);
      if (item.id === selectedId) m.makeScale(0, 0, 0);
      else m.makeTranslation(cx, cy, 0);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [zone.items, count, layout, selectedId, model, invalidate]);

  // Сдвиг пальца — это смена отдела, а не выбор товара.
  const pick = (index: number | undefined) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const i = index ?? e.instanceId;
    if (e.delta <= TAP && i !== undefined && zone.items[i]) onSelect(zone.items[i].id);
  };

  const shelves = Math.min(layout.rows, Math.ceil(count / layout.cols));
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: shelves }, (_, r) => (
        <mesh key={r} position={[0, cellAt(r * layout.cols, count, layout)[1] - 0.02, 0.05]}>
          <boxGeometry args={[layout.width + 0.1, 0.05, 1.05]} />
          <meshLambertMaterial color={colors.shelf} />
        </mesh>
      ))}
      <mesh position={[0, layout.height + 0.1, -0.35]}>
        <planeGeometry args={[3.5, 0.6]} />
        <meshBasicMaterial map={sign} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, layout.height - 0.28, -0.35]}>
        <planeGeometry args={[1.2, 0.05]} />
        <meshBasicMaterial color={ORANGE} toneMapped={false} />
      </mesh>
      <instancedMesh key={count} ref={bodies} args={[model.body, bodyMaterial, count]} onClick={pick(undefined)} />
      {seen &&
        zone.items.map((item, i) =>
          item.id === selectedId ? null : (
            <Item key={item.id} item={item} model={model} position={cellAt(i, count, layout)} onSelect={pick(i)} />
          ),
        )}
    </group>
  );
}

type View = { yaw: number; pitch: number; zoom: number };

/** Товар крупно: своя модель перед стеллажом, крутится пальцем или мышью. */
function Focus({ zone, item, x, y, view, still }: { zone: SceneZone; item: SceneItem; x: number; y: number; view: { current: View }; still: boolean }) {
  const model = useModel(zone.model);
  const group = useRef<Group>(null);
  useFrame(({ invalidate }, rawDelta) => {
    const g = group.current;
    if (!g) return;
    const delta = Math.min(rawDelta, 0.05);
    const { yaw, pitch } = view.current;
    g.rotation.y = still ? yaw : MathUtils.damp(g.rotation.y, yaw, 12, delta);
    g.rotation.x = still ? pitch : MathUtils.damp(g.rotation.x, pitch, 12, delta);
    if (Math.abs(g.rotation.y - yaw) + Math.abs(g.rotation.x - pitch) > 0.001) invalidate();
  });
  return (
    <group ref={group} position={[x, y, FOCUS_Z]} scale={FOCUS_SCALE}>
      <group position={[0, -0.5, 0]}>
        <mesh geometry={model.body} material={bodyMaterial} />
        <Photo model={model} photo={item.photo} size={640} />
      </group>
    </group>
  );
}

function Rig({ x, layout, focused, view, still }: { x: number; layout: Layout; focused: boolean; view: { current: View }; still: boolean }) {
  const { camera, size, invalidate } = useThree();
  const look = useRef<Vector3 | null>(null);
  const goal = useMemo(() => ({ position: new Vector3(), look: new Vector3() }), []);

  useEffect(() => invalidate(), [x, layout, focused, size, invalidate]);

  useFrame((_, rawDelta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.95;
    const mid = layout.height / 2;
    const tan = Math.tan(MathUtils.degToRad(FOV / 2));
    if (focused) {
      // Панель товара снизу на телефоне и справа на компьютере — сдвигаем кадр.
      const distance = (FOCUS_DISTANCE * (portrait ? 1.3 : 1)) / view.current.zoom;
      const dx = portrait ? 0 : distance * tan * aspect * 0.3;
      const dy = portrait ? -distance * tan * 0.5 : 0;
      goal.position.set(x + dx, mid + dy + 0.15, FOCUS_Z + distance);
      goal.look.set(x + dx, mid + dy, FOCUS_Z);
    } else {
      const top = layout.height + 0.55;
      const bottom = -0.5;
      const h = (top - bottom) / 2;
      const distance = Math.max(h / tan, (layout.width / 2 + 0.15) / (tan * aspect)) + 0.6;
      const cy = (top + bottom) / 2;
      goal.position.set(x, cy + 0.25, distance);
      goal.look.set(x, cy, 0);
    }
    if (!look.current || still) {
      look.current = goal.look.clone();
      camera.position.copy(goal.position);
    } else {
      // После простоя кадр один и «длинный» — не даём камере прыгнуть.
      const k = 1 - Math.exp(-5 * Math.min(rawDelta, 0.05));
      camera.position.lerp(goal.position, k);
      look.current.lerp(goal.look, k);
      if (camera.position.distanceTo(goal.position) + look.current.distanceTo(goal.look) > 0.004) invalidate();
    }
    camera.lookAt(look.current);
  });
  return null;
}

function World(props: Props & { view: { current: View }; still: boolean }) {
  const { zones, active, selectedId, dark, view, still, onSelect, onReady } = props;
  const aspect = useThree((s) => s.size.width / s.size.height);
  const layout = useMemo(() => layoutFor(aspect), [aspect]);
  const colors = dark ? DARK : LIGHT;
  const zone = zones[active];
  const item = zone.items.find((i) => i.id === selectedId);
  const width = zones.length * layout.step + 30;
  const middle = ((zones.length - 1) * layout.step) / 2;
  useEffect(() => onReady(), [onReady]);

  return (
    <>
      <color attach="background" args={[colors.wall]} />
      <hemisphereLight args={["#ffffff", colors.floor, dark ? 2 : 2.6]} />
      <directionalLight position={[4, 9, 10]} intensity={dark ? 1.2 : 1.6} />
      <mesh position={[middle, layout.height / 2, -0.55]}>
        <planeGeometry args={[width, layout.height + 24]} />
        <meshBasicMaterial color={colors.wall} toneMapped={false} />
      </mesh>
      <mesh position={[middle, -0.75, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, 14]} />
        <meshBasicMaterial color={colors.floor} toneMapped={false} />
      </mesh>
      {zones.map((z, i) => (
        <Zone
          key={z.key}
          zone={z}
          x={i * layout.step}
          layout={layout}
          selectedId={i === active ? selectedId : null}
          near={i === active}
          colors={colors}
          onSelect={onSelect}
        />
      ))}
      {item && (
        <>
          <mesh position={[active * layout.step, layout.height / 2, FOCUS_Z - 1.6]} onClick={(e) => e.delta <= TAP && onSelect(null)}>
            <planeGeometry args={[60, 60]} />
            <meshBasicMaterial color={colors.wall} transparent opacity={0.88} toneMapped={false} />
          </mesh>
          <Focus key={item.id} zone={zone} item={item} x={active * layout.step} y={layout.height / 2} view={view} still={still} />
        </>
      )}
      <Rig x={active * layout.step} layout={layout} focused={!!item} view={view} still={still} />
    </>
  );
}

const START: View = { yaw: -0.35, pitch: 0.12, zoom: 1 };

export default function Scene(props: Props) {
  const { zones, active, selectedId, controls, onSelect, onZone, onFail } = props;
  const box = useRef<HTMLDivElement>(null);
  const redraw = useRef<(() => void) | null>(null);
  const view = useRef<View>({ ...START });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ x: number; y: number } | null>(null);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const focused = selectedId !== null;

  const zoomBy = useCallback((factor: number) => {
    view.current.zoom = MathUtils.clamp(view.current.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    redraw.current?.();
  }, []);

  useImperativeHandle(
    controls,
    () => ({
      zoom: zoomBy,
      rotate: () => {
        view.current.yaw += Math.PI / 4;
        redraw.current?.();
      },
    }),
    [zoomBy],
  );

  const select = useCallback(
    (id: string | null) => {
      view.current = { ...START };
      onSelect(id);
    },
    [onSelect],
  );

  // Колесо приближает только выбранный товар; в зале оно листает страницу.
  useEffect(() => {
    const el = box.current;
    if (!el || !focused) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.0015));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [focused, zoomBy]);

  const onPointerDown = (e: ReactPointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const map = pointers.current;
    const before = map.get(e.pointerId);
    if (!before || !focused) return;
    const now = { x: e.clientX, y: e.clientY };
    if (map.size === 1) {
      view.current.yaw += (now.x - before.x) * 0.01;
      view.current.pitch = MathUtils.clamp(view.current.pitch + (now.y - before.y) * 0.008, -MAX_PITCH, MAX_PITCH);
      redraw.current?.();
    } else {
      const other = [...map].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        const was = Math.hypot(before.x - other.x, before.y - other.y);
        const is = Math.hypot(now.x - other.x, now.y - other.y);
        if (was > 0) zoomBy(is / was);
      }
    }
    map.set(e.pointerId, now);
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    const from = start.current;
    if (focused || !from || e.type === "pointercancel") return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) onZone(active + (dx < 0 ? 1 : -1));
    start.current = null;
  };

  return (
    <div
      ref={box}
      style={{ width: "100%", height: "100%", touchAction: focused ? "none" : "pan-y", cursor: focused ? "grab" : "pointer" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 1.75]}
        camera={{ fov: FOV, near: 0.1, far: 80, position: [0, 3, 14] }}
        gl={{ antialias: true, powerPreference: "low-power" }}
        style={{ touchAction: "inherit" }}
        onCreated={({ gl, invalidate }) => {
          redraw.current = () => invalidate();
          gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
        }}
      >
        <Suspense fallback={null}>
          <World {...props} zones={zones} onSelect={select} view={view} still={still} />
        </Suspense>
      </Canvas>
    </div>
  );
}
