import { HALLWAY_DIMS, MUSEUM_DIMS, PALETTE } from '../app/GameState';

export function MuseumCeiling() {
  return (
    <group>
      {/* Hallway Ceiling */}
      <mesh
        position={[0, HALLWAY_DIMS.height + 0.05, HALLWAY_DIMS.length / 2]}
      >
        <boxGeometry args={[HALLWAY_DIMS.width, 0.1, HALLWAY_DIMS.length]} />
        <meshStandardMaterial
          color={PALETTE.ceiling}
          roughness={0.92}
          metalness={0}
        />
      </mesh>

      {/* Hallway ceiling pendant fixtures */}
      {[2.0, 5.8].map((zPos) => (
        <group key={zPos} position={[0, HALLWAY_DIMS.height - 0.06, zPos]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.28, 0.08, 24]} />
            <meshStandardMaterial
              color={PALETTE.darkWood}
              roughness={0.45}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.03, 24]} />
            <meshStandardMaterial
              color={PALETTE.warmLight}
              emissive={PALETTE.warmLight}
              emissiveIntensity={1.25}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Main Museum Ceiling */}
      <mesh
        position={[0, MUSEUM_DIMS.height + 0.08, -MUSEUM_DIMS.length / 2]}
      >
        <boxGeometry args={[MUSEUM_DIMS.width, 0.16, MUSEUM_DIMS.length]} />
        <meshStandardMaterial
          color={PALETTE.ceiling}
          roughness={0.92}
          metalness={0}
        />
      </mesh>

      {/* Recessed architectural gallery light beams / track fixtures */}
      {[-4.5, -10, -15.5].map((zPos) => (
        <group key={zPos} position={[0, MUSEUM_DIMS.height - 0.04, zPos]}>
          {/* Dark walnut architectural beam */}
          <mesh>
            <boxGeometry args={[11.6, 0.12, 0.24]} />
            <meshStandardMaterial
              color={PALETTE.darkWood}
              roughness={0.5}
              metalness={0.08}
            />
          </mesh>
          {/* Warm linear diffuser strip */}
          <mesh position={[0, -0.062, 0]}>
            <boxGeometry args={[10.8, 0.015, 0.1]} />
            <meshStandardMaterial
              color={PALETTE.warmLight}
              emissive={PALETTE.warmLight}
              emissiveIntensity={0.95}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
