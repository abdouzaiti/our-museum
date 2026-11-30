import { HALLWAY_DIMS, PALETTE } from '../app/GameState';

export function HallwayScene() {
  return (
    <group name="hallway-scene">
      {/* Subtle woven runner carpet down the center of the hallway (Y offset prevents Z-fighting) */}
      <mesh
        position={[0, 0.008, HALLWAY_DIMS.length / 2 + 0.4]}
        receiveShadow
      >
        <boxGeometry args={[1.35, 0.012, 6.2]} />
        <meshStandardMaterial color="#8A6E5A" roughness={0.94} metalness={0} />
      </mesh>
      {/* Runner border trim */}
      <mesh
        position={[0, 0.005, HALLWAY_DIMS.length / 2 + 0.4]}
        receiveShadow
      >
        <boxGeometry args={[1.45, 0.008, 6.3]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.85} />
      </mesh>

      {/* Architectural wall sconce accents on East and West hallway walls */}
      {[-1.74, 1.74].map((xPos, idx) =>
        [2.4, 5.6].map((zPos) => (
          <group
            key={`${xPos}-${zPos}`}
            position={[xPos, 2.05, zPos]}
            rotation={[0, idx === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <mesh>
              <boxGeometry args={[0.14, 0.24, 0.04]} />
              <meshStandardMaterial
                color={PALETTE.brassDark}
                metalness={0.85}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[0, 0.08, 0.06]}>
              <cylinderGeometry args={[0.055, 0.04, 0.14, 14]} />
              <meshStandardMaterial
                color={PALETTE.warmLight}
                emissive={PALETTE.warmLight}
                emissiveIntensity={0.85}
                roughness={0.35}
              />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}
