# Inside My Heart ❤️ — An Interactive 3D Memory Journey

An immersive, cinematic 3D romantic experience built with **React**, **Three.js / React Three Fiber**, **GSAP**, and real **HTML5 `<audio>`** soundscapes.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Replacing Placeholder Photos, Videos & Messages

All rooms, memories, dates, locations, and personal love notes live in a **single easy-to-edit file**:

- **[`src/data/memories.ts`](src/data/memories.ts)**

### 1. Add Your Own Photos
1. Place your photos inside `public/images/` (JPG, PNG, or WebP — ~1200–1800px wide looks crispest).
2. Update the `src` field of any memory item in `src/data/memories.ts`:
   ```ts
   {
     id: 'r1-coffee',
     type: 'photo',
     title: 'Our First Coffee',
     date: 'October 14',
     location: 'That corner table by the window',
     src: '/images/our-first-coffee.jpg',
     message: 'Your personal message here...',
   }
   ```

### 2. Add Your Own Video Clips
1. Place MP4/WebM clips in `public/videos/`.
2. Set `type: 'video'`, point `src` to `/videos/your-clip.mp4`, and optionally add a thumbnail `poster: '/images/your-thumb.jpg'`.
3. When a video plays in the cinematic lightbox, the room's ambient music automatically ducks softly so the clip's audio shines clearly.

### 3. Customize Audio (Optional)
All sound files are local WAVs loaded through HTML `<audio>` elements in `public/audio/`:
- `heartbeat.wav` — realistic lub-dub heartbeat loop (opening & tunnel swell)
- `door-open.wav` — harmonic door-opening shimmer
- `ambient-hallway.wav` — main Heart Cathedral ambient score
- `ambient-room-1.wav` … `ambient-room-5.wav` — unique music for each of the 5 rooms

You can regenerate them anytime with `node scripts/generate-audio.mjs`, or replace any `.wav` file with your own song!

## Experience Chapters
- **Opening Scene – The Question**: Sculpted glowing 3D ruby-crystal heart, lub-dub heartbeat, floating bokeh particles, typing animation, and playful *"No, I'm scared 🙈"* button.
- **Journey Into the Heart**: Heart glows & swells louder while the camera plunges through a swirling red, pink, and golden vortex tunnel.
- **Grand Heart Cathedral Hallway**: Reflective obsidian marble floor, sweeping heart-inspired ribbed arches, floating crystal heart chandelier, and 5 uniquely styled hinged doors.
- **Five Unique Memory Rooms**:
  1. *Room 01 – The Beginning* (Rosewater Conservatory)
  2. *Room 02 – Our Happiness* (The Sunlit Atrium)
  3. *Room 03 – Our Adventures* (Observatory of Us)
  4. *Room 04 – Our Special Moments* (The Candlelit Salon)
  5. *Room 05 – The Memories I Never Want to Forget* (The Infinite Sanctuary)
- **Accessibility & Fallback**: Keyboard/Escape support, native top-layer `<dialog>` lightbox with smooth animations, `prefers-reduced-motion` awareness, mobile-responsive controls, and a full 2D sanctuary fallback if WebGL is unavailable.
