export interface FramePlacement {
  id: string;
  location: 'outer-wall' | 'center-wall';
  wall: 'north' | 'south' | 'east' | 'west';
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
  imageSrc?: string;
  videoSrc?: string;
  videoRotation?: number;
  videoMuted?: boolean;
}

export const MUSEUM_FRAME_LAYOUT: FramePlacement[] = [
  // ==================== OUTER NORTH WALL (Z = -20, facing +Z) ====================
  {
    id: 'north-1',
    location: 'outer-wall',
    wall: 'north',
    position: [-4.2, 2.02, -20],
    rotation: [0, 0, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/1.png',
  },
  {
    id: 'north-2',
    location: 'outer-wall',
    wall: 'north',
    position: [0, 2.08, -20],
    rotation: [0, 0, 0],
    width: 1.54,
    height: 2.42,
    videoSrc: '/7.mp4',
    videoMuted: true,
  },
  {
    id: 'north-3',
    location: 'outer-wall',
    wall: 'north',
    position: [4.2, 2.02, -20],
    rotation: [0, 0, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/3.png',
  },

  // ==================== OUTER SOUTH WALL (Z = -0.175, facing -Z) ====================
  {
    id: 'south-left-1',
    location: 'outer-wall',
    wall: 'south',
    position: [-4.1, 2.02, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/4.png',
  },
  {
    id: 'south-right-1',
    location: 'outer-wall',
    wall: 'south',
    position: [4.1, 2.02, -0.175],
    rotation: [0, Math.PI, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/5.png',
  },

  // ==================== OUTER WEST WALL (X = -7, facing +X) ====================
  {
    id: 'west-1',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 2.02, -4.2],
    rotation: [0, Math.PI / 2, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/6.png',
  },
  {
    id: 'west-2',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 2.08, -10.0],
    rotation: [0, Math.PI / 2, 0],
    width: 1.54,
    height: 2.42,
    imageSrc: '/1.png',
  },
  {
    id: 'west-3',
    location: 'outer-wall',
    wall: 'west',
    position: [-7, 2.02, -15.8],
    rotation: [0, Math.PI / 2, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/4.png',
  },

  // ==================== OUTER EAST WALL (X = +7, facing -X) ====================
  {
    id: 'east-1',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 2.02, -4.2],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/3.png',
  },
  {
    id: 'east-2',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 2.08, -10.0],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.54,
    height: 2.42,
    imageSrc: '/5.png',
  },
  {
    id: 'east-3',
    location: 'outer-wall',
    wall: 'east',
    position: [7, 2.02, -15.8],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.44,
    height: 2.25,
    imageSrc: '/6.png',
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
    position: [-1.75, 1.58, -11],
    rotation: [0, Math.PI, 0],
    width: 1.32,
    height: 2.04,
    imageSrc: '/6.png',
  },
  {
    id: 'center-north-2',
    location: 'center-wall',
    wall: 'north',
    position: [1.75, 1.58, -11],
    rotation: [0, Math.PI, 0],
    width: 1.32,
    height: 2.04,
    imageSrc: '/4.png',
  },

  // ==================== CENTRAL WALL: WEST FACE (X = -3.5, facing -X) ====================
  {
    id: 'center-west-1',
    location: 'center-wall',
    wall: 'west',
    position: [-3.5, 1.58, -10],
    rotation: [0, -Math.PI / 2, 0],
    width: 1.32,
    height: 2.04,
    imageSrc: '/3.png',
  },

  // ==================== CENTRAL WALL: EAST FACE (X = +3.5, facing +X) ====================
  {
    id: 'center-east-1',
    location: 'center-wall',
    wall: 'east',
    position: [3.5, 1.58, -10],
    rotation: [0, Math.PI / 2, 0],
    width: 1.32,
    height: 2.04,
    imageSrc: '/1.png',
  },
];
