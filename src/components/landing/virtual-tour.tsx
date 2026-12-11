"use client";

import * as React from "react";
import Link from "next/link";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Info,
  MousePointer2,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ROOM_CENTERS = [-5, 0, 5];
const ROOM_LABELS = [
  ["Kamar 01", "Kamar 03", "Kamar 05"],
  ["Kamar 02", "Kamar 04", "Kamar 06"],
];

function makeSignTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung pembuatan tekstur tur.");

  context.fillStyle = "#0f4c4a";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#ffffff";
  context.font = "700 52px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label.toUpperCase(), canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function VirtualTour() {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const keysRef = React.useRef(new Set<string>());
  const yawRef = React.useRef(0);
  const pitchRef = React.useRef(0);
  const [started, setStarted] = React.useState(false);
  const [pointerLocked, setPointerLocked] = React.useState(false);
  const [pointerLockUnavailable, setPointerLockUnavailable] = React.useState(false);
  const [activeArea, setActiveArea] = React.useState("Koridor utama");
  const [sceneError, setSceneError] = React.useState(false);

  React.useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
    } catch {
      setSceneError(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#d9e8e4");
    scene.fog = new THREE.Fog("#d9e8e4", 19, 38);

    const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 60);
    camera.position.set(0, 1.62, 6.6);
    camera.rotation.order = "YXZ";

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.className = "block h-full w-full touch-none";
    renderer.domElement.setAttribute("aria-label", "Tur 3D kos. Gunakan WASD atau tombol arah untuk bergerak.");
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#ffffff", "#82928a", 1.35));
    const sunlight = new THREE.DirectionalLight("#fff4df", 1.2);
    sunlight.position.set(-5, 10, 7);
    scene.add(sunlight);

    const colliders: THREE.Box3[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    function addBox(
      width: number,
      height: number,
      depth: number,
      x: number,
      y: number,
      z: number,
      color: string,
      collidable = true
    ) {
      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.82 });
      materials.push(material);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      if (collidable) colliders.push(new THREE.Box3().setFromObject(mesh));
      return mesh;
    }

    function addFloor(width: number, depth: number, x: number, z: number, color: string) {
      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
      materials.push(material);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, z);
      scene.add(floor);
    }

    addFloor(15.2, 15.2, 0, 0, "#d5c9b8");
    addFloor(2.6, 15, 0, 0, "#c8bba9");

    for (const side of [-1, 1]) {
      for (let index = 0; index < ROOM_CENTERS.length; index += 1) {
        const center = ROOM_CENTERS[index];
        addFloor(6.1, 4.85, side * 4.5, center, index % 2 === 0 ? "#e9e1d5" : "#e4ddd1");
      }
    }

    addBox(0.2, 3, 15.4, -7.6, 1.5, 0, "#f5f2eb");
    addBox(0.2, 3, 15.4, 7.6, 1.5, 0, "#f5f2eb");
    addBox(15.4, 3, 0.2, 0, 1.5, -7.6, "#f5f2eb");
    addBox(15.4, 3, 0.2, 0, 1.5, 7.6, "#f5f2eb");

    for (const side of [-1, 1]) {
      const wallX = side * 1.3;
      for (const center of ROOM_CENTERS) {
        const openingHalf = 0.72;
        const segmentStart = center - 2.5;
        const segmentEnd = center + 2.5;
        const beforeLength = center - openingHalf - segmentStart;
        const afterLength = segmentEnd - (center + openingHalf);
        addBox(0.14, 2.8, beforeLength, wallX, 1.4, segmentStart + beforeLength / 2, "#f5f2eb");
        addBox(0.14, 2.8, afterLength, wallX, 1.4, center + openingHalf + afterLength / 2, "#f5f2eb");
        addBox(0.14, 0.38, openingHalf * 2, wallX, 2.61, center, "#f5f2eb", false);

        const signTexture = makeSignTexture(ROOM_LABELS[side > 0 ? 1 : 0][ROOM_CENTERS.indexOf(center)]);
        textures.push(signTexture);
        const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide });
        materials.push(signMaterial);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.3), signMaterial);
        sign.position.set(side * 1.205, 2.12, center);
        sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        scene.add(sign);
      }

      for (const divider of [-2.5, 2.5]) {
        addBox(6.3, 2.8, 0.14, side * 4.45, 1.4, divider, "#f5f2eb");
      }

      for (let index = 0; index < ROOM_CENTERS.length; index += 1) {
        const center = ROOM_CENTERS[index];
        const roomNumber = (index * 2) + (side > 0 ? 2 : 1);
        const bedX = side * 5.85;

        addBox(2.25, 0.28, 1.45, bedX, 0.28, center - 0.65, "#8b654c");
        addBox(2.15, 0.22, 1.36, bedX, 0.53, center - 0.65, "#f8f6f0", false);
        addBox(0.62, 0.12, 0.42, bedX, 0.69, center - 1.02, "#c6ddd6", false);

        const deskX = side * 2.75;
        addBox(1.45, 0.12, 0.72, deskX, 0.82, center + 1.12, "#9a7354");
        addBox(0.12, 0.78, 0.12, deskX - 0.58, 0.39, center + 0.88, "#765741");
        addBox(0.12, 0.78, 0.12, deskX + 0.58, 0.39, center + 0.88, "#765741");
        addBox(0.55, 0.5, 0.52, deskX, 0.27, center + 1.82, "#78958a");

        addBox(0.9, 2.05, 0.62, side * 2.05, 1.03, center - 1.35, "#b18b67");
        addBox(0.18, 0.18, 0.08, side * 2.05, 1.04, center - 1.02, "#e6d5bd", false);

        const windowX = side * 7.47;
        const windowMaterial = new THREE.MeshStandardMaterial({
          color: "#b8dce2",
          emissive: "#79b7c2",
          emissiveIntensity: 0.18,
          roughness: 0.28,
        });
        materials.push(windowMaterial);
        const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.05, 1.65), windowMaterial);
        windowPane.position.set(windowX, 1.8, center + 0.55);
        scene.add(windowPane);

        addBox(0.75, 0.05, 0.75, side * 5.05, 0.055, center + 1.75, roomNumber % 2 === 0 ? "#d8a98b" : "#9bb9a9", false);
      }
    }

    const pressedKeys = keysRef.current;
    let lastArea = "";
    let dragging = false;
    let lastPointer = { x: 0, y: 0 };

    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
        pressedKeys.add(key);
      }
      if (key === "r") {
        camera.position.set(0, 1.62, 6.6);
        yawRef.current = 0;
        pitchRef.current = 0;
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      pressedKeys.delete(event.key.toLowerCase());
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "touch" || document.pointerLockElement !== renderer.domElement) {
        dragging = true;
        lastPointer = { x: event.clientX, y: event.clientY };
        renderer.domElement.setPointerCapture(event.pointerId);
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!dragging || document.pointerLockElement === renderer.domElement) return;
      yawRef.current -= (event.clientX - lastPointer.x) * 0.004;
      pitchRef.current -= (event.clientY - lastPointer.y) * 0.004;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current, -1.1, 1.1);
      lastPointer = { x: event.clientX, y: event.clientY };
    }

    function onPointerUp() {
      dragging = false;
    }

    function onMouseMove(event: MouseEvent) {
      if (document.pointerLockElement !== renderer.domElement) return;
      yawRef.current -= event.movementX * 0.002;
      pitchRef.current -= event.movementY * 0.002;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current, -1.1, 1.1);
    }

    function onPointerLockChange() {
      setPointerLocked(document.pointerLockElement === renderer.domElement);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(mount);

    let previousFrameTime = performance.now();
    renderer.setAnimationLoop((time) => {
      const delta = Math.min(Math.max((time - previousFrameTime) / 1000, 0), 0.05);
      previousFrameTime = time;
      const forwardInput = Number(pressedKeys.has("w") || pressedKeys.has("arrowup")) -
        Number(pressedKeys.has("s") || pressedKeys.has("arrowdown"));
      const strafeInput = Number(pressedKeys.has("d") || pressedKeys.has("arrowright")) -
        Number(pressedKeys.has("a") || pressedKeys.has("arrowleft"));
      const inputLength = Math.hypot(forwardInput, strafeInput) || 1;
      const speed = 3.2 * delta;
      const movementX = (
        -Math.sin(yawRef.current) * forwardInput +
        Math.cos(yawRef.current) * strafeInput
      ) / inputLength * speed;
      const movementZ = (
        -Math.cos(yawRef.current) * forwardInput -
        Math.sin(yawRef.current) * strafeInput
      ) / inputLength * speed;

      const nextX = THREE.MathUtils.clamp(camera.position.x + movementX, -7.25, 7.25);
      const nextZ = THREE.MathUtils.clamp(camera.position.z + movementZ, -7.25, 7.25);
      const radius = 0.24;
      const blockedAt = (x: number, z: number) => colliders.some((box) =>
        x + radius > box.min.x &&
        x - radius < box.max.x &&
        z + radius > box.min.z &&
        z - radius < box.max.z
      );

      if (!blockedAt(nextX, camera.position.z)) camera.position.x = nextX;
      if (!blockedAt(camera.position.x, nextZ)) camera.position.z = nextZ;
      camera.rotation.y = yawRef.current;
      camera.rotation.x = pitchRef.current;

      const x = camera.position.x;
      const z = camera.position.z;
      const area = Math.abs(x) < 1.6
        ? "Koridor utama"
        : ROOM_LABELS[x > 0 ? 1 : 0][ROOM_CENTERS.reduce((closest, center, index) =>
            Math.abs(center - z) < Math.abs(ROOM_CENTERS[closest] - z) ? index : closest,
          0)];
      if (area !== lastArea) {
        lastArea = area;
        setActiveArea(area);
      }

      renderer.render(scene, camera);
    });

    return () => {
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      for (const texture of textures) texture.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  function moveButton(key: string, pressed: boolean) {
    if (pressed) keysRef.current.add(key);
    else keysRef.current.delete(key);
  }

  function startTour() {
    setStarted(true);
    const canvas = mountRef.current?.querySelector("canvas");
    if (!canvas?.requestPointerLock) {
      setPointerLockUnavailable(true);
      return;
    }

    try {
      void Promise.resolve(canvas.requestPointerLock())
        .then(() => setPointerLockUnavailable(false))
        .catch(() => setPointerLockUnavailable(true));
    } catch {
      setPointerLockUnavailable(true);
    }
  }

  function resetTour() {
    keysRef.current.clear();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "r" }));
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-sm font-semibold text-kt-primary hover:underline">
              ← Kembali ke beranda
            </Link>
            <h1 className="mt-3 font-heading text-3xl font-extrabold text-kt-text-primary sm:text-4xl">
              Jelajahi kos dalam 3D
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-kt-text-secondary">
              Berjalan menyusuri koridor dan intip contoh tata ruang kamar dari sudut pandang orang pertama.
            </p>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
            PROTOTIPE • MODEL ILUSTRASI
          </span>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Model ini adalah contoh buatan, belum menggambarkan bangunan KosTrack yang sebenarnya. Denah, ukuran, furnitur, dan kondisi lokasi perlu disesuaikan setelah aset kos tersedia.
          </p>
        </div>

        <div className="relative h-[68vh] min-h-[440px] overflow-hidden rounded-3xl border border-border bg-[#d9e8e4] shadow-soft-lg">
          <div ref={mountRef} className="absolute inset-0" />

          {!sceneError && (
            <>
              <div className="pointer-events-none absolute left-4 top-4 rounded-2xl border border-border/70 bg-kt-surface/90 px-4 py-3 shadow-md backdrop-blur">
                <p className="text-[10px] font-bold uppercase tracking-wider text-kt-text-secondary">Lokasi</p>
                <p className="font-heading text-sm font-extrabold text-kt-text-primary">{activeArea}</p>
              </div>

              {started && (
                <div className="absolute bottom-4 left-4 max-w-xs rounded-2xl border border-border/70 bg-kt-surface/90 px-3 py-2 text-xs text-kt-text-primary shadow-md backdrop-blur">
                  {pointerLocked
                    ? "Mouse terkunci — tekan Esc untuk melepas."
                    : pointerLockUnavailable
                      ? "Mouse-lock tidak tersedia — geser area tur untuk melihat sekeliling."
                      : "Geser area tur untuk melihat sekeliling."}
                  <span className="mt-1 block text-kt-text-secondary">WASD / tombol arah untuk berjalan • R untuk mulai ulang</span>
                </div>
              )}

              <div className="absolute bottom-4 right-4 grid grid-cols-3 gap-1.5 lg:hidden">
                <span />
                <MoveButton label="Maju" icon={<ArrowUp className="h-4 w-4" />} onPress={(value) => moveButton("w", value)} />
                <span />
                <MoveButton label="Kiri" icon={<ArrowLeft className="h-4 w-4" />} onPress={(value) => moveButton("a", value)} />
                <MoveButton label="Mundur" icon={<ArrowDown className="h-4 w-4" />} onPress={(value) => moveButton("s", value)} />
                <MoveButton label="Kanan" icon={<ArrowRight className="h-4 w-4" />} onPress={(value) => moveButton("d", value)} />
              </div>

              {started && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={resetTour}
                  aria-label="Mulai ulang tur"
                  className="absolute right-4 top-4 border-border/70 bg-kt-surface/90 shadow"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              )}

              {!started && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/25 p-4">
                  <div className="max-w-sm rounded-3xl border border-border/70 bg-kt-surface/95 p-6 text-center shadow-xl backdrop-blur">
                    <MousePointer2 className="mx-auto h-8 w-8 text-kt-primary" />
                    <h2 className="mt-3 font-heading text-xl font-extrabold text-kt-text-primary">
                      Siap menjelajah?
                    </h2>
                    <p className="mt-2 text-sm text-kt-text-secondary">
                      Gunakan WASD atau tombol arah untuk berjalan. Gerakkan mouse atau geser layar untuk melihat sekeliling.
                    </p>
                    <Button type="button" onClick={startTour} className="mt-5 w-full">
                      Mulai jelajah
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}

          {sceneError && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
              <div className="max-w-md rounded-3xl bg-kt-surface p-6 shadow-xl">
                <h2 className="font-heading text-lg font-bold text-kt-text-primary">Tur 3D tidak dapat dimuat</h2>
                <p className="mt-2 text-sm text-kt-text-secondary">
                  Browser atau perangkat ini tidak mendukung WebGL. Coba browser modern atau perangkat lain.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-kt-text-secondary">
          <p>Model 3D ringan tanpa aset eksternal; bisa dijelajahi dengan keyboard, mouse, maupun kontrol sentuh.</p>
          <Link href="/login" className="font-semibold text-kt-primary hover:underline">
            Kelola kos dengan KosTrack
          </Link>
        </div>
      </div>
    </main>
  );
}

function MoveButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: (pressed: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        onPress(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={() => onPress(false)}
      onPointerCancel={() => onPress(false)}
      onPointerLeave={() => onPress(false)}
      className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-kt-surface/90 text-kt-primary shadow-md active:bg-kt-primary active:text-white"
    >
      {icon}
    </button>
  );
}
