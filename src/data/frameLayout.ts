export interface FramePlacement {
  id: string;
  location: 'outer-wall' | 'center-wall';
  wall: 'north' | 'south' | 'east' | 'west';
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
  videoSrc?: string;
  videoRotation?: number;
}

export const MUSEUM_FRAME_LAYOUT: FramePlacement[] = [
  // ==================== OUTER NORTH WALL (Z = -20, facing +Z) ====================
  {
    id: 'north-1',
    location: 'outer-wall',
    wall: 'north',
    position: [-4.2, 1.98, -20],
    rotation: [0, 0, 0],
    width: 1.85,
    height: 1.42,
  },
  {
    id: 'north-2',
    location: 'outer-wall',
    wall: 'north',
    position: [0, 2.02, -20],
    rotation: [0, 0, 0],
    width: 1.65,
    height: 2.0,
  },
  {
    id: 'north-3',
    location: 'outer-wall',
    wall: 'north',
    position: [4.2, 1.98, -20],
    rotation: [0, 0, 0],
    width: 1.85,
    height: 1.42,
  },

  // ==================== OUTER SOUTH WALL (Z = -0.175, facing -Z) ====================
  {
    id: 'south-left-1',
    location: 'outer-wall',
    wall: 'south',
    position: [-4.1, 1.98, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.85,
    height: 1.45,
  },
  {
    id: 'south-right-1',
    location: 'outer-wall',
    wall: 'south',
    position: [4.1, 1.98, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.85,
    height: 1.45,
  },

  // ==================== OUTER WEST WALL (X = -7, facing +X) ====================
  {
    id: 'west-1',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.98, -4.2],
    rotation: [0, Math.PI / 2, 0],
    width: 1.85,
    height: 1.45,
  },
  {
    id: 'west-2',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 2.02, -10.0],
    rotation: [0, Math.PI / 2, 0],
    width: 2.15,
    height: 1.65,
  },
  {
    id: 'west-3',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.98, -15.8],
    rotation: [0, Math.PI / 2, 0],
    width: 1.85,
    height: 1.45,
  },

  // ==================== OUTER EAST WALL (X = +7, facing -X) ====================
  {
    id: 'east-1',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.98, -4.2],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.85,
    height: 1.45,
  },
  {
    id: 'east-2',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 2.02, -10.0],
    rotation: [0, -Math.PI / 2, 0],
    width: 2.15,
    height: 1.65,
  },
  {
    id: 'east-3',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.98, -15.8],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.85,
    height: 1.45,
  },

  // ==================== CENTRAL WALL: SOUTH FACE (Z = -9, facing entrance door +Z) ====================
  {
    id: 'center-south-video',
    location: 'center-wall',
    wall: 'south',
    position: [0, 1.58, -9],
    rotation: [0, 0, 0],
    width: 4.15,
    height: 2.42,
    videoSrc: '/us.mp4',
    videoRotation: -Math.PI / 2, // Rotate 90° to the right so it displays landscape (bl 3ord)
  },

  // ==================== CENTRAL WALL: NORTH FACE (Z = -11, facing -Z) ====================
  {
    id: 'center-north-1',
    location: 'center-wall',
    wall: 'north',
    position: [-1.75, 1.62, -11],
    rotation: [0, Math.PI, 0],
    width: 1.78,
    height: 1.4,
  },
  {
    id: 'center-north-2',
    location: 'center-wall',
    wall: 'north',
    position: [1.75, 1.62, -11],
    rotation: [0, Math.PI, 0],
    width: 1.78,
    height: 1.4,
  },

  // ==================== CENTRAL WALL: WEST FACE (X = -3.5, facing -X) ====================
  {
    id: 'center-west-1',
    location: 'center-wall',
    wall: 'west',
    position: [-3.5, 1.65, -10],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.28,
    height: 1.68,
  },

  // ==================== CENTRAL WALL: EAST FACE (X = +3.5, facing +X) ====================
  {
    id: 'center-east-1',
    location: 'center-wall',
    wall: 'east',
    position: [3.5, 1.65, -10],
    rotation: [0, Math.PI / 2, 0],
    width: 1.28,
    height: 1.68,
  },
];
