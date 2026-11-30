export interface FramePlacement {
  id: string;
  location: 'outer-wall' | 'center-wall';
  wall: 'north' | 'south' | 'east' | 'west';
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
}

export const MUSEUM_FRAME_LAYOUT: FramePlacement[] = [
  // ==================== OUTER NORTH WALL (Z = -20, facing +Z) ====================
  {
    id: 'north-1',
    location: 'outer-wall',
    wall: 'north',
    position: [-4.5, 1.9, -20],
    rotation: [0, 0, 0],
    width: 1.35,
    height: 1.05,
  },
  {
    id: 'north-2',
    location: 'outer-wall',
    wall: 'north',
    position: [-1.5, 1.9, -20],
    rotation: [0, 0, 0],
    width: 1.15,
    height: 1.4,
  },
  {
    id: 'north-3',
    location: 'outer-wall',
    wall: 'north',
    position: [1.5, 1.9, -20],
    rotation: [0, 0, 0],
    width: 1.15,
    height: 1.4,
  },
  {
    id: 'north-4',
    location: 'outer-wall',
    wall: 'north',
    position: [4.5, 1.9, -20],
    rotation: [0, 0, 0],
    width: 1.35,
    height: 1.05,
  },

  // ==================== OUTER SOUTH WALL (Z = -0.175, facing -Z) ====================
  {
    id: 'south-left-1',
    location: 'outer-wall',
    wall: 'south',
    position: [-5.1, 1.9, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.3,
    height: 1.0,
  },
  {
    id: 'south-left-2',
    location: 'outer-wall',
    wall: 'south',
    position: [-2.7, 1.9, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.05,
    height: 1.3,
  },
  {
    id: 'south-right-1',
    location: 'outer-wall',
    wall: 'south',
    position: [2.7, 1.9, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.05,
    height: 1.3,
  },
  {
    id: 'south-right-2',
    location: 'outer-wall',
    wall: 'south',
    position: [5.1, 1.9, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.3,
    height: 1.0,
  },

  // ==================== OUTER WEST WALL (X = -7, facing +X) ====================
  {
    id: 'west-1',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.9, -3.2],
    rotation: [0, Math.PI / 2, 0],
    width: 1.35,
    height: 1.05,
  },
  {
    id: 'west-2',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.9, -6.6],
    rotation: [0, Math.PI / 2, 0],
    width: 1.1,
    height: 1.38,
  },
  {
    id: 'west-3',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.9, -10.0],
    rotation: [0, Math.PI / 2, 0],
    width: 1.5,
    height: 1.1,
  },
  {
    id: 'west-4',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.9, -13.4],
    rotation: [0, Math.PI / 2, 0],
    width: 1.1,
    height: 1.38,
  },
  {
    id: 'west-5',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 1.9, -16.8],
    rotation: [0, Math.PI / 2, 0],
    width: 1.35,
    height: 1.05,
  },

  // ==================== OUTER EAST WALL (X = +7, facing -X) ====================
  {
    id: 'east-1',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.9, -3.2],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.35,
    height: 1.05,
  },
  {
    id: 'east-2',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.9, -6.6],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.1,
    height: 1.38,
  },
  {
    id: 'east-3',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.9, -10.0],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.5,
    height: 1.1,
  },
  {
    id: 'east-4',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.9, -13.4],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.1,
    height: 1.38,
  },
  {
    id: 'east-5',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 1.9, -16.8],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.35,
    height: 1.05,
  },

  // ==================== CENTRAL WALL: SOUTH FACE (Z = -9, facing +Z) ====================
  {
    id: 'center-south-1',
    location: 'center-wall',
    wall: 'south',
    position: [-2.15, 1.65, -9],
    rotation: [0, 0, 0],
    width: 1.25,
    height: 1.0,
  },
  {
    id: 'center-south-2',
    location: 'center-wall',
    wall: 'south',
    position: [0, 1.68, -9],
    rotation: [0, 0, 0],
    width: 1.45,
    height: 1.15,
  },
  {
    id: 'center-south-3',
    location: 'center-wall',
    wall: 'south',
    position: [2.15, 1.65, -9],
    rotation: [0, 0, 0],
    width: 1.25,
    height: 1.0,
  },

  // ==================== CENTRAL WALL: NORTH FACE (Z = -11, facing -Z) ====================
  {
    id: 'center-north-1',
    location: 'center-wall',
    wall: 'north',
    position: [-2.15, 1.65, -11],
    rotation: [0, Math.PI, 0],
    width: 1.25,
    height: 1.0,
  },
  {
    id: 'center-north-2',
    location: 'center-wall',
    wall: 'north',
    position: [0, 1.68, -11],
    rotation: [0, Math.PI, 0],
    width: 1.45,
    height: 1.15,
  },
  {
    id: 'center-north-3',
    location: 'center-wall',
    wall: 'north',
    position: [2.15, 1.65, -11],
    rotation: [0, Math.PI, 0],
    width: 1.25,
    height: 1.0,
  },

  // ==================== CENTRAL WALL: WEST FACE (X = -3.5, facing -X) ====================
  {
    id: 'center-west-1',
    location: 'center-wall',
    wall: 'west',
    position: [-3.5, 1.68, -10],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.08,
    height: 1.38,
  },

  // ==================== CENTRAL WALL: EAST FACE (X = +3.5, facing +X) ====================
  {
    id: 'center-east-1',
    location: 'center-wall',
    wall: 'east',
    position: [3.5, 1.68, -10],
    rotation: [0, Math.PI / 2, 0],
    width: 1.08,
    height: 1.38,
  },
];
