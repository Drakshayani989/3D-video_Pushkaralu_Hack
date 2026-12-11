# Godavari Smart Parking — 3D Simulation & Demo Video

**Smart Parking Guidance System for Godavari Pushkaralu**  
Interactive browser-based 3D simulation built with **React**, **Three.js**, and **React Three Fiber**, plus a deterministic 78-second 1080p demo video export pipeline.

---

## Key Features

- **Godavari Riverfront 3D Facility**
  - **5 Dedicated Parking Zones**:
    - **Area A (Cars)**: Smart Sedan Zone (Web & QR Booking)
    - **Area B (Cars)**: Central Pilgrim Car Zone
    - **Area C (Cars)**: East Pavilion Car Zone
    - **Area D (Bikes)**: Solar Canopy Two-Wheeler Zone
    - **Area E (Buses)**: Pushkaralu Pilgrim Coach Zone
  - **Smart Infrastructure**: Entry & Exit automated boom gates, QR verification staff kiosks, illuminated road guidance, Godavari Pushkaralu riverfront ghat promenade, and an inclusive **Help Desk Pavilion**.
- **Complete 10-Step Workflow + Offline Help Desk Scene**
  1. Pilgrim vehicle (`AP 39 GP 2026`) arrives at the entrance.
  2. Driver registers online via the Pilgrim Web Portal.
  3. System allocates **Area A, Slot A-03** (`RESERVED`) and issues a QR pass.
  4. Slot `A-03` is highlighted on the 3D map with illuminated road guidance chevrons.
  5. Entry gate staff scans the QR code; the automated boom barrier opens.
  6. Car travels along West Avenue to `A-03` and parks; status updates `RESERVED → OCCUPIED`.
  7. **Help Desk Scene**: A driver without a smartphone visits the Help Desk; staff allocates **Slot B-02** and prints a physical QR parking token.
  8. Car exits `A-03` along the riverfront exit loop.
  9. Exit QR verification opens the exit barrier.
  10. Slot `A-03` automatically resets from `OCCUPIED` to `AVAILABLE`.

---

## How to Run Interactively

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser:
- **Guided Demo Mode**: Plays the 78-second hackathon presentation sequence automatically with stage jump pills (`Intro`, `S01`..`S09-10`, `Summary`).
- **Free Explore Mode**: Orbit, pan, and zoom around the 3D facility and click any parking slot (`A-01`..`E-04`) to cycle its status (`AVAILABLE` / `RESERVED` / `OCCUPIED`).

---

## Re-Recording the 1080p Demo Video

1. Generate the original ambient instrumental soundtrack (`output/soundtrack.wav`):
   ```bash
   python3 scripts/generate_music.py
   ```
2. With `npm run dev` running on port `5173`, render the deterministic 1920×1080 MP4 video:
   ```bash
   node scripts/record_video.mjs
   ```
   Output file: `output/godavari_smart_parking_demo.mp4`

