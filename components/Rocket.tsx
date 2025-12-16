import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeElements } from '@react-three/fiber';

// --- Materials ---

const STEEL_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#c0c0c0',
  roughness: 0.25,
  metalness: 0.9,
});

const TPS_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#1a1a1a',
  roughness: 0.7, // Matte texture for tiles
  metalness: 0.2,
});

const ENGINE_INTERIOR = new THREE.MeshStandardMaterial({
  color: '#111',
  roughness: 0.5,
  metalness: 0.5,
});

const GRID_FIN_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#2a2a2a', // Unpainted titanium/steel look
  roughness: 0.6,
  metalness: 0.6,
});

// --- Components ---

// 1. Ogive Nose Cone
const NoseCone = ({ radius, height }: { radius: number; height: number }) => {
  const points = useMemo(() => {
    const pts = [];
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      // Power curve approximation for ogive shape
      const y = t * height;
      const x = radius * Math.sqrt(1 - t); // Simple elliptical profile
      pts.push(new THREE.Vector2(x, y));
    }
    return pts;
  }, [radius, height]);

  return (
    <group>
      {/* Dorsal Side (Steel) - Rotated to face +X */}
      <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow material={STEEL_MATERIAL}>
        <latheGeometry args={[points, 64, 0, Math.PI]} />
      </mesh>
      {/* Ventral Side (TPS Black) - Rotated to face -X */}
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow material={TPS_MATERIAL}>
        <latheGeometry args={[points, 64, 0, Math.PI]} />
      </mesh>
    </group>
  );
};

// 2. Grid Fin (Waffle Iron shape simplified)
const GridFin = ({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Main Frame */}
      <mesh castShadow receiveShadow material={GRID_FIN_MATERIAL}>
        <boxGeometry args={[0.8, 1.2, 0.1]} />
      </mesh>
      {/* Simple grid texture details simulated with small boxes if needed, 
          but for performance we stick to the main shape or add small strips */}
      <mesh position={[0, 0, 0]} material={new THREE.MeshBasicMaterial({ color: '#000', wireframe: true, transparent: true, opacity: 0.3 })}>
        <boxGeometry args={[0.8, 1.2, 0.12]} />
      </mesh>
    </group>
  );
};

// 3. Engine Nozzle
const RaptorEngine: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <mesh position={position} castShadow material={ENGINE_INTERIOR}>
    <cylinderGeometry args={[0.12, 0.08, 0.3, 16]} />
  </mesh>
);

// 4. Hot Stage Ring
const HotStageRing = ({ radius }: { radius: number }) => (
  <group>
    <mesh material={TPS_MATERIAL} castShadow receiveShadow>
       <cylinderGeometry args={[radius, radius, 1, 32]} />
    </mesh>
    {/* Simulate Vents with white/grey stripes or just keep it dark */}
    <mesh position={[0, 0, 0]} scale={[1.01, 0.8, 1.01]}>
        <cylinderGeometry args={[radius, radius, 1, 32, 1, true]} />
        <meshStandardMaterial color="#333" roughness={0.5} transparent opacity={0.5} side={THREE.DoubleSide} wireframe />
    </mesh>
  </group>
);

// 5. Flap
const Flap = ({ width, height, depth, tpsSide = 'front' }: { width: number, height: number, depth: number, tpsSide?: 'front'|'back' }) => {
    // Simple aerodynamic shape
    return (
        <group>
            <mesh castShadow receiveShadow material={STEEL_MATERIAL}>
                <boxGeometry args={[width, height, depth]} />
            </mesh>
            {/* TPS Layer */}
            <mesh 
                position={[0, 0, tpsSide === 'front' ? -depth/2 - 0.01 : depth/2 + 0.01]} 
                material={TPS_MATERIAL}
            >
                <planeGeometry args={[width, height]} />
            </mesh>
        </group>
    )
}


const Rocket: React.FC = () => {
  // Real-ish proportions: ~9m dia -> 1.6 units dia (0.8 radius).
  // Super Heavy: 70m -> ~12.5 units
  // Starship: 50m -> ~9 units (Body ~6, Nose ~3)
  
  const radius = 0.8;
  const boosterHeight = 12.5;
  const interstageHeight = 1.0;
  const shipBodyHeight = 5.5;
  const noseHeight = 3.5;

  const totalBoosterH = boosterHeight; // 12.5
  const shipBaseY = totalBoosterH + interstageHeight; // 13.5
  
  // Engine Clusters
  const engines = useMemo(() => {
    const e = [];
    // Outer ring (20)
    for(let i=0; i<20; i++) {
        const theta = (i/20) * Math.PI * 2;
        e.push(<RaptorEngine key={`outer-${i}`} position={[Math.cos(theta)*0.7, -0.2, Math.sin(theta)*0.7]} />);
    }
    // Middle ring (10)
    for(let i=0; i<10; i++) {
        const theta = (i/10) * Math.PI * 2;
        e.push(<RaptorEngine key={`mid-${i}`} position={[Math.cos(theta)*0.45, -0.2, Math.sin(theta)*0.45]} />);
    }
    // Center (3)
    for(let i=0; i<3; i++) {
        const theta = (i/3) * Math.PI * 2;
        e.push(<RaptorEngine key={`inner-${i}`} position={[Math.cos(theta)*0.15, -0.2, Math.sin(theta)*0.15]} />);
    }
    return e;
  }, []);

  return (
    <group>
      {/* ================= SUPER HEAVY BOOSTER ================= */}
      <group position={[0, boosterHeight / 2, 0]}>
        
        {/* Main Booster Body */}
        <mesh castShadow receiveShadow material={STEEL_MATERIAL}>
          <cylinderGeometry args={[radius, radius, boosterHeight, 64]} />
        </mesh>
        
        {/* Engines at bottom */}
        <group position={[0, -boosterHeight/2, 0]}>
            {engines}
        </group>

        {/* Chines / Raceways (Vertical lines down the side) */}
        <mesh position={[radius + 0.05, 0, 0]} castShadow receiveShadow material={STEEL_MATERIAL}>
            <boxGeometry args={[0.15, boosterHeight, 0.1]} />
        </mesh>
        <mesh position={[-radius - 0.05, 0, 0]} castShadow receiveShadow material={STEEL_MATERIAL}>
            <boxGeometry args={[0.15, boosterHeight, 0.1]} />
        </mesh>

        {/* Grid Fins (Near top) - Deployed/Horizontal */}
        <group position={[0, boosterHeight/2 - 0.8, 0]}>
            {/* +X Fin */}
            <GridFin position={[1.4, 0, 0]} rotation={[Math.PI/2, 0, Math.PI/2]} />
            {/* -X Fin */}
            <GridFin position={[-1.4, 0, 0]} rotation={[Math.PI/2, 0, -Math.PI/2]} />
            {/* +Z Fin */}
            <GridFin position={[0, 0, 1.4]} rotation={[Math.PI/2, 0, 0]} />
            {/* -Z Fin */}
            <GridFin position={[0, 0, -1.4]} rotation={[-Math.PI/2, 0, 0]} />
        </group>
      </group>

      {/* ================= HOT STAGE RING ================= */}
      <group position={[0, boosterHeight + interstageHeight/2, 0]}>
          <HotStageRing radius={radius} />
      </group>

      {/* ================= STARSHIP (SHIP) ================= */}
      <group position={[0, shipBaseY, 0]}>
        
        {/* Main Hull Section */}
        <group position={[0, shipBodyHeight / 2, 0]}>
            {/* Steel Back (+X) */}
            <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow material={STEEL_MATERIAL}>
                 <cylinderGeometry args={[radius, radius, shipBodyHeight, 64, 1, false, 0, Math.PI]} />
            </mesh>
            {/* TPS Belly (-X) */}
            <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow material={TPS_MATERIAL}>
                 <cylinderGeometry args={[radius, radius, shipBodyHeight, 64, 1, false, 0, Math.PI]} />
            </mesh>
        </group>

        {/* Nose Cone Section */}
        <group position={[0, shipBodyHeight, 0]}>
             <NoseCone radius={radius} height={noseHeight} />
             
             {/* Forward Flaps */}
             {/* Positioned on the sides near the nose */}
             <group position={[0, 1, 0]}>
                {/* Right Fwd Flap */}
                <group position={[radius - 0.1, 0, -0.2]} rotation={[0, 0, 0.2]}>
                     <Flap width={0.6} height={1.2} depth={0.1} tpsSide="front" />
                </group>
                 {/* Left Fwd Flap */}
                 <group position={[-radius + 0.1, 0, -0.2]} rotation={[0, 0, -0.2]}>
                     <Flap width={0.6} height={1.2} depth={0.1} tpsSide="front" />
                </group>
             </group>
        </group>

        {/* Aft Flaps (Bottom of Ship) */}
        <group position={[0, 1.5, 0]}>
             {/* Right Aft Flap */}
             <group position={[radius, 0, -0.2]} rotation={[0, 0, 0.2]}>
                <Flap width={1.0} height={2.2} depth={0.15} tpsSide="front" />
             </group>
             {/* Left Aft Flap */}
             <group position={[-radius, 0, -0.2]} rotation={[0, 0, -0.2]}>
                <Flap width={1.0} height={2.2} depth={0.15} tpsSide="front" />
             </group>
        </group>
        
        {/* Raceways on Ship */}
        <mesh position={[radius, shipBodyHeight/2, 0.4]} material={STEEL_MATERIAL}>
             <boxGeometry args={[0.1, shipBodyHeight, 0.05]} />
        </mesh>

      </group>
    </group>
  );
};

export default Rocket;