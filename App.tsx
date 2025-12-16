import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import Scene from './components/Scene';

const App: React.FC = () => {
  return (
    <div className="relative w-full h-full bg-neutral-900">
      <div className="absolute top-4 left-4 z-10 text-white pointer-events-none">
        <h1 className="text-3xl font-bold tracking-tighter">Starship Stack</h1>
        <p className="text-neutral-400 text-sm">Interactive 3D Model • React Three Fiber</p>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 10, 35], fov: 40 }}
        gl={{ antialias: true, toneMappingExposure: 1.2 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <Loader />
    </div>
  );
};

export default App;