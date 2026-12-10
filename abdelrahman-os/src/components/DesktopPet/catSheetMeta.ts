/* Original white-cat sprite sheet metadata for ABDELRAHMAN OS. */
export const CAT_SHEET = "/assets/pets/cat/spritesheet.png";
export const catSheetMeta = {
  "frameWidth": 32,
  "frameHeight": 32,
  "animations": {
    "idle": {
      "row": 0,
      "frames": 4,
      "frameMs": 180,
      "loop": true
    },
    "walk": {
      "row": 1,
      "frames": 4,
      "frameMs": 110,
      "loop": true
    },
    "run": {
      "row": 2,
      "frames": 4,
      "frameMs": 70,
      "loop": true
    },
    "sit": {
      "row": 3,
      "frames": 4,
      "frameMs": 220,
      "loop": true
    },
    "sleep": {
      "row": 4,
      "frames": 2,
      "frameMs": 500,
      "loop": true
    },
    "stretch": {
      "row": 5,
      "frames": 4,
      "frameMs": 140,
      "loop": false
    },
    "groom": {
      "row": 6,
      "frames": 4,
      "frameMs": 160,
      "loop": false
    },
    "happy": {
      "row": 7,
      "frames": 4,
      "frameMs": 100,
      "loop": false
    },
    "surprised": {
      "row": 8,
      "frames": 2,
      "frameMs": 120,
      "loop": false
    },
    "play": {
      "row": 9,
      "frames": 4,
      "frameMs": 90,
      "loop": true
    },
    "carried": {
      "row": 10,
      "frames": 2,
      "frameMs": 140,
      "loop": true
    }
  }
} as const;
export type CatAnimName = keyof typeof catSheetMeta.animations;
