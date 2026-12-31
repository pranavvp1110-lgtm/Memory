export type SceneStage = 'opening' | 'journey' | 'hallway' | 'room';

export type DoorPhase = 'approach' | 'opening' | 'entering' | null;

export type DoorStyle =
  | 'blush-arch'
  | 'sunlit-baroque'
  | 'celestial-compass'
  | 'velvet-cathedral'
  | 'pearl-sanctuary'
  | 'royal-golden';

export interface MemoryItem {
  id: string;
  type: 'photo' | 'video';
  title: string;
  date: string;
  /** Path under /public, e.g. '/images/beginning-coffee.jpg' */
  src: string;
  /** Optional poster image shown on the 3D frame and before a video plays */
  poster?: string;
  /** Heartfelt personal message displayed beneath the enlarged memory */
  message: string;
  /** Optional subtle caption shown beneath the frame title */
  location?: string;
  /** Aspect ratio of the 3D gallery frame (width / height) */
  aspect?: number;
}

export interface RoomTheme {
  accent: string;
  secondary: string;
  glow: string;
  fog: string;
  bg: string;
  floor: string;
  wall: string;
  arch: string;
  frameMetal: string;
  ambientLight: string;
  keyLight: string;
  rimLight: string;
  particlePrimary: string;
  particleSecondary: string;
}

export interface FloorMeta {
  floor: number;
  name: string;
  subtitle: string;
  accent: string;
  y: number;
  isGolden?: boolean;
}

export interface MemoryRoom {
  id: string;
  number: string;
  floor: number;
  title: string;
  subtitle: string;
  atmosphereName: string;
  introLine: string;
  audioSrc: string;
  doorStyle: DoorStyle;
  isGrandGolden?: boolean;
  /** World coordinates for the door along its floor's gallery arc */
  doorPosition: [number, number, number];
  /** Y rotation in radians so the door faces inward toward the central atrium */
  doorRotationY: number;
  theme: RoomTheme;
  memories: MemoryItem[];
}
