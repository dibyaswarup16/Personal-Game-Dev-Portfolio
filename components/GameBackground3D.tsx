"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function FloatingObjects() {
  const group = useRef<THREE.Group>(null);
  const objects = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => ({
        position: [
          (index % 6) * 1.8 - 5,
          Math.sin(index) * 1.2,
          -4 - (index % 4) * 1.6
        ] as [number, number, number],
        color: index % 3 === 0 ? "#5CE1E6" : index % 3 === 1 ? "#FFB86B" : "#7CFFB2",
        scale: 0.18 + (index % 4) * 0.05
      })),
    []
  );

  useFrame((state) => {
    if (!group.current) {
      return;
    }

    group.current.rotation.y = state.clock.elapsedTime * 0.08;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.16;
  });

  return (
    <group ref={group}>
      {objects.map((object, index) => (
        <mesh key={index} position={object.position} scale={object.scale} rotation={[index * 0.4, index * 0.25, 0]}>
          {index % 3 === 0 ? <boxGeometry args={[1, 1, 1]} /> : <torusGeometry args={[0.55, 0.12, 8, 18]} />}
          <meshStandardMaterial color={object.color} metalness={0.45} roughness={0.35} transparent opacity={0.68} />
        </mesh>
      ))}
    </group>
  );
}

function RoadGrid() {
  const grid = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (grid.current) {
      grid.current.position.z = (state.clock.elapsedTime * 0.9) % 1;
    }
  });

  return (
    <group ref={grid} position={[0, -2.25, -4]} rotation={[-Math.PI / 2.7, 0, 0]}>
      <gridHelper args={[16, 24, "#5CE1E6", "#283244"]} />
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[3, 15]} />
        <meshBasicMaterial color="#10141D" transparent opacity={0.46} />
      </mesh>
    </group>
  );
}

export function GameBackground3D() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 opacity-75">
      <Canvas camera={{ position: [0, 0.8, 7], fov: 48 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.45} />
        <pointLight position={[3, 4, 3]} intensity={1.1} color="#5CE1E6" />
        <pointLight position={[-4, -1, 2]} intensity={0.8} color="#FFB86B" />
        <FloatingObjects />
        <RoadGrid />
      </Canvas>
    </div>
  );
}
