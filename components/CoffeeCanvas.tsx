"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Recipe } from "@/lib/recipe";

const roastColors = { light: "#ac7950", medium: "#6d3d27", dark: "#301b17" };
const flavorColors = { vanilla: "#ebd1a2", caramel: "#d08b4d", chocolate: "#6b3a2b", hazelnut: "#ad7952", cinnamon: "#b66d48" };

function Curve({ points, color, radius = 0.025, opacity = 1 }: { points: [number, number, number][]; color: string; radius?: number; opacity?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points]);
  return <mesh><tubeGeometry args={[curve, 48, radius, 8, false]} /><meshStandardMaterial color={color} roughness={0.5} transparent={opacity < 1} opacity={opacity} /></mesh>;
}

function Bean({ position = [0, 0, 0], scale = 1, color = "#75472e", rotation = 0 }: { position?: [number, number, number]; scale?: number; color?: string; rotation?: number }) {
  return <group position={position} rotation={[0.15, -0.22, rotation]} scale={scale}>
    <mesh scale={[0.72, 1.02, 0.44]}><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color={color} roughness={0.38} metalness={0.04} /></mesh>
    <Curve points={[[-0.11, -0.88, 0.25], [0.06, -0.46, 0.42], [-0.1, -0.04, 0.47], [0.09, 0.38, 0.42], [-0.04, 0.88, 0.24]]} color="#2c1b15" radius={0.037} />
  </group>;
}

function Rings({ color = "#b77b50" }: { color?: string }) {
  return <group rotation={[0.11, 0, -0.13]}>
    <mesh><torusGeometry args={[2.23, 0.012, 8, 128]} /><meshBasicMaterial color={color} transparent opacity={0.52} /></mesh>
    <mesh><torusGeometry args={[2.58, 0.006, 8, 128]} /><meshBasicMaterial color={color} transparent opacity={0.24} /></mesh>
    <mesh rotation={[0, 0, 1.25]}><torusGeometry args={[2.05, 0.02, 8, 80, Math.PI * 0.44]} /><meshBasicMaterial color={color} transparent opacity={0.75} /></mesh>
  </group>;
}

function Flecks({ color, count = 14 }: { color: string; count?: number }) {
  return <group>{Array.from({ length: count }, (_, i) => {
    const angle = i * 2.39996;
    const radius = 1.32 + (i % 5) * 0.3;
    return <mesh key={i} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, -0.2 - (i % 3) * 0.2]}><sphereGeometry args={[0.026 + (i % 3) * 0.014, 10, 10]} /><meshBasicMaterial color={color} transparent opacity={0.68} /></mesh>;
  })}</group>;
}

function BlendVisual({ recipe }: { recipe: Recipe }) {
  const robusta = Number(recipe.blend.split("/")[1]);
  const darkCount = Math.round(robusta / 10);
  return <group>
    <Rings color="#b58a63" />
    <mesh position={[0, 0, -1.5]}><circleGeometry args={[1.65, 64]} /><meshBasicMaterial color="#d7b894" transparent opacity={0.08} depthWrite={false} /></mesh>
    <Bean position={[-0.67, 0.21, 0.38]} scale={1.08} color="#ac7c50" rotation={-0.38} />
    <Bean position={[0.73, -0.14, 0.56]} scale={1.07} color={darkCount ? "#55311f" : "#ba8b5e"} rotation={0.39} />
    {Array.from({ length: 10 }, (_, i) => {
      const angle = i * Math.PI * 2 / 10 + 0.17;
      return <Bean key={i} position={[Math.cos(angle) * 1.92, Math.sin(angle) * 1.74, -0.78]} scale={0.18} color={i < darkCount ? "#55311f" : "#ac7c50"} rotation={angle} />;
    })}
    <Flecks color="#c59668" count={8} />
  </group>;
}

function RoastVisual({ recipe }: { recipe: Recipe }) {
  const color = roastColors[recipe.roast];
  return <group>
    <Rings color={recipe.roast === "dark" ? "#a65d41" : "#d08a56"} />
    <mesh position={[0, -1.68, -0.3]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.37, 0.1, 12, 64]} /><meshStandardMaterial color="#37261e" metalness={0.58} roughness={0.36} /></mesh>
    <mesh position={[0, -1.79, -0.3]}><cylinderGeometry args={[1.53, 1.4, 0.18, 64]} /><meshStandardMaterial color="#352820" metalness={0.55} roughness={0.38} /></mesh>
    <Bean position={[0, 0.14, 0.47]} scale={1.25} color={color} rotation={0.25} />
    <Bean position={[-1.18, -0.91, 0.14]} scale={0.39} color={color} rotation={-0.82} />
    <Bean position={[1.23, -0.87, 0.13]} scale={0.38} color={color} rotation={0.78} />
    <Flecks color="#db824e" count={19} />
  </group>;
}

function Cup({ recipe, style = false }: { recipe: Recipe; style?: boolean }) {
  const profile = useMemo(() => [[0, -1.38], [0.72, -1.38], [0.87, -1.24], [1.04, 0.16], [1.1, 0.32], [1.0, 0.32], [0.92, 0.12], [0.77, -1.18], [0, -1.18]].map(([x, y]) => new THREE.Vector2(x, y)), []);
  const glassProfile = useMemo(() => [[0, -1.42], [0.67, -1.42], [0.75, -1.32], [0.98, 0.31], [1.03, 0.37], [0.96, 0.37], [0.9, 0.24], [0.69, -1.28], [0, -1.34]].map(([x, y]) => new THREE.Vector2(x, y)), []);
  const iced = recipe.temperature === "iced";
  const espresso = /Espresso|Doppio|Ristretto|Lungo/.test(recipe.style) && recipe.base === "black";
  const cortado = style && recipe.style === "Cortado";
  const cupScale = espresso && style ? 0.8 : cortado ? 0.9 : 1;
  const color = recipe.base === "black" ? "#452518" : recipe.flavors.includes("chocolate") || /Mocha/.test(recipe.style) ? "#76503b" : recipe.flavors.includes("caramel") ? "#ba8050" : recipe.base === "cream" ? "#c19670" : "#b47d50";
  if (iced) return <group scale={cupScale} position={[0, cortado ? -0.138 : 0, 0]}>
    <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.88, 0.69, 1.5, 48]} /><meshStandardMaterial color={color} transparent opacity={0.88} roughness={0.27} /></mesh>
    <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.88, 64]} /><meshStandardMaterial color={color} roughness={0.38} /></mesh>
    <mesh><latheGeometry args={[glassProfile, 64]} /><meshPhysicalMaterial color="#e8f7f5" transparent opacity={0.28} metalness={0} roughness={0.08} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.995, 0.045, 12, 64]} /><meshPhysicalMaterial color="#edf9f6" transparent opacity={0.86} metalness={0.02} roughness={0.1} /></mesh>
    <Curve points={[[0.21, -0.92, 0.22], [0.32, 0.28, 0.22], [0.67, 1.38, 0.22]]} color="#a96d51" radius={0.055} />
    {style && [[-0.35, -0.2, 0.7], [0.35, -0.59, 0.71], [-0.08, -0.95, 0.75]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[0.25, 0.2, i * 0.5]}><boxGeometry args={[0.3, 0.3, 0.18]} /><meshStandardMaterial color="#e4f3ee" transparent opacity={0.65} roughness={0.14} /></mesh>)}
    {(style && /Cappuccino|Panna|Vienna|Einspänner/.test(recipe.style)) && <mesh position={[0, 0.34, 0]} scale={[0.84, 0.18, 0.84]}><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#f6e6cc" roughness={0.91} /></mesh>}
  </group>;
  return <group scale={cupScale} position={[0, cortado ? -0.138 : 0, 0]}>
    {iced && <mesh position={[0, -0.52, 0]}><cylinderGeometry args={[0.89, 0.72, 1.6, 48]} /><meshStandardMaterial color={color} transparent opacity={0.82} roughness={0.3} /></mesh>}
    <mesh><latheGeometry args={[profile, 64]} /><meshStandardMaterial color={iced ? "#ede7de" : "#f2e5d1"} transparent={iced} opacity={iced ? 0.46 : 1} depthWrite={!iced} side={THREE.DoubleSide} roughness={iced ? 0.17 : 0.4} /></mesh>
    <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.99, 64]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
    <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.05, 0.065, 12, 64]} /><meshStandardMaterial color="#fff2e1" roughness={0.4} /></mesh>
    <mesh position={[1.27, -0.41, 0]}><torusGeometry args={[0.44, 0.13, 14, 48]} /><meshStandardMaterial color="#eddfcc" transparent={iced} opacity={iced ? 0.62 : 1} roughness={0.4} /></mesh>
    {(style && /Latte|Flat White|Cortado|Macchiato|Breve|Mocha/.test(recipe.style) && recipe.base !== "black") && <>
      <mesh position={[-0.05, 0.29, 0.05]} rotation={[-Math.PI / 2, 0, -0.35]} scale={[0.66, 0.34, 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#f7e8d0" roughness={0.7} /></mesh>
      <mesh position={[-0.13, 0.298, 0.12]} rotation={[-Math.PI / 2, 0, -0.35]} scale={[0.37, 0.19, 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color={color} /></mesh>
    </>}
    {(style && /Cappuccino|Panna|Vienna|Einspänner/.test(recipe.style)) && <mesh position={[0, 0.34, 0]} scale={[0.9, 0.2, 0.9]}><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#f6e6cc" roughness={0.91} /></mesh>}
    {iced && style && [[-0.35, -0.2, 0.69], [0.35, -0.59, 0.7], [-0.08, -0.95, 0.74]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[0.25, 0.2, i * 0.5]}><boxGeometry args={[0.3, 0.3, 0.18]} /><meshStandardMaterial color="#e4f3ee" transparent opacity={0.65} roughness={0.14} /></mesh>)}
  </group>;
}

function Saucer() {
  return <group position={[0, -1.58, 0]}>
    <mesh><cylinderGeometry args={[1.42, 1.3, 0.09, 64]} /><meshStandardMaterial color="#e6d0b2" roughness={0.55} /></mesh>
    <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[1.6, 1.5, 0.04, 64]} /><meshStandardMaterial color="#d3b798" roughness={0.6} /></mesh>
  </group>;
}

function BaseVisual({ recipe }: { recipe: Recipe }) {
  return <group>
    <Rings color={recipe.base === "black" ? "#976647" : "#bd9a73"} />
    <group position={[-0.22, -0.08, 0]} scale={1.15}><Saucer /><Cup recipe={recipe} /></group>
    {recipe.base !== "black" ? <>
      <Curve points={[[1.39, 1.86, 0.2], [1.15, 1.34, 0.25], [0.58, 0.78, 0.27], [0.23, 0.25, 0.3]]} color={recipe.base === "cream" ? "#f7e7c9" : "#fff5e6"} radius={recipe.base === "cream" ? 0.105 : 0.06} />
      <mesh position={[1.55, 1.87, 0]} rotation={[0, 0, -0.55]}><cylinderGeometry args={[0.42, 0.32, 0.68, 40]} /><meshStandardMaterial color="#e5d4bd" metalness={0.28} roughness={0.35} /></mesh>
      <Flecks color="#ead1af" count={9} />
    </> : <><Bean position={[1.5, 1.25, 0.1]} scale={0.34} rotation={0.7} color="#512d1e" /><Bean position={[-1.52, 1.12, 0]} scale={0.27} rotation={-0.6} color="#75472f" /></>}
  </group>;
}

function FlavorVisual({ recipe }: { recipe: Recipe }) {
  const flavorColor = flavorColors[recipe.flavors[0]] ?? "#a77750";
  return <group>
    <Rings color={flavorColor} />
    <group position={[0, -0.16, 0]} scale={1.09}><Saucer /><Cup recipe={recipe} style /></group>
    {recipe.flavors.includes("caramel") && <Curve points={[[0.42, 1.68, 0.6], [1.17, 1.05, 0.57], [1.37, 0.12, 0.53], [0.76, -0.59, 0.55], [0.26, 0.13, 0.62]]} color="#c77a39" radius={0.09} />}
    {recipe.flavors.includes("cinnamon") && [0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 1.68, Math.sin(i * 2.1) * 1.38 + 0.3, 0.1]} rotation={[0.15, 0, i * 0.8]}><cylinderGeometry args={[0.06, 0.06, 0.65, 12]} /><meshStandardMaterial color="#9d5233" roughness={0.9} /></mesh>)}
    {recipe.flavors.includes("chocolate") && [0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.57) * 1.72, Math.sin(i * 1.57) * 1.5, 0]} rotation={[0.2, i * 0.5, i * 0.45]}><boxGeometry args={[0.42, 0.42, 0.15]} /><meshStandardMaterial color="#62372a" roughness={0.55} /></mesh>)}
    {recipe.flavors.includes("hazelnut") && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.26) * 1.72, Math.sin(i * 1.26) * 1.5, 0]}><sphereGeometry args={[0.16, 20, 16]} /><meshStandardMaterial color="#9d6b41" roughness={0.76} /></mesh>)}
    {recipe.flavors.includes("vanilla") && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.26) * 1.72, Math.sin(i * 1.26) * 1.53, 0]} rotation={[0, 0, i * 1.26]} scale={[0.17, 0.34, 0.09]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#efdfbc" roughness={0.8} /></mesh>)}
    {!recipe.flavors.length && <><Bean position={[1.6, 1.23, 0]} scale={0.28} rotation={0.7} color={roastColors[recipe.roast]} /><Bean position={[-1.66, -0.1, 0]} scale={0.2} rotation={-0.8} color={roastColors[recipe.roast]} /></>}
    <Flecks color={flavorColor} count={11} />
  </group>;
}

function StyleVisual({ recipe }: { recipe: Recipe }) {
  const espresso = recipe.base === "black" && /Espresso|Doppio|Ristretto|Lungo/.test(recipe.style);
  return <group>
    <Rings color="#b38860" />
    <group position={[0, espresso ? -0.38 : -0.15, 0]} scale={espresso ? 1.05 : 1.2}><Saucer /><Cup recipe={recipe} style /></group>
    <mesh position={[1.65, 1.33, 0]} rotation={[0, 0, 0.23]}><torusGeometry args={[0.37, 0.027, 8, 48]} /><meshBasicMaterial color="#c4966b" transparent opacity={0.54} /></mesh>
    <Bean position={[-1.55, 1.26, 0]} scale={0.24} rotation={-0.5} color={roastColors[recipe.roast]} />
    <Flecks color="#b98d64" count={9} />
  </group>;
}

function TemperatureVisual({ recipe, final = false }: { recipe: Recipe; final?: boolean }) {
  const iced = recipe.temperature === "iced";
  return <group>
    <Rings color={iced ? "#8ab1ad" : "#c88c5b"} />
    <group position={[0, -0.13, 0]} scale={final ? 1.27 : 1.19}><Saucer /><Cup recipe={recipe} style /></group>
    {iced ? <>
      {[[1.6, 1.35, 0], [-1.57, 1.05, -0.3], [1.65, -0.78, 0.2], [-1.52, -0.72, 0]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[i * 0.3, 0.3, i * 0.6]}><boxGeometry args={[0.37, 0.37, 0.25]} /><meshStandardMaterial color="#cce8e3" transparent opacity={0.7} metalness={0.04} roughness={0.14} /></mesh>)}
      <Flecks color="#9bc8c4" count={18} />
    </> : <>
      <Curve points={[[-0.48, 0.62, 0], [-0.65, 1.18, 0], [-0.37, 1.75, 0]]} color="#c99d76" radius={0.024} opacity={0.49} />
      <Curve points={[[0, 0.7, 0], [0.16, 1.3, 0], [-0.07, 1.97, 0]]} color="#c99d76" radius={0.022} opacity={0.46} />
      <Curve points={[[0.47, 0.62, 0], [0.3, 1.18, 0], [0.54, 1.75, 0]]} color="#c99d76" radius={0.024} opacity={0.49} />
      <Flecks color="#d4a26f" count={final ? 18 : 10} />
    </>}
    {final && <><Bean position={[-1.66, -0.78, 0.1]} scale={0.23} rotation={0.56} color={roastColors[recipe.roast]} /><Bean position={[1.8, 0.58, 0]} scale={0.2} rotation={-0.8} color={roastColors[recipe.roast]} /></>}
  </group>;
}

function StageVisual({ index, recipe }: { index: number; recipe: Recipe }) {
  switch (index) {
    case 0: return <BlendVisual recipe={recipe} />;
    case 1: return <RoastVisual recipe={recipe} />;
    case 2: return <BaseVisual recipe={recipe} />;
    case 3: return <FlavorVisual recipe={recipe} />;
    case 4: return <StyleVisual recipe={recipe} />;
    case 5: return <TemperatureVisual recipe={recipe} />;
    default: return <TemperatureVisual recipe={recipe} final />;
  }
}

function AnimatedStage({ index, progress, recipe }: { index: number; progress: number; recipe: Recipe }) {
  const group = useRef<THREE.Group>(null);
  const current = useRef(index === 0 ? 1 : 0);
  useFrame((state, delta) => {
    if (!group.current) return;
    const target = Math.max(0, 1 - Math.abs(progress - index));
    current.current = THREE.MathUtils.damp(current.current, target, 5, delta);
    const weight = current.current;
    group.current.visible = weight > 0.003;
    group.current.scale.setScalar(Math.max(0.001, weight * 1.13));
    group.current.position.x = (index - progress) * 1.9;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.7 + index) * 0.05 - (1 - weight) * 0.25;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.32) * 0.08;
    group.current.rotation.z = (index - progress) * 0.08;
  });
  return <group ref={group}><StageVisual index={index} recipe={recipe} /></group>;
}

export default function CoffeeCanvas({ progress, recipe }: { progress: number; recipe: Recipe }) {
  return <Canvas camera={{ position: [0, 2.5, 9], fov: 37 }} dpr={[1, 1.8]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={1.8} />
    <directionalLight position={[-3, 5, 6]} intensity={3.1} color="#fff1de" />
    <directionalLight position={[4, 1, -3]} intensity={2} color="#d99865" />
    <pointLight position={[0, -3, 4]} intensity={1.1} color="#eec192" />
    {Array.from({ length: 7 }, (_, index) => <AnimatedStage key={index} index={index} progress={progress} recipe={recipe} />)}
  </Canvas>;
}
