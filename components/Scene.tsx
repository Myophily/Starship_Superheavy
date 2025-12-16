import React from 'react';
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei';
import { ThreeElements } from '@react-three/fiber';
import Rocket from './Rocket';

const Scene: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[20, 10, 10]}
        intensity={1.5}
        castShadow
        shadow-bias={-0.0001}
      />
      <spotLight
        position={[-10, 30, 20]}
        angle={0.2}
        penumbra={1}
        intensity={2}
        castShadow
      />
      
      {/* City preset gives nice reflections for stainless steel */}
      <Environment preset="city" />
      
      {/* Centering the tall rocket stack (approx 22 units high) */}
      <group position={[0, -11, 0]}>
        <Rocket />
      </group>

      <ContactShadows
        position={[0, -11.1, 0]}
        opacity={0.6}
        scale={30}
        blur={2.5}
        far={5}
      />

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />

      <OrbitControls
        makeDefault
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 1.7}
        enablePan={false}
        minDistance={10}
        maxDistance={60}
        target={[0, 0, 0]}
      />
    </>
  );
};

export default Scene;