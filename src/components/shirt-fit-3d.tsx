"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type ZoneKey = "chest" | "shoulder" | "length";
export type ZoneState = "right" | "tight" | "loose" | "not_compared";

export interface ShirtZoneView {
  key: ZoneKey;
  label: string;
  state: ZoneState;
  badge: string;
  symbol: string;
}

const STATE_COLOR: Record<ZoneState, string> = {
  right: "#2F6B4F",
  tight: "#A3293D",
  loose: "#22306B",
  not_compared: "#9AA2B1",
};

const CAMERA_RADIUS = 5.05;
const CAMERA_Y = 0.14;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * OrbitControls wired directly from Three.js (avoids pulling in @react-three/drei).
 * Supports Front/Back camera target transitions and instant snap under reduced motion.
 */
function CameraRig({
  targetView,
  viewSeq,
  reducedMotion,
}: {
  targetView: "front" | "back";
  viewSeq: number;
  reducedMotion: boolean;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControls | null>(null);
  const animatingRef = useRef(false);
  const desiredAzimuthRef = useRef(0);

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.rotateSpeed = 0.72;
    controls.minPolarAngle = Math.PI * 0.34;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, -0.04, 0);
    controls.update();

    const cancelAnim = () => {
      animatingRef.current = false;
    };
    controls.addEventListener("start", cancelAnim);
    controlsRef.current = controls;

    return () => {
      controls.removeEventListener("start", cancelAnim);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl, reducedMotion]);

  useEffect(() => {
    const targetAzimuth = targetView === "back" ? Math.PI : 0;
    desiredAzimuthRef.current = targetAzimuth;

    if (reducedMotion || viewSeq === 0) {
      camera.position.set(
        Math.sin(targetAzimuth) * CAMERA_RADIUS,
        CAMERA_Y,
        Math.cos(targetAzimuth) * CAMERA_RADIUS,
      );
      camera.lookAt(0, -0.04, 0);
      controlsRef.current?.update();
      animatingRef.current = false;
      return;
    }
    animatingRef.current = true;
  }, [targetView, viewSeq, reducedMotion, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const target = desiredAzimuthRef.current;
      const current = Math.atan2(camera.position.x, camera.position.z);
      // Shortest angular path around the Y axis
      let diff = target - current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const step = Math.min(1, delta * 8.5);
      const next = Math.abs(diff) < 0.01 ? target : current + diff * step;
      camera.position.x = Math.sin(next) * CAMERA_RADIUS;
      camera.position.z = Math.cos(next) * CAMERA_RADIUS;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, CAMERA_Y, step);
      if (Math.abs(diff) < 0.01) animatingRef.current = false;
    }
    controls.update();
  });

  return null;
}

/** Simple procedural shirt built strictly in code — zero external models or assets. */
function ProceduralShirt({
  zones,
  activeDimension,
  onSelectDimension,
}: {
  zones: Record<ZoneKey, ShirtZoneView>;
  activeDimension?: string;
  onSelectDimension?: (dim: string) => void;
}) {
  const chestColor = STATE_COLOR[zones.chest.state];
  const shoulderColor = STATE_COLOR[zones.shoulder.state];
  const lengthColor = STATE_COLOR[zones.length.state];

  const torsoGeo = useMemo(() => {
    const shape = new THREE.Shape();
    // Clean tailored shirt torso silhouette with sloped shoulders & crisp hem
    shape.moveTo(-0.72, -1.04);
    shape.lineTo(0.72, -1.04);
    shape.bezierCurveTo(0.73, -0.56, 0.71, -0.14, 0.75, 0.34);
    shape.lineTo(0.84, 0.78);
    // Smooth sloped right shoulder to collar edge
    shape.lineTo(0.38, 1.0);
    // Clean neck curve
    shape.quadraticCurveTo(0, 0.79, -0.38, 1.0);
    // Left shoulder slope
    shape.lineTo(-0.84, 0.78);
    shape.lineTo(-0.75, 0.34);
    shape.bezierCurveTo(-0.71, -0.14, -0.73, -0.56, -0.72, -1.04);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.05,
      bevelSegments: 5,
      curveSegments: 20,
    });
    geo.translate(0, 0, -0.18);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const chestBandGeo = useMemo(() => {
    // Rounded-rectangle wrap encircling front, sides, and back cleanly at chest height
    const pts: THREE.Vector3[] = [];
    const rx = 0.82;
    const rz = 0.36;
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const cx = Math.cos(a);
      const sz = Math.sin(a);
      pts.push(
        new THREE.Vector3(
          Math.sign(cx) * Math.pow(Math.abs(cx), 0.72) * rx,
          0.32,
          Math.sign(sz) * Math.pow(Math.abs(sz), 0.72) * rz,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 64, 0.036, 10, true);
  }, []);

  const chestBandSecondaryGeo = useMemo(() => {
    // Secondary parallel edge ring for "tight" so shape differs from "right" as well as colour
    const pts: THREE.Vector3[] = [];
    const rx = 0.825;
    const rz = 0.365;
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const cx = Math.cos(a);
      const sz = Math.sin(a);
      pts.push(
        new THREE.Vector3(
          Math.sign(cx) * Math.pow(Math.abs(cx), 0.72) * rx,
          0.22,
          Math.sign(sz) * Math.pow(Math.abs(sz), 0.72) * rz,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 64, 0.022, 8, true);
  }, []);

  const collarGeo = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.35, 0.05, 10, 32, Math.PI * 2);
    geo.rotateX(Math.PI * 0.44);
    geo.scale(1.12, 0.9, 0.68);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
      chestBandGeo.dispose();
      chestBandSecondaryGeo.dispose();
      collarGeo.dispose();
    };
  }, [torsoGeo, chestBandGeo, chestBandSecondaryGeo, collarGeo]);

  const chestDashed = zones.chest.state === "loose" || zones.chest.state === "not_compared";
  const chestTight = zones.chest.state === "tight";
  const shoulderDashed = zones.shoulder.state === "loose" || zones.shoulder.state === "not_compared";
  const lengthDashed = zones.length.state === "loose" || zones.length.state === "not_compared";

  const chestActive = activeDimension === "chest";
  const shoulderActive = activeDimension === "shoulder";
  const lengthActive = activeDimension === "length";

  const canSelect = (key: ZoneKey) => zones[key].state !== "not_compared" && Boolean(onSelectDimension);

  // Dashed segment positions along front/back for loose / not_compared cues
  const shoulderSegments = shoulderDashed ? [-0.62, -0.31, 0, 0.31, 0.62] : [0];
  const lengthSegments = lengthDashed ? [-0.76, -0.38, 0, 0.38, 0.76] : [-0.02];

  return (
    <group position={[0, 0.04, 0]}>
      {/* Main crisp cotton-chalk shirt body */}
      <mesh geometry={torsoGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#F7F8FB" roughness={0.9} metalness={0.0} />
      </mesh>

      {/* Collar rim (signals Front/Back clearly) */}
      <mesh geometry={collarGeo} position={[0, 0.94, 0.02]}>
        <meshStandardMaterial color="#E6E9F0" roughness={0.88} metalness={0.0} />
      </mesh>
      {/* Subtle inside-neck recess */}
      <mesh position={[0, 0.93, 0.01]} rotation={[-Math.PI * 0.44, 0, 0]} scale={[1.1, 0.64, 1]}>
        <circleGeometry args={[0.3, 28]} />
        <meshStandardMaterial color="#D5DAE3" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* Left sleeve — tucked smoothly under the sloped shoulder line */}
      <group position={[-0.96, 0.47, 0]} rotation={[0, 0, -0.78]}>
        <mesh scale={[1, 1, 0.72]}>
          <cylinderGeometry args={[0.25, 0.29, 0.74, 24]} />
          <meshStandardMaterial color="#EEF0F5" roughness={0.9} metalness={0.0} />
        </mesh>
        {/* Sleeve cuff stitch */}
        <mesh position={[0, -0.365, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
          <torusGeometry args={[0.288, 0.012, 8, 24]} />
          <meshStandardMaterial color="#666D7A" roughness={0.9} />
        </mesh>
      </group>

      {/* Right sleeve — tucked smoothly under the sloped shoulder line */}
      <group position={[0.96, 0.47, 0]} rotation={[0, 0, 0.78]}>
        <mesh scale={[1, 1, 0.72]}>
          <cylinderGeometry args={[0.25, 0.29, 0.74, 24]} />
          <meshStandardMaterial color="#EEF0F5" roughness={0.9} metalness={0.0} />
        </mesh>
        <mesh position={[0, -0.365, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
          <torusGeometry args={[0.288, 0.012, 8, 24]} />
          <meshStandardMaterial color="#666D7A" roughness={0.9} />
        </mesh>
      </group>

      {/* Bottom hem stitch */}
      <mesh position={[0, -1.03, 0.312]}>
        <boxGeometry args={[1.44, 0.016, 0.012]} />
        <meshStandardMaterial color="#9AA2B1" roughness={0.9} />
      </mesh>
      <mesh position={[0, -1.03, -0.312]}>
        <boxGeometry args={[1.44, 0.016, 0.012]} />
        <meshStandardMaterial color="#9AA2B1" roughness={0.9} />
      </mesh>

      {/* FRONT DETAIL: placket + 5 matte buttons (makes Front unmistakably distinct from Back) */}
      <group position={[0, -0.09, 0.306]}>
        <mesh>
          <boxGeometry args={[0.11, 1.82, 0.014]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
        </mesh>
        {[-0.68, -0.32, 0.04, 0.4, 0.74].map((y) => (
          <mesh key={y} position={[0, y, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.016, 14]} />
            <meshStandardMaterial color="#22306B" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* BACK DETAIL: clean yoke panel & center seam */}
      <group position={[0, 0, -0.306]}>
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[1.6, 0.018, 0.012]} />
          <meshStandardMaterial color="#8E96A5" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[0.016, 1.38, 0.01]} />
          <meshStandardMaterial color="#C6CBD6" roughness={0.9} />
        </mesh>
      </group>

      {/* ─── CHEST ZONE HIGHLIGHT ─── */}
      <group
        onClick={(e) => {
          if (canSelect("chest")) {
            e.stopPropagation();
            onSelectDimension?.("chest");
          }
        }}
      >
        {chestDashed ? (
          Array.from({ length: 16 }).map((_, idx) => {
            const angle = (idx / 16) * Math.PI * 2;
            const cx = Math.cos(angle);
            const sz = Math.sin(angle);
            const x = Math.sign(cx) * Math.pow(Math.abs(cx), 0.72) * 0.83;
            const z = Math.sign(sz) * Math.pow(Math.abs(sz), 0.72) * 0.37;
            return (
              <mesh key={idx} position={[x, 0.32, z]} rotation={[0, -angle, 0]}>
                <boxGeometry args={[0.045, chestActive ? 0.075 : 0.055, 0.14]} />
                <meshStandardMaterial color={chestColor} emissive={chestColor} emissiveIntensity={0.22} roughness={0.5} />
              </mesh>
            );
          })
        ) : (
          <mesh geometry={chestBandGeo} scale={chestActive ? [1.015, 1, 1.02] : [1, 1, 1]}>
            <meshStandardMaterial color={chestColor} emissive={chestColor} emissiveIntensity={0.28} roughness={0.45} />
          </mesh>
        )}
        {chestTight && (
          <mesh geometry={chestBandSecondaryGeo}>
            <meshStandardMaterial color={chestColor} emissive={chestColor} emissiveIntensity={0.28} roughness={0.45} />
          </mesh>
        )}
      </group>

      {/* ─── SHOULDER ZONE HIGHLIGHT (cleanly above sloped shoulder seam, visible Front & Back) ─── */}
      <group
        onClick={(e) => {
          if (canSelect("shoulder")) {
            e.stopPropagation();
            onSelectDimension?.("shoulder");
          }
        }}
      >
        {shoulderSegments.map((x) => (
          <mesh key={x} position={[x, 1.08, 0]}>
            <boxGeometry
              args={[
                shoulderDashed ? 0.18 : 1.72,
                shoulderActive ? 0.064 : 0.044,
                shoulderActive ? 0.095 : 0.07,
              ]}
            />
            <meshStandardMaterial color={shoulderColor} emissive={shoulderColor} emissiveIntensity={0.22} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[-0.86, 1.08, 0]}>
          <sphereGeometry args={[shoulderActive ? 0.075 : 0.06, 14, 14]} />
          <meshStandardMaterial color={shoulderColor} emissive={shoulderColor} emissiveIntensity={0.22} roughness={0.45} />
        </mesh>
        <mesh position={[0.86, 1.08, 0]}>
          <sphereGeometry args={[shoulderActive ? 0.075 : 0.06, 14, 14]} />
          <meshStandardMaterial color={shoulderColor} emissive={shoulderColor} emissiveIntensity={0.22} roughness={0.45} />
        </mesh>
      </group>

      {/* ─── LENGTH ZONE HIGHLIGHT (visible along front-right & back-right tape line) ─── */}
      <group
        onClick={(e) => {
          if (canSelect("length")) {
            e.stopPropagation();
            onSelectDimension?.("length");
          }
        }}
      >
        {[0.33, -0.33].map((zSide) => (
          <group key={zSide} position={[0.38, 0, zSide]}>
            {lengthSegments.map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <boxGeometry
                  args={[
                    lengthActive ? 0.062 : 0.042,
                    lengthDashed ? 0.2 : 1.98,
                    0.026,
                  ]}
                />
                <meshStandardMaterial color={lengthColor} emissive={lengthColor} emissiveIntensity={0.22} roughness={0.45} />
              </mesh>
            ))}
            {/* Top & bottom measuring-tape end ticks */}
            <mesh position={[0, 0.96, 0]}>
              <boxGeometry args={[0.16, 0.036, 0.032]} />
              <meshStandardMaterial color={lengthColor} emissive={lengthColor} emissiveIntensity={0.22} roughness={0.45} />
            </mesh>
            <mesh position={[0, -1.03, 0]}>
              <boxGeometry args={[0.16, 0.036, 0.032]} />
              <meshStandardMaterial color={lengthColor} emissive={lengthColor} emissiveIntensity={0.22} roughness={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function ShirtFit3D({
  zones,
  targetView,
  viewSeq,
  activeDimension,
  onSelectDimension,
  onContextLost,
  sizeLabel,
}: {
  zones: Record<ZoneKey, ShirtZoneView>;
  targetView: "front" | "back";
  viewSeq: number;
  activeDimension?: string;
  onSelectDimension?: (dim: string) => void;
  onContextLost: () => void;
  sizeLabel: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const mountedRef = useRef(true);
  const cleanupLostRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      // Ignore intentional context disposal when the user switches from 3D -> 2D
      mountedRef.current = false;
      cleanupLostRef.current?.();
      cleanupLostRef.current = null;
    };
  }, []);

  return (
    <div
      className="relative h-64 w-full touch-pan-y overflow-hidden rounded-lg bg-paper sm:h-72"
      role="img"
      aria-label={`3D shirt fit illustration for size ${sizeLabel}. Chest: ${zones.chest.badge}. Shoulder: ${zones.shoulder.badge}. Length: ${zones.length.badge}. Drag to rotate or use Front and Back buttons.`}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, CAMERA_Y, CAMERA_RADIUS], fov: 35, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            if (!mountedRef.current) return;
            e.preventDefault();
            onContextLost();
          };
          canvas.addEventListener("webglcontextlost", handleLost, false);
          cleanupLostRef.current = () => {
            canvas.removeEventListener("webglcontextlost", handleLost, false);
          };
        }}
      >
        <ambientLight intensity={1.15} />
        <hemisphereLight args={["#FFFFFF", "#E1E4EA", 0.72]} />
        <directionalLight position={[3.2, 4.5, 4.6]} intensity={0.85} />
        <directionalLight position={[-2.8, 2.5, -4.2]} intensity={0.68} />
        <ProceduralShirt
          zones={zones}
          activeDimension={activeDimension}
          onSelectDimension={onSelectDimension}
        />
        <CameraRig
          targetView={targetView}
          viewSeq={viewSeq}
          reducedMotion={reducedMotion}
        />
      </Canvas>
      <span className="pointer-events-none absolute bottom-2 left-2.5 text-[10px] font-medium uppercase tracking-[.12em] text-ink-mute">
        Drag to rotate
      </span>
    </div>
  );
}
