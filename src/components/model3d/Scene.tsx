"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { Box3, NeutralToneMapping, PMREMGenerator, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const FOV = 30;

/** Мягкий свет со всех сторон — как в студии, без загрузки картинок. */
function StudioLight() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    invalidate();
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

function Controls({ onTouch }: { onTouch: () => void }) {
  const { camera, gl, invalidate } = useThree();
  const touched = useRef(onTouch);
  useEffect(() => {
    touched.current = onTouch;
  }, [onTouch]);
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 6;
    // Кадр — только когда крутят: телефон не греется.
    const redraw = () => invalidate();
    const start = () => touched.current();
    controls.addEventListener("change", redraw);
    controls.addEventListener("start", start);
    return () => {
      controls.removeEventListener("change", redraw);
      controls.removeEventListener("start", start);
      controls.dispose();
    };
  }, [camera, gl, invalidate]);
  return null;
}

function Model({ src, onReady }: { src: string; onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, src);
  // Любой товар — в одном размере и по центру.
  const { scale, position } = useMemo(() => {
    const box = new Box3().setFromObject(gltf.scene);
    const size = box.getSize(new Vector3()).length() || 1;
    const k = 2 / size;
    const c = box.getCenter(new Vector3()).multiplyScalar(-k);
    return { scale: k, position: [c.x, c.y, c.z] as [number, number, number] };
  }, [gltf]);
  useEffect(onReady, [onReady]);
  return <primitive object={gltf.scene} scale={scale} position={position} />;
}

export default function Scene({ src, onReady, onTouch }: { src: string; onReady: () => void; onTouch: () => void }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [2.4, 1.3, 3.2], fov: FOV, near: 0.05, far: 30 }}
      gl={{ antialias: true, toneMapping: NeutralToneMapping }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <color attach="background" args={["#ffffff"]} />
      <StudioLight />
      <Controls onTouch={onTouch} />
      <Model src={src} onReady={onReady} />
    </Canvas>
  );
}
