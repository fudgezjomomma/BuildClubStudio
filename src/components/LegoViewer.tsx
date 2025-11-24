import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera } from '@react-three/drei';
import { LDrawCommand, getLDrawColor } from '../parser/ldrawParser';
import * as THREE from 'three';

interface LegoViewerProps {
  commands: LDrawCommand[];
}

export default function LegoViewer({ commands }: LegoViewerProps) {
  return (
    <Canvas shadows>
      <PerspectiveCamera makeDefault position={[200, 200, 200]} fov={50} />
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={50}
        maxDistance={1000}
      />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[100, 100, 50]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight
        position={[-100, 100, -50]}
        intensity={0.3}
      />

      {/* Grid helper */}
      <Grid
        args={[400, 400]}
        cellSize={20}
        cellThickness={0.5}
        cellColor={'#6d6e5c'}
        sectionSize={100}
        sectionThickness={1}
        sectionColor={'#0055BF'}
        fadeDistance={800}
        fadeStrength={1}
        infiniteGrid={false}
        position={[0, 0, 0]}
      />

      {/* Render LEGO parts */}
      {commands.map((command, index) => (
        <LegoPart key={index} command={command} />
      ))}
    </Canvas>
  );
}

interface LegoPartProps {
  command: LDrawCommand;
}

function LegoPart({ command }: LegoPartProps) {
  const color = getLDrawColor(command.color);
  const [x, y, z] = command.position;

  // Convert LDraw coordinates to Three.js coordinates
  // LDraw uses Y-up with different scale
  const position: [number, number, number] = [x, -y, z];

  // Create rotation matrix from LDraw rotation
  const matrix = new THREE.Matrix4();
  matrix.set(
    command.rotation[0][0], -command.rotation[1][0], command.rotation[2][0], position[0],
    -command.rotation[0][1], command.rotation[1][1], -command.rotation[2][1], position[1],
    command.rotation[0][2], -command.rotation[1][2], command.rotation[2][2], position[2],
    0, 0, 0, 1
  );

  // Extract position, rotation, and scale from matrix
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  matrix.decompose(pos, quat, scale);

  // Determine brick size based on part name
  const size = getBrickSize(command.partName);

  return (
    <mesh
      position={pos}
      quaternion={quat}
      scale={scale}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[size.width, size.height, size.depth]} />
      <meshStandardMaterial
        color={color}
        roughness={0.3}
        metalness={0.1}
      />
    </mesh>
  );
}

/**
 * Estimate brick dimensions from part name
 * This is a simplified approach - a full implementation would load actual part geometries
 */
function getBrickSize(partName: string): { width: number; height: number; depth: number } {
  const name = partName.toLowerCase();

  // Default brick size (1x1 brick)
  let width = 20;
  let height = 24;
  let depth = 20;

  // Try to parse dimensions from part name
  // Common patterns: "3001.dat" (2x4 brick), "3004.dat" (1x2 brick)

  // Standard brick patterns
  if (name.includes('3001')) {
    width = 40; depth = 80; height = 24; // 2x4 brick
  } else if (name.includes('3004')) {
    width = 20; depth = 40; height = 24; // 1x2 brick
  } else if (name.includes('3003')) {
    width = 40; depth = 40; height = 24; // 2x2 brick
  } else if (name.includes('3005')) {
    width = 20; depth = 20; height = 24; // 1x1 brick
  } else if (name.includes('3010')) {
    width = 20; depth = 80; height = 24; // 1x4 brick
  } else if (name.includes('3622')) {
    width = 20; depth = 60; height = 24; // 1x3 brick
  } else if (name.includes('3002')) {
    width = 60; depth = 40; height = 24; // 3x2 brick
  } else if (name.includes('3008')) {
    width = 20; depth = 20; height = 24; // 1x8 brick
  }
  // Plates (thinner than bricks)
  else if (name.includes('3023')) {
    width = 20; depth = 40; height = 8; // 1x2 plate
  } else if (name.includes('3024')) {
    width = 20; depth = 20; height = 8; // 1x1 plate
  } else if (name.includes('3020')) {
    width = 40; depth = 40; height = 8; // 2x4 plate
  } else if (name.includes('3021')) {
    width = 40; depth = 60; height = 8; // 2x3 plate
  } else if (name.includes('3022')) {
    width = 40; depth = 40; height = 8; // 2x2 plate
  }
  // Tiles (flat pieces)
  else if (name.includes('3069')) {
    width = 20; depth = 20; height = 4; // 1x2 tile
  } else if (name.includes('3070')) {
    width = 20; depth = 20; height = 4; // 1x1 tile
  }

  return { width, height, depth };
}
