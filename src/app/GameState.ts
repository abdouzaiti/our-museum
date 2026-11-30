export type ExperienceState =
  | 'loading'
  | 'hallway'
  | 'door-opening'
  | 'museum-intro'
  | 'exploring'
  | 'interacting'
  | 'viewing-photo'
  | 'dialogue'
  | 'paused'
  | 'final-letter';

export type DoorState = 'closed' | 'opening' | 'open';

export type InteractionType = 'door' | 'boyfriend' | 'photo' | 'final-letter';

export interface InteractionTarget {
  id: string;
  type: InteractionType;
  label: string;
  distance: number;
}

export const PALETTE = {
  wall: '#F7F6F2',
  woodFloor: '#A77B52',
  warmLight: '#FFE2B5',
  darkWood: '#493326',
  walnutFrame: '#4E3424',
  ceiling: '#FAF8F4',
  brass: '#C9A45C',
  brassDark: '#8E6D32',
} as const;

export const HALLWAY_DIMS = {
  width: 3.6,
  length: 8.5,
  height: 3.4,
  zStart: 0,
  zEnd: 8.5,
  spawnPosition: [0, 0.05, 6.2] as [number, number, number],
} as const;

export const DOOR_DIMS = {
  openingWidth: 2.4,
  openingHeight: 2.8,
  leafWidth: 1.18,
  leafHeight: 2.76,
  leafThickness: 0.08,
  frameWidth: 0.14,
  frameDepth: 0.28,
} as const;

export const MUSEUM_DIMS = {
  width: 14,
  length: 20,
  height: 4.5,
  wallThickness: 0.35,
  zNorth: -20,
  zSouth: 0,
  xWest: -7,
  xEast: 7,
} as const;

export const CENTRAL_WALL_DIMS = {
  length: 7, // X-axis span (-3.5 to +3.5)
  width: 2,  // Z-axis thickness (-9 to -11)
  height: 3, // Y-axis height (0 to 3)
  center: [0, 1.5, -10] as [number, number, number],
} as const;

export function canPlayerMoveInState(state: ExperienceState): boolean {
  return (
    state === 'hallway' ||
    state === 'museum-intro' ||
    state === 'exploring'
  );
}
