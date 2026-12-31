import type { DoorStyle, FloorMeta, MemoryItem, MemoryRoom, RoomTheme } from '../types';

/**
 * ============================================================================
 *  INSIDE MY HEART — 3 MEMORY FLOORS (4 ROOMS EACH) + GOLDEN TOP FLOOR
 * ============================================================================
 *  - Floors 1–3: 4 real memory rooms per floor = 12 rooms total (203 memories!)
 *  - Floor 4 (Top Floor): The Golden Crown with the HUGE Golden Door & Room
 * ============================================================================
 */

export const FLOOR_HEIGHT = 7.4;
export const ATRIUM_RADIUS = 17.4;
export const DOOR_ARC_RADIUS = 15.6;
export const TOTAL_FLOORS = 4; // 3 memory floors + 1 top golden floor

export const OPENING_COPY = {
  leadLine: 'Hey, I have a little question for you...',
  questionLine: 'Would you love to travel inside my heart?',
  yesLabel: 'Yes, take me there ❤️',
  noLabel: "No, I'm scared 🙈",
  noMessages: [
    'Are you sure? Someone special is waiting inside.',
    'Wait until you see the Golden Room waiting on the top floor.',
    'I promise it only holds my favorite moments with you.',
    'My heart is the safest place for you. Try again?',
    'Okay, last hint: every single floor is built around us. ❤️',
  ],
};

export const HALLWAY_COPY = {
  title: 'Welcome to my heart ❤️',
  subtitle:
    'Three floors of our memories rise above you — and at the very top waits the Golden Room. Click any door to step inside.',
};

export const FLOORS: FloorMeta[] = [
  {
    floor: 1,
    name: 'Rosewater Terrace',
    subtitle: 'Where our chaos, snaps & first date began',
    accent: '#f7b2c4',
    y: 0,
  },
  {
    floor: 2,
    name: 'The Sunlit Gallery',
    subtitle: 'Breezes, city lights, birthdays & pure fire',
    accent: '#ffcf78',
    y: FLOOR_HEIGHT * 1,
  },
  {
    floor: 3,
    name: 'Starlight Mezzanine',
    subtitle: 'Soft hearts, baby throwbacks, misty hills & backseat laughs',
    accent: '#7cd0ee',
    y: FLOOR_HEIGHT * 2,
  },
  {
    floor: 4,
    name: 'The Golden Crown',
    subtitle: 'The grand top sanctuary — reserved for us forever',
    accent: '#ffd870',
    y: FLOOR_HEIGHT * 3,
    isGolden: true,
  },
];

// Clean radial placement for 4 spacious doors along the front arc of each floor
function arcDoor(index: number, count: number, floorY: number, radius = DOOR_ARC_RADIUS): {
  doorPosition: [number, number, number];
  doorRotationY: number;
} {
  const maxAngle = count === 4 ? 0.82 : 0.96;
  const angle = count === 1 ? 0 : ((index / (count - 1)) * 2 - 1) * maxAngle;
  const x = Math.sin(angle) * radius;
  const z = -Math.cos(angle) * radius;
  const doorRotationY = -angle;
  return { doorPosition: [x, floorY, z], doorRotationY };
}

const THEMES: Record<DoorStyle, RoomTheme> = {
  'blush-arch': {
    accent: '#f7b2c4',
    secondary: '#e9c8a6',
    glow: '#ff9cb5',
    fog: '#210d15',
    bg: '#16080e',
    floor: '#321c25',
    wall: '#452732',
    arch: '#ecc7ae',
    frameMetal: '#e6bda9',
    ambientLight: '#ffe0ea',
    keyLight: '#ffe6d2',
    rimLight: '#ff9cb5',
    particlePrimary: '#ffd6e2',
    particleSecondary: '#f5d4aa',
  },
  'sunlit-baroque': {
    accent: '#ffcf78',
    secondary: '#ff9f78',
    glow: '#ffb85c',
    fog: '#22140b',
    bg: '#180d07',
    floor: '#332215',
    wall: '#472f1d',
    arch: '#f2c97e',
    frameMetal: '#eac275',
    ambientLight: '#ffecc7',
    keyLight: '#ffdda0',
    rimLight: '#ffa27c',
    particlePrimary: '#ffe5a6',
    particleSecondary: '#ffb08a',
  },
  'celestial-compass': {
    accent: '#7dd4f2',
    secondary: '#e6aa7c',
    glow: '#62bce6',
    fog: '#0d1928',
    bg: '#08111b',
    floor: '#142436',
    wall: '#1d324a',
    arch: '#ddaa80',
    frameMetal: '#dead83',
    ambientLight: '#c4e6f5',
    keyLight: '#ffd6b0',
    rimLight: '#6cc9ed',
    particlePrimary: '#a6e6ff',
    particleSecondary: '#f5c79b',
  },
  'velvet-cathedral': {
    accent: '#f06e8f',
    secondary: '#f6c879',
    glow: '#e44d72',
    fog: '#1e0911',
    bg: '#14050b',
    floor: '#2b0f18',
    wall: '#3c1522',
    arch: '#ecc074',
    frameMetal: '#ebc073',
    ambientLight: '#ffd6df',
    keyLight: '#ffce90',
    rimLight: '#f05a7d',
    particlePrimary: '#ff9bb3',
    particleSecondary: '#ffd68f',
  },
  'pearl-sanctuary': {
    accent: '#dcbeff',
    secondary: '#ffe0b3',
    glow: '#c9a6ff',
    fog: '#181024',
    bg: '#100a19',
    floor: '#261d36',
    wall: '#34284a',
    arch: '#f0d6b8',
    frameMetal: '#ebd8d6',
    ambientLight: '#efe6ff',
    keyLight: '#ffe9cc',
    rimLight: '#d3b5ff',
    particlePrimary: '#e7d6ff',
    particleSecondary: '#ffe8c4',
  },
  'royal-golden': {
    accent: '#ffd86b',
    secondary: '#fff0b8',
    glow: '#ffc645',
    fog: '#291c08',
    bg: '#1a1104',
    floor: '#3f2c0d',
    wall: '#573d14',
    arch: '#ffe082',
    frameMetal: '#ffd562',
    ambientLight: '#fff3cc',
    keyLight: '#ffe59c',
    rimLight: '#ffc142',
    particlePrimary: '#ffeba3',
    particleSecondary: '#fff7d6',
  },
};

function buildFloorRoom(
  floor: number,
  slotIndex: number,
  number: string,
  title: string,
  subtitle: string,
  atmosphereName: string,
  introLine: string,
  doorStyle: DoorStyle,
  audioSrc: string,
  memories: MemoryItem[]
): MemoryRoom {
  const floorY = (floor - 1) * FLOOR_HEIGHT;
  const { doorPosition, doorRotationY } = arcDoor(slotIndex, 4, floorY);
  return {
    id: `room-${number}`,
    number,
    floor,
    title,
    subtitle,
    atmosphereName,
    introLine,
    audioSrc,
    doorStyle,
    doorPosition,
    doorRotationY,
    theme: THEMES[doorStyle],
    memories,
  };
}

export const MEMORY_ROOMS: MemoryRoom[] = [
  // ========================================================================
  // FLOOR 1 — ROSEWATER TERRACE (4 Rooms: 01–04)
  // ========================================================================
  buildFloorRoom(
    1, 0, '01', 'Ghr ka chaos', 'Unfiltered laughs, crazy energy & pure home',
    'Rosewater Conservatory', 'All the beautifully loud, chaotic moments I love most.',
    'blush-arch', '/audio/ambient-room-1.wav',
    [
      { id: 'rkc-01', type: 'photo', title: 'Chaos Moment 01', date: 'Ghr ka chaos', location: 'Right at home', src: '/memories/ghr-ka-chaos/img-01.jpeg', aspect: 0.75, message: 'No filters, no acting—just pure unfiltered us being completely ridiculous together.' },
      { id: 'rkc-02', type: 'photo', title: 'Chaos Moment 02', date: 'Ghr ka chaos', location: 'Pure energy', src: '/memories/ghr-ka-chaos/img-02.jpeg', aspect: 0.75, message: 'Somehow the loudest, messiest moments end up being the ones I miss the most.' },
      { id: 'rkc-03', type: 'photo', title: 'Chaos Moment 03', date: 'Ghr ka chaos', location: 'Full madness', src: '/memories/ghr-ka-chaos/img-03.jpeg', aspect: 0.75, message: 'You turn even the most normal day at home into a comedy show I never want to miss.' },
      { id: 'rkc-04', type: 'photo', title: 'Chaos Moment 04', date: 'Ghr ka chaos', location: 'Zero chill', src: '/memories/ghr-ka-chaos/img-04.jpeg', aspect: 0.75, message: 'Proof that we have absolutely zero chill—and honestly, I hope we never do.' },
      { id: 'rkc-05', type: 'photo', title: 'Chaos Moment 05', date: 'Ghr ka chaos', location: 'Core memory', src: '/memories/ghr-ka-chaos/img-05.jpeg', aspect: 0.75, message: 'If home had a photo frame, it would look just like this beautiful chaos.' },
      { id: 'rkc-06', type: 'photo', title: 'Chaos Moment 06', date: 'Ghr ka chaos', location: 'Laughing nonstop', src: '/memories/ghr-ka-chaos/img-06.jpeg', aspect: 1.336, message: 'Every tiny silly thing we do together becomes a story we laugh about forever.' },
      { id: 'rkc-07', type: 'photo', title: 'Chaos Moment 07', date: 'Ghr ka chaos', location: 'Home vibes', src: '/memories/ghr-ka-chaos/img-07.jpeg', aspect: 1.333, message: 'A thousand fancy places out there, and still nothing beats this chaotic warmth.' },
      { id: 'rkc-08', type: 'photo', title: 'Chaos Moment 08', date: 'Ghr ka chaos', location: 'Golden silliness', src: '/memories/ghr-ka-chaos/img-08.jpeg', aspect: 1.333, message: 'Somehow chaos feels so peaceful whenever it is happening around you.' },
      { id: 'rkc-09', type: 'photo', title: 'Chaos Moment 09', date: 'Ghr ka chaos', location: 'Best company', src: '/memories/ghr-ka-chaos/img-09.jpeg', aspect: 1.336, message: 'The kind of memories you never plan—they just happen and steal your whole heart.' },
      { id: 'rkc-10', type: 'photo', title: 'Chaos Moment 10', date: 'Ghr ka chaos', location: 'Candid gold', src: '/memories/ghr-ka-chaos/img-10.jpeg', aspect: 0.635, message: 'Caught completely in the moment—my favorite version of real life.' },
      { id: 'rkc-11', type: 'photo', title: 'Chaos Moment 11', date: 'Ghr ka chaos', location: 'Forever funny', src: '/memories/ghr-ka-chaos/img-11.jpeg', aspect: 1.333, message: 'One glance at this photo and I can instantly hear all the noise and laughter.' },
      { id: 'rkc-12', type: 'photo', title: 'Chaos Moment 12', date: 'Ghr ka chaos', location: 'Unfiltered joy', src: '/memories/ghr-ka-chaos/img-12.jpeg', aspect: 0.75, message: 'Thank you for letting me see every goofy, real, wonderful side of you.' },
      { id: 'rkc-13', type: 'photo', title: 'Chaos Moment 13', date: 'Ghr ka chaos', location: 'Always my favorite', src: '/memories/ghr-ka-chaos/img-13.jpeg', aspect: 0.75, message: 'Here is to a lifetime more of this exact ghr ka chaos together. ❤️' },
    ]
  ),
  buildFloorRoom(
    1, 1, '02', 'Snaps spam of her', 'My favorite notifications on repeat',
    'Blush Salon', 'Every random snap and clip you sent quietly made my entire day.',
    'pearl-sanctuary', '/audio/ambient-room-5.wav',
    [
      { id: 'ss-01', type: 'photo', title: 'Snap 01', date: 'Snaps spam', location: 'Instant smile', src: '/memories/snaps-spam/img-01.jpeg', aspect: 0.562, message: 'Every time your snap popped up on my phone, my whole mood jumped ten levels.' },
      { id: 'ss-02', type: 'photo', title: 'Snap 02', date: 'Snaps spam', location: 'Pure cuteness', src: '/memories/snaps-spam/img-02.jpeg', aspect: 0.75, message: 'No idea how you manage to look this effortlessly adorable every single time.' },
      { id: 'ss-03', type: 'photo', title: 'Snap 03', date: 'Snaps spam', location: 'Saved forever', src: '/memories/snaps-spam/img-03.jpeg', aspect: 0.562, message: 'I definitely saved way more of your snaps than I ever admitted.' },
      { id: 'ss-04', type: 'photo', title: 'Snap 04', date: 'Snaps spam', location: 'Little updates', src: '/memories/snaps-spam/img-04.jpeg', aspect: 0.562, message: 'The tiniest random updates from you always mean the world to me.' },
      { id: 'ss-05', type: 'photo', title: 'Snap 05', date: 'Snaps spam', location: 'Still obsessed', src: '/memories/snaps-spam/img-05.jpeg', aspect: 0.562, message: 'Honestly, please never stop spamming me. I love every single second of it.' },
      { id: 'ss-06', type: 'photo', title: 'Snap 06', date: 'Snaps spam', location: 'Favorite face', src: '/memories/snaps-spam/img-06.jpeg', aspect: 0.562, message: 'My camera roll is basically a shrine to your snap spam—zero regrets.' },
      { id: 'ss-07', type: 'video', title: 'Snap Video 01', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-07.mp4', aspect: 0.75, message: 'A little moving piece of my favorite person—still makes me smile immediately.' },
      { id: 'ss-08', type: 'video', title: 'Snap Video 02', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-08.mp4', aspect: 0.75, message: 'Could replay your random videos all day and never get tired of them.' },
      { id: 'ss-09', type: 'video', title: 'Snap Video 03', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-09.mp4', aspect: 0.75, message: 'Every little expression, every tiny laugh—kept right here inside my heart.' },
      { id: 'ss-10', type: 'video', title: 'Snap Video 04', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-10.mp4', aspect: 0.75, message: 'Thank you for turning boring days into something I couldn’t wait to open.' },
      { id: 'ss-11', type: 'video', title: 'Snap Video 05', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-11.mp4', aspect: 0.75, message: 'You really have no idea how happy your random clips make me.' },
      { id: 'ss-12', type: 'video', title: 'Snap Video 06', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-12.mp4', aspect: 0.75, message: 'Saved straight from my notifications into my forever room.' },
      { id: 'ss-13', type: 'video', title: 'Snap Video 07', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-13.mp4', aspect: 0.75, message: 'Pure sunshine packed inside a few seconds of video.' },
      { id: 'ss-14', type: 'video', title: 'Snap Video 08', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-14.mp4', aspect: 0.75, message: 'One of the many reasons my phone is always smiling back at me.' },
      { id: 'ss-15', type: 'video', title: 'Snap Video 09', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-15.mp4', aspect: 0.75, message: 'Even in chaos or half-asleep, you are effortlessly my favorite view.' },
      { id: 'ss-16', type: 'video', title: 'Snap Video 10', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-16.mp4', aspect: 0.75, message: 'Always send more—I am literally your biggest fan.' },
      { id: 'ss-17', type: 'video', title: 'Snap Video 11', date: 'Video snap', location: 'Hit play', src: '/memories/snaps-spam/vid-17.mp4', aspect: 0.75, message: 'Every snap spam is just another reminder of how lucky I am to have you. ❤️' },
    ]
  ),
  buildFloorRoom(
    1, 2, '03', 'First date', 'Butterflies, smiles & where it all became real',
    'Velvet Alcove', 'Still the best day my calendar ever held.',
    'velvet-cathedral', '/audio/ambient-room-4.wav',
    [
      { id: 'fd-01', type: 'photo', title: 'First Date 01', date: 'Our First Date', location: 'Day one', src: '/memories/first-date/img-01.jpeg', aspect: 0.562, message: 'Hearts beating way too fast, smiling way too much—and the start of everything real.' },
      { id: 'fd-02', type: 'photo', title: 'First Date 02', date: 'Our First Date', location: 'Pure butterflies', src: '/memories/first-date/img-02.jpeg', aspect: 0.562, message: 'I still remember how easy it suddenly felt the moment I saw you in person.' },
      { id: 'fd-03', type: 'photo', title: 'First Date 03', date: 'Our First Date', location: 'Timeless', src: '/memories/first-date/img-03.jpeg', aspect: 0.562, message: 'Every minute flew by so fast I secretly wished I could hit rewind right then.' },
      { id: 'fd-04', type: 'photo', title: 'First Date 04', date: 'Our First Date', location: 'Still glowing', src: '/memories/first-date/img-04.jpeg', aspect: 0.562, message: 'You looked so unreal that day—and somehow I get to keep looking at you forever.' },
      { id: 'fd-05', type: 'photo', title: 'First Date 05', date: 'Our First Date', location: 'Magic moment', src: '/memories/first-date/img-05.jpeg', aspect: 0.562, message: 'From nervous smiles to feeling like I had known you my whole life.' },
      { id: 'fd-06', type: 'photo', title: 'First Date 06', date: 'Our First Date', location: 'Kept close', src: '/memories/first-date/img-06.jpeg', aspect: 0.562, message: 'If I could frame a single feeling forever, it would be this exact day.' },
      { id: 'fd-07', type: 'photo', title: 'First Date 07', date: 'Our First Date', location: 'Core memory', src: '/memories/first-date/img-07.jpeg', aspect: 0.562, message: 'I walked home smiling like an idiot knowing something unforgettable had just begun.' },
      { id: 'fd-08', type: 'photo', title: 'First Date 08', date: 'Our First Date', location: 'My favorite day', src: '/memories/first-date/img-08.jpeg', aspect: 0.562, message: 'First date, first spark, and still the sweetest chapter in my whole story.' },
      { id: 'fd-09', type: 'video', title: 'First Date Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/first-date/vid-09.mp4', aspect: 0.75, message: 'Seeing this move again takes me straight back to those first-date butterflies.' },
      { id: 'fd-10', type: 'video', title: 'First Date Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/first-date/vid-10.mp4', aspect: 0.75, message: 'Still remember every tiny second of laughing with you that day.' },
      { id: 'fd-11', type: 'video', title: 'First Date Clip 03', date: 'Video memory', location: 'Hit play', src: '/memories/first-date/vid-11.mp4', aspect: 0.75, message: 'The day we stopped just texting and started making real memories together. ❤️' },
    ]
  ),
  buildFloorRoom(
    1, 3, '04', 'Video call yappings', 'Hours on screen, endless stories & goofy faces',
    'Rose Atrium', 'Proof that distance never stops us from yapping all night.',
    'sunlit-baroque', '/audio/ambient-room-2.wav',
    [
      { id: 'vcy-01', type: 'photo', title: 'Yapping Call 01', date: 'Video call', location: 'Screen glow', src: '/memories/video-call-yappings/img-01.jpeg', aspect: 0.5, message: 'Five-minute calls somehow always turn into three hours of nonstop yapping.' },
      { id: 'vcy-02', type: 'photo', title: 'Yapping Call 02', date: 'Video call', location: 'Late night', src: '/memories/video-call-yappings/img-02.jpeg', aspect: 0.5, message: 'Even through a tiny phone screen, seeing your face instantly calms everything down.' },
      { id: 'vcy-03', type: 'photo', title: 'Yapping Call 03', date: 'Video call', location: 'Mid-story', src: '/memories/video-call-yappings/img-03.jpeg', aspect: 0.5, message: 'My favorite podcast is literally just you telling me about your entire day.' },
      { id: 'vcy-04', type: 'photo', title: 'Yapping Call 04', date: 'Video call', location: 'Full chaos', src: '/memories/video-call-yappings/img-04.jpeg', aspect: 0.5, message: 'Caught mid-expression on a screenshot—still the cutest frame on my phone.' },
      { id: 'vcy-05', type: 'photo', title: 'Yapping Call 05', date: 'Video call', location: 'Zero sleep', src: '/memories/video-call-yappings/img-05.jpeg', aspect: 0.5, message: 'Both half-asleep, still refusing to be the first one to hang up.' },
      { id: 'vcy-06', type: 'photo', title: 'Yapping Call 06', date: 'Video call', location: 'Pure comfort', src: '/memories/video-call-yappings/img-06.jpeg', aspect: 0.5, message: 'Some of my happiest evenings happened with earphones in and you on screen.' },
      { id: 'vcy-07', type: 'photo', title: 'Yapping Call 07', date: 'Video call', location: 'Screenshot club', src: '/memories/video-call-yappings/img-07.jpeg', aspect: 0.5, message: 'Yes, I definitely screenshot our calls way too much. No, I will never stop.' },
      { id: 'vcy-08', type: 'photo', title: 'Yapping Call 08', date: 'Video call', location: 'Gossip hour', src: '/memories/video-call-yappings/img-08.jpeg', aspect: 0.46, message: 'Best tea, best jokes, best late-night debates—all right here.' },
      { id: 'vcy-09', type: 'photo', title: 'Yapping Call 09', date: 'Video call', location: 'Smiles on call', src: '/memories/video-call-yappings/img-09.jpeg', aspect: 0.5, message: 'Distance feels ridiculously small whenever you are talking and laughing.' },
      { id: 'vcy-10', type: 'photo', title: 'Yapping Call 10', date: 'Video call', location: 'Endless talk', src: '/memories/video-call-yappings/img-10.jpeg', aspect: 0.46, message: 'I could listen to you yap about literally anything for hours and stay smiling.' },
      { id: 'vcy-11', type: 'photo', title: 'Yapping Call 11', date: 'Video call', location: 'Favorite habit', src: '/memories/video-call-yappings/img-11.jpeg', aspect: 0.46, message: 'Never underestimate how much these silly calls mean to me.' },
      { id: 'vcy-12', type: 'photo', title: 'Muted & Cute 01', date: '11:00 PM', location: 'Classic call energy', src: '/memories/video-call-yappings/img-12.jpg', aspect: 0.5, message: 'Fixing your hair on mute while I lie there grinning at the screen—iconic us.' },
      { id: 'vcy-13', type: 'photo', title: 'Thinking Face 02', date: '11:01 PM', location: 'Pure mood', src: '/memories/video-call-yappings/img-13.jpg', aspect: 0.5, message: 'The glasses, the earphones, the pose—you somehow stay adorable even when judging me.' },
      { id: 'vcy-14', type: 'photo', title: 'Goofy Forever 03', date: '11:01 PM', location: 'Best screenshot', src: '/memories/video-call-yappings/img-14.jpg', aspect: 0.5, message: 'Saved straight into my heart forever. Never stop being this effortlessly funny. ❤️' },
    ]
  ),

  // ========================================================================
  // FLOOR 2 — THE SUNLIT GALLERY (4 Rooms: 05–08)
  // ========================================================================
  buildFloorRoom(
    2, 0, '05', 'Marine vibes', 'Sea breeze, golden waves & peaceful memories',
    'Ocean Breeze Alcove', 'Salt air, bright skies, and feeling completely free together.',
    'celestial-compass', '/audio/ambient-room-3.wav',
    [
      { id: 'mv-01', type: 'photo', title: 'Marine Vibe 01', date: 'Marine vibes', location: 'By the water', src: '/memories/marine-vibes/img-01.jpeg', aspect: 0.748, message: 'Salt air, good company, and the calmest feeling in the whole world.' },
      { id: 'mv-02', type: 'photo', title: 'Marine Vibe 02', date: 'Marine vibes', location: 'Breeze & light', src: '/memories/marine-vibes/img-02.jpeg', aspect: 0.748, message: 'Every frame feels like breathing in cool evening sea air.' },
      { id: 'mv-03', type: 'photo', title: 'Marine Vibe 03', date: 'Marine vibes', location: 'Golden coast', src: '/memories/marine-vibes/img-03.jpeg', aspect: 0.748, message: 'The view was unreal—and still, you stole the whole spotlight.' },
      { id: 'mv-04', type: 'photo', title: 'Marine Vibe 04', date: 'Marine vibes', location: 'Wave watch', src: '/memories/marine-vibes/img-04.jpeg', aspect: 0.748, message: 'No rush, no noise—just the waves and my favorite person.' },
      { id: 'mv-05', type: 'photo', title: 'Marine Vibe 05', date: 'Marine vibes', location: 'Pure peace', src: '/memories/marine-vibes/img-05.jpeg', aspect: 0.748, message: 'If peace had a color, it would look just like this sky with you.' },
      { id: 'mv-06', type: 'photo', title: 'Marine Vibe 06', date: 'Marine vibes', location: 'Core memory', src: '/memories/marine-vibes/img-06.jpeg', aspect: 0.748, message: 'Time hits pause whenever we sit by the water together.' },
      { id: 'mv-07', type: 'photo', title: 'Marine Vibe 07', date: 'Marine vibes', location: 'Evening glow', src: '/memories/marine-vibes/img-07.jpeg', aspect: 0.748, message: 'Sea breeze in the air and the warmest smiles on our faces.' },
      { id: 'mv-08', type: 'photo', title: 'Marine Vibe 08', date: 'Marine vibes', location: 'Timeless view', src: '/memories/marine-vibes/img-08.jpeg', aspect: 0.748, message: 'Forever chasing more breezy afternoons just like this one.' },
      { id: 'mv-09', type: 'photo', title: 'Marine Vibe 09', date: 'Marine vibes', location: 'Wide horizon', src: '/memories/marine-vibes/img-09.jpeg', aspect: 1.336, message: 'A sky this wide still feels tiny compared to how lucky I feel with you.' },
      { id: 'mv-10', type: 'photo', title: 'Marine Vibe 10', date: 'Marine vibes', location: 'Coastal calm', src: '/memories/marine-vibes/img-10.jpeg', aspect: 1.336, message: 'Every ripple of light kept safe inside this little ocean wing.' },
      { id: 'mv-11', type: 'photo', title: 'Marine Vibe 11', date: 'Marine vibes', location: 'Blue hour', src: '/memories/marine-vibes/img-11.jpeg', aspect: 0.748, message: 'Just watching the light fade slowly across the horizon beside you.' },
      { id: 'mv-12', type: 'photo', title: 'Marine Vibe 12', date: 'Marine vibes', location: 'Postcard frame', src: '/memories/marine-vibes/img-12.jpeg', aspect: 1.336, message: 'Looks straight out of a movie—and somehow it is our real life.' },
      { id: 'mv-13', type: 'photo', title: 'Marine Vibe 13', date: 'Marine vibes', location: 'Ocean breeze', src: '/memories/marine-vibes/img-13.jpeg', aspect: 1.336, message: 'Nothing clears my mind faster than this view and your laugh.' },
      { id: 'mv-14', type: 'photo', title: 'Marine Vibe 14', date: 'Marine vibes', location: 'Saved forever', src: '/memories/marine-vibes/img-14.jpeg', aspect: 0.748, message: 'Keeping every tiny second of this day locked right here.' },
      { id: 'mv-15', type: 'photo', title: 'Marine Vibe 15', date: 'Marine vibes', location: 'Golden dusk', src: '/memories/marine-vibes/img-15.jpeg', aspect: 0.748, message: 'Even the sunset looked softer next to your smile.' },
      { id: 'mv-16', type: 'photo', title: 'Marine Vibe 16', date: 'Marine vibes', location: 'Open sky', src: '/memories/marine-vibes/img-16.jpeg', aspect: 1.336, message: 'Here is to a hundred more drives and evenings by the sea.' },
      { id: 'mv-17', type: 'photo', title: 'Marine Vibe 17', date: 'Marine vibes', location: 'Gentle tide', src: '/memories/marine-vibes/img-17.jpeg', aspect: 0.748, message: 'My heart always feels lighter whenever we are right here.' },
      { id: 'mv-18', type: 'photo', title: 'Marine Vibe 18', date: 'Marine vibes', location: 'Shoreline', src: '/memories/marine-vibes/img-18.jpeg', aspect: 1.336, message: 'Every quiet minute with you is my favorite destination.' },
      { id: 'mv-19', type: 'photo', title: 'Marine Vibe 19', date: 'Marine vibes', location: 'Horizon glow', src: '/memories/marine-vibes/img-19.jpeg', aspect: 1.336, message: 'Soft clouds, bright water, and memories I never want to forget.' },
      { id: 'mv-20', type: 'photo', title: 'Marine Vibe 20', date: 'Marine vibes', location: 'Breezy joy', src: '/memories/marine-vibes/img-20.jpeg', aspect: 0.748, message: 'Every photo brings back the exact warmth of that evening.' },
      { id: 'mv-21', type: 'photo', title: 'Marine Vibe 21', date: 'Marine vibes', location: 'Marine magic', src: '/memories/marine-vibes/img-21.jpeg', aspect: 0.748, message: 'Pure marine serenity wrapped up in our favorite smiles.' },
      { id: 'mv-22', type: 'photo', title: 'Marine Vibe 22', date: 'Marine vibes', location: 'Evening air', src: '/memories/marine-vibes/img-22.jpeg', aspect: 0.748, message: 'One of those days you wish would never turn to tomorrow.' },
      { id: 'mv-23', type: 'photo', title: 'Marine Vibe 23', date: 'Marine vibes', location: 'Golden calm', src: '/memories/marine-vibes/img-23.jpeg', aspect: 0.748, message: 'Always grateful we get to keep making memories like these.' },
      { id: 'mv-24', type: 'photo', title: 'Marine Vibe 24', date: 'Marine vibes', location: 'Peaceful heart', src: '/memories/marine-vibes/img-24.jpeg', aspect: 0.748, message: 'Every calm ripple ends right where you feel like home.' },
      { id: 'mv-25', type: 'video', title: 'Marine Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/marine-vibes/vid-25.mp4', aspect: 0.75, message: 'Hit play and feel that ocean breeze all over again.' },
      { id: 'mv-26', type: 'video', title: 'Marine Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/marine-vibes/vid-26.mp4', aspect: 0.75, message: 'Waves moving, sky glowing, and us right there inside the moment. ❤️' },
    ]
  ),
  buildFloorRoom(
    2, 1, '06', "Meri jaan in Mumbai's jaan", 'City lights, golden warmth & unforgettable magic',
    'The Sunlit Atrium', 'Mumbai feels brighter, warmer, and completely yours.',
    'sunlit-baroque', '/audio/ambient-room-2.wav',
    [
      { id: 'mj-01', type: 'photo', title: 'Mumbai Moment 01', date: "Mumbai's jaan", location: 'Maximum City', src: '/memories/mumbai-jaan/img-01.jpeg', aspect: 1.333, message: 'A whole city that never sleeps, and somehow you are still my favorite view in it.' },
      { id: 'mj-02', type: 'photo', title: 'Mumbai Moment 02', date: "Mumbai's jaan", location: 'Golden frame', src: '/memories/mumbai-jaan/img-02.jpeg', aspect: 0.75, message: 'Every street, every breeze, every frame shines a little softer when you are in it.' },
      { id: 'mj-03', type: 'photo', title: 'Mumbai Moment 03', date: "Mumbai's jaan", location: 'Pure warmth', src: '/memories/mumbai-jaan/img-03.jpeg', aspect: 0.75, message: 'Meri jaan turning the heart of Mumbai into pure poetry.' },
      { id: 'mj-04', type: 'photo', title: 'Mumbai Moment 04', date: "Mumbai's jaan", location: 'City glow', src: '/memories/mumbai-jaan/img-04.jpeg', aspect: 0.75, message: 'Between the rush and the lights, finding stillness right beside you.' },
      { id: 'mj-05', type: 'photo', title: 'Mumbai Moment 05', date: "Mumbai's jaan", location: 'Wide view', src: '/memories/mumbai-jaan/img-05.jpeg', aspect: 1.333, message: 'Just a city full of dreams—and my favorite dream standing right here.' },
      { id: 'mj-06', type: 'photo', title: 'Mumbai Moment 06', date: "Mumbai's jaan", location: 'Golden vibe', src: '/memories/mumbai-jaan/img-06.jpeg', aspect: 0.75, message: 'Even Mumbai’s chaos turns romantic the moment you step into the frame.' },
      { id: 'mj-07', type: 'photo', title: 'Mumbai Moment 07', date: "Mumbai's jaan", location: 'Kept close', src: '/memories/mumbai-jaan/img-07.jpeg', aspect: 0.75, message: 'Saving every single second of you glowing in this city.' },
      { id: 'mj-08', type: 'photo', title: 'Mumbai Moment 08', date: "Mumbai's jaan", location: 'Effortless', src: '/memories/mumbai-jaan/img-08.jpeg', aspect: 0.666, message: 'Somehow you steal the whole spotlight without even trying.' },
      { id: 'mj-09', type: 'photo', title: 'Mumbai Moment 09', date: "Mumbai's jaan", location: 'Cinema frame', src: '/memories/mumbai-jaan/img-09.jpeg', aspect: 0.666, message: 'Looks straight out of a Bollywood sunset scene—only better because it’s real.' },
      { id: 'mj-10', type: 'photo', title: 'Mumbai Moment 10', date: "Mumbai's jaan", location: 'Always glowing', src: '/memories/mumbai-jaan/img-10.jpeg', aspect: 0.666, message: 'That smile could light up the entire skyline all by itself.' },
      { id: 'mj-11', type: 'photo', title: 'Mumbai Moment 11', date: "Mumbai's jaan", location: 'Timeless', src: '/memories/mumbai-jaan/img-11.jpeg', aspect: 1.333, message: 'One of those wide frames I want framed on every wall of my memory.' },
      { id: 'mj-12', type: 'photo', title: 'Mumbai Moment 12', date: "Mumbai's jaan", location: 'Postcard perfect', src: '/memories/mumbai-jaan/img-12.jpeg', aspect: 1.501, message: 'Proof that home isn’t a city on a map—it’s wherever meri jaan smiles.' },
      { id: 'mj-13', type: 'video', title: 'Mumbai Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/mumbai-jaan/vid-13.mp4', aspect: 0.75, message: 'Hit play and step straight back into that golden Mumbai energy.' },
      { id: 'mj-14', type: 'video', title: 'Mumbai Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/mumbai-jaan/vid-14.mp4', aspect: 0.75, message: 'Meri jaan in Mumbai’s jaan—kept glowing forever inside Floor 2. ❤️' },
    ]
  ),
  buildFloorRoom(
    2, 2, '07', 'Her birthday', 'Candles, wishes & celebrating my favorite person',
    'Honeyed Terrace', 'The brightest day of the year—the day you arrived.',
    'blush-arch', '/audio/ambient-room-1.wav',
    [
      { id: 'hb-01', type: 'photo', title: 'Birthday Glow 01', date: 'Her birthday', location: 'Special day', src: '/memories/her-birthday/img-01.jpeg', aspect: 0.666, message: 'Celebrating you felt like celebrating everything good that ever entered my life.' },
      { id: 'hb-02', type: 'photo', title: 'Birthday Glow 02', date: 'Her birthday', location: 'Pure magic', src: '/memories/her-birthday/img-02.jpeg', aspect: 0.666, message: 'Every wish I made for you was just more laughter, peace, and endless bright days.' },
      { id: 'hb-03', type: 'photo', title: 'Birthday Glow 03', date: 'Her birthday', location: 'All smiles', src: '/memories/her-birthday/img-03.jpeg', aspect: 0.562, message: 'Still obsessed with how genuinely happy you looked all day long.' },
      { id: 'hb-04', type: 'photo', title: 'Birthday Glow 04', date: 'Her birthday', location: 'Golden girl', src: '/memories/her-birthday/img-04.jpeg', aspect: 0.666, message: 'Thank you for being born—the whole world genuinely got softer the day you did.' },
      { id: 'hb-05', type: 'photo', title: 'Birthday Glow 05', date: 'Her birthday', location: 'Core memory', src: '/memories/her-birthday/img-05.jpeg', aspect: 0.562, message: 'Every single frame from your birthday deserves its own glowing spotlight.' },
      { id: 'hb-06', type: 'photo', title: 'Birthday Glow 06', date: 'Her birthday', location: 'Sweetest smile', src: '/memories/her-birthday/img-06.jpeg', aspect: 0.562, message: 'Here is to celebrating a hundred more birthdays right by your side.' },
      { id: 'hb-07', type: 'photo', title: 'Birthday Glow 07', date: 'Her birthday', location: 'Forever bright', src: '/memories/her-birthday/img-07.jpeg', aspect: 0.666, message: 'No cake or candle could ever shine brighter than your smile right here.' },
      { id: 'hb-08', type: 'photo', title: 'Birthday Glow 08', date: 'Her birthday', location: 'Best day', src: '/memories/her-birthday/img-08.jpeg', aspect: 0.562, message: 'Keeping this entire day locked inside my heart forever.' },
      { id: 'hb-09', type: 'video', title: 'Birthday Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/her-birthday/vid-09.mp4', aspect: 0.75, message: 'Hit play and relive every laugh and sparkle from your special day.' },
      { id: 'hb-10', type: 'video', title: 'Birthday Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/her-birthday/vid-10.mp4', aspect: 0.75, message: 'Watching you glow on your birthday will never stop making my heart full.' },
      { id: 'hb-11', type: 'video', title: 'Birthday Clip 03', date: 'Video memory', location: 'Hit play', src: '/memories/her-birthday/vid-11.mp4', aspect: 0.75, message: 'Happy birthday every single day in my heart. I love you endlessly. ❤️' },
    ]
  ),
  buildFloorRoom(
    2, 3, '08', 'Boiling Point', 'Pure fire, unstoppable confidence & jaws on the floor',
    'Amber Pavilion', 'Handle with care — this room is seriously too hot to cool down.',
    'velvet-cathedral', '/audio/ambient-room-4.wav',
    [
      { id: 'bp-01', type: 'photo', title: 'Boiling Point 01', date: 'Boiling Point', location: 'Pure heat', src: '/memories/boiling-point/img-01.jpeg', aspect: 0.635, message: 'Walking into the room like you own the entire temperature gauge.' },
      { id: 'bp-02', type: 'photo', title: 'Boiling Point 02', date: 'Boiling Point', location: 'Unfairly stunning', src: '/memories/boiling-point/img-02.jpeg', aspect: 1.333, message: 'Honestly, how is anyone supposed to look away when you glow like this?' },
      { id: 'bp-03', type: 'photo', title: 'Boiling Point 03', date: 'Boiling Point', location: 'Cinema mode', src: '/memories/boiling-point/img-03.jpeg', aspect: 1.778, message: 'Wide-screen perfection—straight out of a golden-hour dream.' },
      { id: 'bp-04', type: 'photo', title: 'Boiling Point 04', date: 'Boiling Point', location: 'On fire', src: '/memories/boiling-point/img-04.jpeg', aspect: 0.75, message: 'Confidence levels completely off the charts—and I am so here for it.' },
      { id: 'bp-05', type: 'photo', title: 'Boiling Point 05', date: 'Boiling Point', location: 'Showstopper', src: '/memories/boiling-point/img-05.jpeg', aspect: 1.333, message: 'Literally turned up the heat on the entire room just by showing up.' },
      { id: 'bp-06', type: 'photo', title: 'Boiling Point 06', date: 'Boiling Point', location: '10/10 energy', src: '/memories/boiling-point/img-06.jpeg', aspect: 0.749, message: 'My brain forgets how to form complete sentences every time I open this one.' },
      { id: 'bp-07', type: 'photo', title: 'Boiling Point 07', date: 'Boiling Point', location: 'Too iconic', src: '/memories/boiling-point/img-07.jpeg', aspect: 0.808, message: 'Absolute main-character energy—and somehow you are all mine.' },
      { id: 'bp-08', type: 'photo', title: 'Boiling Point 08', date: 'Boiling Point', location: 'Pure spark', src: '/memories/boiling-point/img-08.jpeg', aspect: 0.961, message: 'Every glance in this frame carries a thousand sparks.' },
      { id: 'bp-09', type: 'photo', title: 'Boiling Point 09', date: 'Boiling Point', location: 'Golden flame', src: '/memories/boiling-point/img-09.jpeg', aspect: 0.75, message: 'Warning: staring at this photo too long may cause instant blushing.' },
      { id: 'bp-10', type: 'photo', title: 'Boiling Point 10', date: 'Boiling Point', location: 'Effortless', src: '/memories/boiling-point/img-10.jpeg', aspect: 0.774, message: 'Not even trying and still completely stealing every single heartbeat.' },
      { id: 'bp-11', type: 'photo', title: 'Boiling Point 11', date: 'Boiling Point', location: 'Iconic look', src: '/memories/boiling-point/img-11.jpeg', aspect: 0.75, message: 'Saved straight to the hall of fame of my absolute favorite photos of you.' },
      { id: 'bp-12', type: 'photo', title: 'Boiling Point 12', date: 'Boiling Point', location: 'Radiant', src: '/memories/boiling-point/img-12.jpeg', aspect: 0.75, message: 'Fire, grace, and all my favorite chaos wrapped into one frame.' },
      { id: 'bp-13', type: 'photo', title: 'Boiling Point 13', date: 'Boiling Point', location: 'Breathless', src: '/memories/boiling-point/img-13.jpeg', aspect: 0.55, message: 'Every time I think you peaked, you drop another frame like this.' },
      { id: 'bp-14', type: 'photo', title: 'Boiling Point 14', date: 'Boiling Point', location: 'Peak aura', src: '/memories/boiling-point/img-14.jpeg', aspect: 0.562, message: 'Aura so bright it honestly deserves its own floor in this heart.' },
      { id: 'bp-15', type: 'photo', title: 'Boiling Point 15', date: 'Boiling Point', location: 'Head-turner', src: '/memories/boiling-point/img-15.jpeg', aspect: 0.562, message: 'No thermostat on earth could ever handle this frame.' },
      { id: 'bp-16', type: 'photo', title: 'Boiling Point 16', date: 'Boiling Point', location: 'Unreal', src: '/memories/boiling-point/img-16.jpeg', aspect: 0.562, message: 'Still wondering how I got this insanely lucky in one lifetime.' },
      { id: 'bp-17', type: 'photo', title: 'Boiling Point 17', date: 'Boiling Point', location: 'All eyes', src: '/memories/boiling-point/img-17.jpeg', aspect: 0.562, message: 'All the gold on this floor still can’t outshine this moment.' },
      { id: 'bp-18', type: 'photo', title: 'Boiling Point 18', date: 'Boiling Point', location: 'Pure magic', src: '/memories/boiling-point/img-18.jpeg', aspect: 0.562, message: 'You didn’t just raise the bar—you melted it completely.' },
      { id: 'bp-19', type: 'photo', title: 'Boiling Point 19', date: 'Boiling Point', location: 'Obsessed', src: '/memories/boiling-point/img-19.jpeg', aspect: 0.562, message: 'Forever your #1 fan cheering loudly at every single click.' },
      { id: 'bp-20', type: 'photo', title: 'Boiling Point 20', date: 'Boiling Point', location: 'Hall of fame', src: '/memories/boiling-point/img-20.jpeg', aspect: 0.667, message: 'Ending the photo wall at peak temperature—pure perfection.' },
      { id: 'bp-21', type: 'video', title: 'Boiling Point Clip', date: 'Video memory', location: 'Hit play', src: '/memories/boiling-point/vid-21.mp4', aspect: 0.75, message: 'Hit play and watch the temperature spike right off the screen. ❤️' },
    ]
  ),

  // ========================================================================
  // FLOOR 3 — STARLIGHT MEZZANINE (4 Rooms: 09–12)
  // ========================================================================
  buildFloorRoom(
    3, 0, '09', 'Melting Point', 'All the soft, dreamy moments that melt my whole heart',
    'Warm Hearth Gallery', 'Pure gentle warmth for my heart.',
    'velvet-cathedral', '/audio/ambient-room-4.wav',
    [
      { id: 'mp-01', type: 'photo', title: 'Melting Point 01', date: 'Melting Point', location: 'Softest smile', src: '/memories/melting-point/img-01.jpeg', aspect: 0.596, message: 'One tiny look like this and my entire heart turns straight into a puddle.' },
      { id: 'mp-02', type: 'photo', title: 'Melting Point 02', date: 'Melting Point', location: 'Pure warmth', src: '/memories/melting-point/img-02.jpeg', aspect: 0.721, message: 'All my tough-guy walls vanish in half a second whenever you look like this.' },
      { id: 'mp-03', type: 'photo', title: 'Melting Point 03', date: 'Melting Point', location: 'Heart-melter', src: '/memories/melting-point/img-03.jpeg', aspect: 0.67, message: 'If sweetness had a photograph, it would look exactly like you right here.' },
      { id: 'mp-04', type: 'photo', title: 'Melting Point 04', date: 'Melting Point', location: 'So precious', src: '/memories/melting-point/img-04.jpeg', aspect: 0.5, message: 'Instant softness—I could stare at this one for hours without blinking.' },
      { id: 'mp-05', type: 'photo', title: 'Melting Point 05', date: 'Melting Point', location: 'Gentle glow', src: '/memories/melting-point/img-05.jpeg', aspect: 0.562, message: 'Everything feels warm, safe, and gentle the moment I see this.' },
      { id: 'mp-06', type: 'photo', title: 'Melting Point 06', date: 'Melting Point', location: 'Favorite view', src: '/memories/melting-point/img-06.jpeg', aspect: 0.75, message: 'Quietly making me fall in love all over again every single day.' },
      { id: 'mp-07', type: 'photo', title: 'Melting Point 07', date: 'Melting Point', location: 'Pure peace', src: '/memories/melting-point/img-07.jpeg', aspect: 0.75, message: 'Soft eyes, warm soul, and zero doubt in my heart about us.' },
      { id: 'mp-08', type: 'photo', title: 'Melting Point 08', date: 'Melting Point', location: 'Too cute', src: '/memories/melting-point/img-08.jpeg', aspect: 0.75, message: 'How can someone be both my biggest crush and my calmest safe space?' },
      { id: 'mp-09', type: 'photo', title: 'Melting Point 09', date: 'Melting Point', location: 'Kept close', src: '/memories/melting-point/img-09.jpeg', aspect: 0.75, message: 'This frame lives completely rent-free inside my happiest thoughts.' },
      { id: 'mp-10', type: 'photo', title: 'Melting Point 10', date: 'Melting Point', location: 'Warm honey', src: '/memories/melting-point/img-10.jpeg', aspect: 0.75, message: 'Golden warmth poured directly into a single unforgettable picture.' },
      { id: 'mp-11', type: 'photo', title: 'Melting Point 11', date: 'Melting Point', location: 'Panorama of love', src: '/memories/melting-point/img-11.jpeg', aspect: 2.897, message: 'A whole wide panorama of why my heart completely melts for you.' },
      { id: 'mp-12', type: 'photo', title: 'Melting Point 12', date: 'Melting Point', location: 'Sweetest aura', src: '/memories/melting-point/img-12.jpeg', aspect: 0.562, message: 'The kind of photo that makes you pause and just whisper "wow."' },
      { id: 'mp-13', type: 'photo', title: 'Melting Point 13', date: 'Melting Point', location: 'Timeless', src: '/memories/melting-point/img-13.jpeg', aspect: 0.562, message: 'Always soft, always genuine, always impossible not to adore.' },
      { id: 'mp-14', type: 'photo', title: 'Melting Point 14', date: 'Melting Point', location: 'Pure comfort', src: '/memories/melting-point/img-14.jpeg', aspect: 0.562, message: 'Whenever I miss you, frames like this bring me right back to you.' },
      { id: 'mp-15', type: 'photo', title: 'Melting Point 15', date: 'Melting Point', location: 'My weakness', src: '/memories/melting-point/img-15.jpeg', aspect: 0.75, message: 'My entire heart surrendered to you a hundred times over right here.' },
      { id: 'mp-16', type: 'photo', title: 'Melting Point 16', date: 'Melting Point', location: 'Angel energy', src: '/memories/melting-point/img-16.jpeg', aspect: 0.562, message: 'So effortlessly sweet it almost feels unfair.' },
      { id: 'mp-17', type: 'photo', title: 'Melting Point 17', date: 'Melting Point', location: 'Golden calm', src: '/memories/melting-point/img-17.jpeg', aspect: 0.562, message: 'The warmth in your eyes could melt winter right into spring.' },
      { id: 'mp-18', type: 'photo', title: 'Melting Point 18', date: 'Melting Point', location: 'Held tight', src: '/memories/melting-point/img-18.jpeg', aspect: 0.562, message: 'Keeping every soft little expression tucked safe forever.' },
      { id: 'mp-19', type: 'photo', title: 'Melting Point 19', date: 'Melting Point', location: 'Always you', src: '/memories/melting-point/img-19.jpeg', aspect: 0.607, message: 'I love the loud fire in you—and I adore this quiet softness even more.' },
      { id: 'mp-20', type: 'video', title: 'Melting Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/melting-point/vid-20.mp4', aspect: 0.75, message: 'Hit play and watch my heart melt in real time.' },
      { id: 'mp-21', type: 'video', title: 'Melting Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/melting-point/vid-21.mp4', aspect: 0.75, message: 'Literally impossible not to smile from ear to ear watching this.' },
      { id: 'mp-22', type: 'video', title: 'Melting Clip 03', date: 'Video memory', location: 'Hit play', src: '/memories/melting-point/vid-22.mp4', aspect: 0.75, message: 'Pure gentle joy packed into a few unforgettable seconds.' },
      { id: 'mp-23', type: 'video', title: 'Melting Clip 04', date: 'Video memory', location: 'Hit play', src: '/memories/melting-point/vid-23.mp4', aspect: 0.75, message: 'One of the sweetest little videos my heart has ever held.' },
      { id: 'mp-24', type: 'video', title: 'Melting Clip 05', date: 'Video memory', location: 'Hit play', src: '/memories/melting-point/vid-24.mp4', aspect: 0.75, message: 'You are my favorite soft place in the entire world. ❤️' },
    ]
  ),
  buildFloorRoom(
    3, 1, '10', 'My baby as baby', 'Tiny cheeks, pure innocence & the cutest throwback ever',
    'Radiance Hall', 'Even as the tiniest baby, you were already stealing hearts.',
    'pearl-sanctuary', '/audio/ambient-room-5.wav',
    [
      { id: 'bb-01', type: 'photo', title: 'Little Star 01', date: 'Baby throwback', location: 'Pure cuteness', src: '/memories/my-baby-as-baby/img-01.jpeg', aspect: 0.5, message: 'Wait—how were you literally THIS cute even before you knew me?!' },
      { id: 'bb-02', type: 'photo', title: 'Little Star 02', date: 'Baby throwback', location: 'Tiny cheeks', src: '/memories/my-baby-as-baby/img-02.jpeg', aspect: 0.5, message: 'Those tiny cheeks belong in a museum—no wonder I fell so hard for you.' },
      { id: 'bb-03', type: 'photo', title: 'Little Star 03', date: 'Baby throwback', location: 'Precious soul', src: '/memories/my-baby-as-baby/img-03.jpeg', aspect: 0.528, message: 'Sending a giant hug back in time to the sweetest little human ever.' },
      { id: 'bb-04', type: 'photo', title: 'Little Star 04', date: 'Baby throwback', location: 'Same sparkle', src: '/memories/my-baby-as-baby/img-04.jpeg', aspect: 0.562, message: 'You still have that exact same adorable sparkle in your eyes today.' },
      { id: 'bb-05', type: 'photo', title: 'Little Star 05', date: 'Baby throwback', location: 'Heart-stealer', src: '/memories/my-baby-as-baby/img-05.jpeg', aspect: 0.424, message: 'Proof that you have been effortlessly iconic since literally day one.' },
      { id: 'bb-06', type: 'photo', title: 'Little Star 06', date: 'Baby throwback', location: 'Golden childhood', src: '/memories/my-baby-as-baby/img-06.jpeg', aspect: 1.778, message: 'My baby as a baby—easily the softest, happiest room on this entire floor.' },
      { id: 'bb-07', type: 'photo', title: 'Little Star 07', date: 'Baby throwback', location: 'Always loved', src: '/memories/my-baby-as-baby/img-07.jpeg', aspect: 0.596, message: 'I love the woman you are today—and I adore the tiny baby you were right here. ❤️' },
    ]
  ),
  buildFloorRoom(
    3, 2, '11', 'Lonavala ki thandi', 'Misty hills, cool breeze & cozy warmth together',
    'Misty Hills Observatory', 'Cold mountain air, foggy views, and you making every moment feel warm.',
    'celestial-compass', '/audio/ambient-room-3.wav',
    [
      { id: 'lnv-01', type: 'photo', title: 'Lonavala 01', date: 'Lonavala ki thandi', location: 'Misty hills', src: '/memories/lonavala-ki-thandi/img-01.jpeg', aspect: 0.75, message: 'Cool hill breeze outside and the warmest feeling in my chest right next to you.' },
      { id: 'lnv-02', type: 'photo', title: 'Lonavala 02', date: 'Lonavala ki thandi', location: 'Chilly magic', src: '/memories/lonavala-ki-thandi/img-02.jpeg', aspect: 0.75, message: 'Lonavala ki thandi hits completely different when you have your favorite person beside you.' },
      { id: 'lnv-03', type: 'photo', title: 'Lonavala 03', date: 'Lonavala ki thandi', location: 'Hilltop calm', src: '/memories/lonavala-ki-thandi/img-03.jpeg', aspect: 0.75, message: 'Clouds drifting low, chilly air, and zero desire to leave this moment.' },
      { id: 'lnv-04', type: 'photo', title: 'Lonavala 04', date: 'Lonavala ki thandi', location: 'Core memory', src: '/memories/lonavala-ki-thandi/img-04.jpeg', aspect: 0.75, message: 'Every tiny second on this trip felt straight out of a cozy travel movie.' },
      { id: 'lnv-05', type: 'photo', title: 'Lonavala 05', date: 'Lonavala ki thandi', location: 'Pure vibe', src: '/memories/lonavala-ki-thandi/img-05.jpeg', aspect: 0.75, message: 'Still smiling just thinking about how peaceful and fun this whole getaway was.' },
      { id: 'lnv-06', type: 'photo', title: 'Lonavala 06', date: 'Lonavala ki thandi', location: 'Cold breeze', src: '/memories/lonavala-ki-thandi/img-06.jpeg', aspect: 0.75, message: 'Cold air on our faces, warm laughs all around us.' },
      { id: 'lnv-07', type: 'photo', title: 'Lonavala 07', date: 'Lonavala ki thandi', location: 'Wide view', src: '/memories/lonavala-ki-thandi/img-07.jpeg', aspect: 1.333, message: 'Green valleys, misty skies, and the best company anyone could ever ask for.' },
      { id: 'lnv-08', type: 'photo', title: 'Lonavala 08', date: 'Lonavala ki thandi', location: 'Scenic frame', src: '/memories/lonavala-ki-thandi/img-08.jpeg', aspect: 1.333, message: 'The views were unreal—yet somehow my favorite view stayed right beside me.' },
      { id: 'lnv-09', type: 'photo', title: 'Lonavala 09', date: 'Lonavala ki thandi', location: 'Mountain air', src: '/memories/lonavala-ki-thandi/img-09.jpeg', aspect: 1.333, message: 'Keeping every wide hillside postcard from this trip locked right here.' },
      { id: 'lnv-10', type: 'photo', title: 'Lonavala 10', date: 'Lonavala ki thandi', location: 'Golden chill', src: '/memories/lonavala-ki-thandi/img-10.jpeg', aspect: 1.333, message: 'Fresh air, open skies, and feeling completely present with you.' },
      { id: 'lnv-11', type: 'photo', title: 'Lonavala 11', date: 'Lonavala ki thandi', location: 'Postcard perfect', src: '/memories/lonavala-ki-thandi/img-11.jpeg', aspect: 1.333, message: 'If we could rewind one road trip right now, I’d pick this one in a heartbeat.' },
      { id: 'lnv-12', type: 'photo', title: 'Lonavala 12', date: 'Lonavala ki thandi', location: 'Hillside glow', src: '/memories/lonavala-ki-thandi/img-12.jpeg', aspect: 1.333, message: 'Nothing beats escaping the city rush into misty mountains together.' },
      { id: 'lnv-13', type: 'photo', title: 'Lonavala 13', date: 'Lonavala ki thandi', location: 'Cozy smiles', src: '/memories/lonavala-ki-thandi/img-13.jpeg', aspect: 0.749, message: 'All bundled up in good vibes and unforgettable laughs.' },
      { id: 'lnv-14', type: 'photo', title: 'Lonavala 14', date: 'Lonavala ki thandi', location: 'Saved forever', src: '/memories/lonavala-ki-thandi/img-14.jpeg', aspect: 0.75, message: 'One frame is all it takes to feel that cool Lonavala wind all over again.' },
      { id: 'lnv-15', type: 'photo', title: 'Lonavala 15', date: 'Lonavala ki thandi', location: 'Favorite trip', src: '/memories/lonavala-ki-thandi/img-15.jpeg', aspect: 0.75, message: 'Here is to a hundred more chilly escapes and mountain mornings with you.' },
      { id: 'lnv-16', type: 'video', title: 'Lonavala Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-16.mp4', aspect: 0.75, message: 'Hit play and feel the Lonavala breeze rush right back.' },
      { id: 'lnv-17', type: 'video', title: 'Lonavala Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-17.mp4', aspect: 0.75, message: 'Moving memories from our coldest, coziest trip together.' },
      { id: 'lnv-18', type: 'video', title: 'Lonavala Clip 03', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-18.mp4', aspect: 0.75, message: 'Misty hills, loud laughs, and pure happiness on tape.' },
      { id: 'lnv-19', type: 'video', title: 'Lonavala Clip 04', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-19.mp4', aspect: 0.75, message: 'Every second of this trip deserves to stay lit inside Floor 3.' },
      { id: 'lnv-20', type: 'video', title: 'Lonavala Clip 05', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-20.mp4', aspect: 0.75, message: 'Still makes me grin immediately every single time I hit play.' },
      { id: 'lnv-21', type: 'video', title: 'Lonavala Clip 06', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-21.mp4', aspect: 0.75, message: 'Already dreaming about our next hill-station escape.' },
      { id: 'lnv-22', type: 'video', title: 'Lonavala Clip 07', date: 'Video memory', location: 'Hit play', src: '/memories/lonavala-ki-thandi/vid-22.mp4', aspect: 0.75, message: 'Cold hills, warmest heart — Lonavala ki thandi kept forever. ❤️' },
    ]
  ),
  buildFloorRoom(
    3, 3, '12', 'Peeche Vali seat', 'Backseat stories, endless laughs & our own little world',
    'Backseat Sanctuary', 'Best seat in the house has always been right beside you.',
    'blush-arch', '/audio/ambient-room-1.wav',
    [
      { id: 'pvs-01', type: 'photo', title: 'Peeche Vali Seat 01', date: 'Backseat vibes', location: 'Our own world', src: '/memories/peeche-vali-seat/img-01.jpeg', aspect: 1.333, message: 'Somehow the backseat turns into the funniest, coziest place on earth with you.' },
      { id: 'pvs-02', type: 'photo', title: 'Peeche Vali Seat 02', date: 'Backseat vibes', location: 'Pure fun', src: '/memories/peeche-vali-seat/img-02.jpeg', aspect: 0.749, message: 'Inside jokes, leaning shoulders, and zero attention paid to anything else.' },
      { id: 'pvs-03', type: 'photo', title: 'Peeche Vali Seat 03', date: 'Backseat vibes', location: 'Golden laughs', src: '/memories/peeche-vali-seat/img-03.jpeg', aspect: 1.333, message: 'Best memories really do happen in the peeche vali seat.' },
      { id: 'pvs-04', type: 'photo', title: 'Peeche Vali Seat 04', date: 'Backseat vibes', location: 'Candid joy', src: '/memories/peeche-vali-seat/img-04.jpeg', aspect: 0.749, message: 'Caught laughing nonstop—basically the soundtrack of every ride with you.' },
      { id: 'pvs-05', type: 'photo', title: 'Peeche Vali Seat 05', date: 'Backseat vibes', location: 'Core memory', src: '/memories/peeche-vali-seat/img-05.jpeg', aspect: 0.749, message: 'Even ordinary drives feel like full-on road trips when we sit together.' },
      { id: 'pvs-06', type: 'photo', title: 'Peeche Vali Seat 06', date: 'Backseat vibes', location: 'Side by side', src: '/memories/peeche-vali-seat/img-06.jpeg', aspect: 1.333, message: 'My favorite VIP reservation will always be right next to you.' },
      { id: 'pvs-07', type: 'photo', title: 'Peeche Vali Seat 07', date: 'Backseat vibes', location: 'Full smiles', src: '/memories/peeche-vali-seat/img-07.jpeg', aspect: 1.333, message: 'Whole row buzzing with chaos and sweet memories.' },
      { id: 'pvs-08', type: 'photo', title: 'Peeche Vali Seat 08', date: 'Backseat vibes', location: 'Wide frame', src: '/memories/peeche-vali-seat/img-08.jpeg', aspect: 1.333, message: 'Wish I could keep every single ride paused right here.' },
      { id: 'pvs-09', type: 'photo', title: 'Peeche Vali Seat 09', date: 'Backseat vibes', location: 'Unfiltered us', src: '/memories/peeche-vali-seat/img-09.jpeg', aspect: 1.333, message: 'Zero posing needed—just pure natural happiness.' },
      { id: 'pvs-10', type: 'photo', title: 'Peeche Vali Seat 10', date: 'Backseat vibes', location: 'Good energy', src: '/memories/peeche-vali-seat/img-10.jpeg', aspect: 0.749, message: 'Another chapter of us quietly turning normal days into legends.' },
      { id: 'pvs-11', type: 'photo', title: 'Peeche Vali Seat 11', date: 'Backseat vibes', location: 'Always fun', src: '/memories/peeche-vali-seat/img-11.jpeg', aspect: 0.749, message: 'The kind of candid snap that immediately brings back the whole day.' },
      { id: 'pvs-12', type: 'photo', title: 'Peeche Vali Seat 12', date: 'Backseat vibes', location: 'Happy ride', src: '/memories/peeche-vali-seat/img-12.jpeg', aspect: 1.333, message: 'No matter where the road went, we already had the best seat.' },
      { id: 'pvs-13', type: 'photo', title: 'Peeche Vali Seat 13', date: 'Backseat vibes', location: 'Kept safe', src: '/memories/peeche-vali-seat/img-13.jpeg', aspect: 0.749, message: 'Every little glance and smirk saved right here forever.' },
      { id: 'pvs-14', type: 'photo', title: 'Peeche Vali Seat 14', date: 'Backseat vibes', location: 'Pure warmth', src: '/memories/peeche-vali-seat/img-14.jpeg', aspect: 0.749, message: 'Sitting close, laughing loud, and forgetting the clock exists.' },
      { id: 'pvs-15', type: 'photo', title: 'Peeche Vali Seat 15', date: 'Backseat vibes', location: 'Classic day', src: '/memories/peeche-vali-seat/img-15.jpeg', aspect: 1.333, message: 'Instant nostalgia every single time I open this one.' },
      { id: 'pvs-16', type: 'photo', title: 'Peeche Vali Seat 16', date: 'Backseat vibes', location: 'Best memories', src: '/memories/peeche-vali-seat/img-16.jpeg', aspect: 1.333, message: 'Proof that fun follows us literally everywhere we sit.' },
      { id: 'pvs-17', type: 'photo', title: 'Peeche Vali Seat 17', date: 'Backseat vibes', location: 'Sweet chaos', src: '/memories/peeche-vali-seat/img-17.jpeg', aspect: 0.749, message: 'Our tiny bubble of laughter away from the rest of the world.' },
      { id: 'pvs-18', type: 'photo', title: 'Peeche Vali Seat 18', date: 'Backseat vibes', location: 'Iconic crew', src: '/memories/peeche-vali-seat/img-18.jpeg', aspect: 0.749, message: 'Nobody ever had more fun in the back row than we did.' },
      { id: 'pvs-19', type: 'photo', title: 'Peeche Vali Seat 19', date: 'Backseat vibes', location: 'Favorite moment', src: '/memories/peeche-vali-seat/img-19.jpeg', aspect: 0.749, message: 'So grateful we have photos for every crazy little memory.' },
      { id: 'pvs-20', type: 'photo', title: 'Peeche Vali Seat 20', date: 'Backseat vibes', location: 'Timeless', src: '/memories/peeche-vali-seat/img-20.jpeg', aspect: 0.749, message: 'Saving every single smile from that unforgettable day.' },
      { id: 'pvs-21', type: 'photo', title: 'Peeche Vali Seat 21', date: 'Backseat vibes', location: 'Now ascend', src: '/memories/peeche-vali-seat/img-21.jpeg', aspect: 1.333, message: 'One more floor up waits the Grand Golden Room — go open that golden door. 👑' },
      { id: 'pvs-22', type: 'video', title: 'Peeche Vali Seat Clip 01', date: 'Video memory', location: 'Hit play', src: '/memories/peeche-vali-seat/vid-22.mp4', aspect: 0.75, message: 'Hit play and ride right back into that backseat energy.' },
      { id: 'pvs-23', type: 'video', title: 'Peeche Vali Seat Clip 02', date: 'Video memory', location: 'Hit play', src: '/memories/peeche-vali-seat/vid-23.mp4', aspect: 0.75, message: 'Every laugh still echoes straight off the screen. ❤️' },
    ]
  ),

  // ========================================================================
  // FLOOR 4 — THE GOLDEN CROWN (TOP FLOOR — HUGE GOLDEN ROOM & GOLDEN DOOR)
  // ========================================================================
  {
    id: 'golden-crown',
    number: 'GOLD',
    floor: 4,
    title: 'The Grand Golden Room',
    subtitle: 'My whole heart — crowned in eternal gold for you',
    atmosphereName: 'The Royal Golden Sanctuary',
    introLine: 'You made it to the very top of my heart. This grand hall is only yours.',
    audioSrc: '/audio/ambient-room-2.wav',
    doorStyle: 'royal-golden',
    isGrandGolden: true,
    doorPosition: [0, FLOOR_HEIGHT * 3, -14.8],
    doorRotationY: 0,
    theme: THEMES['royal-golden'],
    memories: [
      {
        id: 'gold-1',
        type: 'photo',
        title: 'My Favorite Chapter Is Us',
        date: 'Forever & Always',
        location: 'Crown of My Heart',
        src: '/images/happiness-rooftop.jpg',
        aspect: 4 / 3,
        message:
          'Everything below—every floor, every door, every laugh, every chaotic moment—led right here to the highest place inside my heart. You are the gold in every memory I have.',
      },
      {
        id: 'gold-2',
        type: 'photo',
        title: 'Every Promise, Every Tomorrow',
        date: 'From This Day On',
        location: 'Written in Gold',
        src: '/images/special-dinner.jpg',
        aspect: 4 / 3,
        message:
          'Thank you for being my peace, my adventure, my favorite laugh, and the most beautiful part of my life. I cannot wait to fill this grand hall with a thousand more years of us.',
      },
      {
        id: 'gold-3',
        type: 'photo',
        title: 'Beneath Every Sky, Always You',
        date: 'Timeless',
        location: 'My Forever Home',
        src: '/images/adventures-stars.jpg',
        aspect: 4 / 3,
        message:
          'No matter how tall the world grows or how far we wander, you will always hold the golden key to this room. I love you more than words could ever build. ❤️',
      },
      {
        id: 'gold-4',
        type: 'photo',
        title: 'Where Our Light Began',
        date: 'Golden Origin',
        location: 'Kept at the Altar',
        src: '/images/beginning-coffee.jpg',
        aspect: 4 / 3,
        message:
          'From two quiet smiles to a whole sanctuary inside my chest—thank you for walking into my life and turning it to gold.',
      },
      { id: 'gold-vid-01', type: 'video', title: 'Golden Video 01', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-01.mp4', aspect: 0.75, message: 'A golden moment worth replaying forever inside the top room of my heart.' },
      { id: 'gold-vid-02', type: 'video', title: 'Golden Video 02', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-02.mp4', aspect: 0.75, message: 'Hit play and let this memory shine all over again.' },
      { id: 'gold-vid-03', type: 'video', title: 'Golden Video 03', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-03.mp4', aspect: 0.75, message: 'One of the many reasons this grand golden hall belongs only to you.' },
      { id: 'gold-vid-04', type: 'video', title: 'Golden Video 04', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-04.mp4', aspect: 0.75, message: 'Every frame with you carries its own quiet magic.' },
      { id: 'gold-vid-05', type: 'video', title: 'Golden Video 05', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-05.mp4', aspect: 0.75, message: 'Saved at the very crown of my heart so it never fades.' },
      { id: 'gold-vid-06', type: 'video', title: 'Golden Video 06', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-06.mp4', aspect: 0.75, message: 'Still makes me smile the second I hit play.' },
      { id: 'gold-vid-07', type: 'video', title: 'Golden Video 07', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-07.mp4', aspect: 0.75, message: 'Pure warmth, laughter, and everything I adore about us.' },
      { id: 'gold-vid-08', type: 'video', title: 'Golden Video 08', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-08.mp4', aspect: 0.75, message: 'Kept safe beneath the golden dome forever.' },
      { id: 'gold-vid-09', type: 'video', title: 'Golden Video 09', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-09.mp4', aspect: 0.75, message: 'If memories had a glow, this one would be pure gold.' },
      { id: 'gold-vid-10', type: 'video', title: 'Golden Video 10', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-10.mp4', aspect: 0.75, message: 'Another tiny piece of forever captured on tape.' },
      { id: 'gold-vid-11', type: 'video', title: 'Golden Video 11', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-11.mp4', aspect: 0.75, message: 'Thank you for turning ordinary seconds into treasures.' },
      { id: 'gold-vid-12', type: 'video', title: 'Golden Video 12', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-12.mp4', aspect: 0.75, message: 'Forever my favorite person to make memories with.' },
      { id: 'gold-vid-13', type: 'video', title: 'Golden Video 13', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-13.mp4', aspect: 0.75, message: 'Every second here feels straight out of a dream.' },
      { id: 'gold-vid-14', type: 'video', title: 'Golden Video 14', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-14.mp4', aspect: 0.75, message: 'I could watch our moments on repeat for a lifetime.' },
      { id: 'gold-vid-15', type: 'video', title: 'Golden Video 15', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-15.mp4', aspect: 0.75, message: 'You make every chapter brighter just by being in it.' },
      { id: 'gold-vid-16', type: 'video', title: 'Golden Video 16', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-16.mp4', aspect: 0.75, message: 'Held close in the highest, warmest room inside my heart.' },
      { id: 'gold-vid-17', type: 'video', title: 'Golden Video 17', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-17.mp4', aspect: 0.75, message: 'A little reminder of how lucky I am to have you.' },
      { id: 'gold-vid-18', type: 'video', title: 'Golden Video 18', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-18.mp4', aspect: 0.75, message: 'Still glowing just as brightly as the day we filmed it.' },
      { id: 'gold-vid-19', type: 'video', title: 'Golden Video 19', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-19.mp4', aspect: 0.75, message: 'Unfiltered joy, wrapped in eternal gold.' },
      { id: 'gold-vid-20', type: 'video', title: 'Golden Video 20', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-20.mp4', aspect: 0.75, message: 'Hit play whenever you want to see my heart smile.' },
      { id: 'gold-vid-21', type: 'video', title: 'Golden Video 21', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-21.mp4', aspect: 0.75, message: 'Every little laugh in this clip means everything to me.' },
      { id: 'gold-vid-22', type: 'video', title: 'Golden Video 22', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-22.mp4', aspect: 0.75, message: 'Memories like this deserve their own golden spotlight.' },
      { id: 'gold-vid-23', type: 'video', title: 'Golden Video 23', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-23.mp4', aspect: 0.75, message: 'So grateful every single one of these moments belongs to us.' },
      { id: 'gold-vid-24', type: 'video', title: 'Golden Video 24', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-24.mp4', aspect: 0.75, message: 'Pure happiness, captured and kept forever.' },
      { id: 'gold-vid-25', type: 'video', title: 'Golden Video 25', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-25.mp4', aspect: 0.75, message: 'Halfway through this golden reel—and every frame is still my favorite.' },
      { id: 'gold-vid-26', type: 'video', title: 'Golden Video 26', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-26.mp4', aspect: 0.75, message: 'Timeless warmth saved right where it belongs.' },
      { id: 'gold-vid-27', type: 'video', title: 'Golden Video 27', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-27.mp4', aspect: 0.75, message: 'Nothing compares to real moments with my favorite person.' },
      { id: 'gold-vid-28', type: 'video', title: 'Golden Video 28', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-28.mp4', aspect: 0.75, message: 'Golden memories stacked high around the heart.' },
      { id: 'gold-vid-29', type: 'video', title: 'Golden Video 29', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-29.mp4', aspect: 0.75, message: 'Every glance, every smile—kept glowing right here.' },
      { id: 'gold-vid-30', type: 'video', title: 'Golden Video 30', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-30.mp4', aspect: 0.75, message: 'If I could bottle a feeling, it would sound just like this.' },
      { id: 'gold-vid-31', type: 'video', title: 'Golden Video 31', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-31.mp4', aspect: 0.75, message: 'Another priceless second I never want to lose.' },
      { id: 'gold-vid-32', type: 'video', title: 'Golden Video 32', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-32.mp4', aspect: 0.75, message: 'Proof that the best stories are the ones we live together.' },
      { id: 'gold-vid-33', type: 'video', title: 'Golden Video 33', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-33.mp4', aspect: 0.75, message: 'Always my favorite view in motion.' },
      { id: 'gold-vid-34', type: 'video', title: 'Golden Video 34', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-34.mp4', aspect: 0.75, message: 'Shining brighter than every chandelier in this sanctuary.' },
      { id: 'gold-vid-35', type: 'video', title: 'Golden Video 35', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-35.mp4', aspect: 0.75, message: 'Forever replaying our sweetest moments right here.' },
      { id: 'gold-vid-36', type: 'video', title: 'Golden Video 36', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-36.mp4', aspect: 0.75, message: 'Every frame feels like coming home.' },
      { id: 'gold-vid-37', type: 'video', title: 'Golden Video 37', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-37.mp4', aspect: 0.75, message: 'You turn every ordinary moment into cinema.' },
      { id: 'gold-vid-38', type: 'video', title: 'Golden Video 38', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-38.mp4', aspect: 0.75, message: 'Held gently at the very crown of my heart.' },
      { id: 'gold-vid-39', type: 'video', title: 'Golden Video 39', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-39.mp4', aspect: 0.75, message: 'One more reason I fall for you all over again every day.' },
      { id: 'gold-vid-40', type: 'video', title: 'Golden Video 40', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-40.mp4', aspect: 0.75, message: 'All the gold in the world still cannot outshine us.' },
      { id: 'gold-vid-41', type: 'video', title: 'Golden Video 41', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-41.mp4', aspect: 0.75, message: 'Pure joy, preserved frame by frame.' },
      { id: 'gold-vid-42', type: 'video', title: 'Golden Video 42', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-42.mp4', aspect: 0.75, message: 'My heart still skips a beat watching moments like this.' },
      { id: 'gold-vid-43', type: 'video', title: 'Golden Video 43', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-43.mp4', aspect: 0.75, message: 'Thank you for every laugh, spark, and memory you gave me.' },
      { id: 'gold-vid-44', type: 'video', title: 'Golden Video 44', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-44.mp4', aspect: 0.75, message: 'Locked forever inside the Golden Crown.' },
      { id: 'gold-vid-45', type: 'video', title: 'Golden Video 45', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-45.mp4', aspect: 0.75, message: 'Every second with you is truly golden.' },
      { id: 'gold-vid-46', type: 'video', title: 'Golden Video 46', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-46.mp4', aspect: 0.75, message: 'Always my favorite story to tell and rewatch.' },
      { id: 'gold-vid-47', type: 'video', title: 'Golden Video 47', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-47.mp4', aspect: 0.75, message: 'A quiet little treasure glowing right beside my heart.' },
      { id: 'gold-vid-48', type: 'video', title: 'Golden Video 48', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-48.mp4', aspect: 0.75, message: 'Still smiling like an idiot every single time I watch this.' },
      { id: 'gold-vid-49', type: 'video', title: 'Golden Video 49', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-49.mp4', aspect: 0.75, message: 'Here is to a thousand more golden videos waiting for us.' },
      { id: 'gold-vid-50', type: 'video', title: 'Golden Video 50', date: 'Video memory', location: 'Hit play', src: '/memories/golden-crown/vid-50.mp4', aspect: 0.75, message: 'Forever yours — at the very top of my heart. ❤️' },
    ],
  },
];

export function getRoomsByFloor(floor: number): MemoryRoom[] {
  return MEMORY_ROOMS.filter((r) => r.floor === floor);
}
