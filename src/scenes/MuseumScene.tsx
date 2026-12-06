import { PALETTE } from '../app/GameState';
import { BoyfriendCharacter } from '../characters/BoyfriendCharacter';
import { VintageFrames } from '../components/PhotoFrame';
import { MUSEUM_FRAME_LAYOUT } from '../data/frameLayout';

export function MuseumScene() {
  return (
    <group name="museum-scene">
      {/* Waiting right behind the entrance double door for her to walk in */}
      <BoyfriendCharacter position={[0, 0, -2.35]} rotationY={0} />

      {/* Empty vintage design cadres mounted on all 4 perimeter walls & 4 central partition faces */}
      <VintageFrames placements={MUSEUM_FRAME_LAYOUT} />

      {/* Subtle walnut gallery seating benches flanking the central foyer for spatial scale */}
      {[-4.2, 4.2].map((xPos) => (
        <group key={xPos} position={[xPos, 0, -5.2]}>
          {/* Bench top */}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.08, 0.56]} />
            <meshStandardMaterial color={PALETTE.darkWood} roughness={0.48} />
          </mesh>
          {/* Bench legs */}
          {[-0.62, 0.62].map((lx) => (
            <mesh key={lx} position={[lx, 0.21, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.1, 0.42, 0.48]} />
              <meshStandardMaterial color="#38251A" roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
