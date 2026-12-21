import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";

function SignalCore() {
  const orbitGroup = useRef<Group>(null);
  const satellite = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (orbitGroup.current) {
      orbitGroup.current.rotation.y += delta * 0.09;
      orbitGroup.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
    }
    if (satellite.current) satellite.current.rotation.z += delta * 0.38;
  });

  return (
    <group ref={orbitGroup}>
      <Float speed={1.15} rotationIntensity={0.12} floatIntensity={0.18}>
        <mesh>
          <icosahedronGeometry args={[0.98, 7]} />
          <MeshDistortMaterial
            color="#71ebc5"
            emissive="#125d55"
            emissiveIntensity={1.4}
            roughness={0.19}
            metalness={0.35}
            distort={0.25}
            speed={1.6}
          />
        </mesh>
      </Float>
      <mesh rotation={[0.7, 0.2, -0.48]}>
        <torusGeometry args={[1.42, 0.008, 12, 144]} />
        <meshBasicMaterial color="#b9ffdf" transparent opacity={0.68} />
      </mesh>
      <mesh ref={satellite} rotation={[1.08, 0.05, 0.68]}>
        <torusGeometry args={[1.72, 0.006, 10, 160]} />
        <meshBasicMaterial color="#76a9ff" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[0.1, -0.35, 1.25]}>
        <torusGeometry args={[1.14, 0.004, 8, 128]} />
        <meshBasicMaterial color="#d0f9f0" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

export function SignalConstellation() {
  return (
    <div className="signal-constellation" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={0.62} />
        <pointLight position={[3.5, 3.2, 4]} color="#c6ffeb" intensity={13} />
        <pointLight position={[-3, -1.5, -2]} color="#73aaff" intensity={8} />
        <SignalCore />
        <Sparkles count={54} scale={[4, 3.6, 3.6]} size={2.2} speed={0.28} color="#c5ffe9" />
      </Canvas>
    </div>
  );
}