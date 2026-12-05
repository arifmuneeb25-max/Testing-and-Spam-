// Shared timing for picture (film.html) and sound (audio.html). Seconds.
const FILM = { width: 1920, height: 1080, fps: 30, frames: 1800 };
const SCENES = [
  { id: 1, start: 0.0, end: 12.65, name: 'dignity on the street' },
  { id: 2, start: 12.65, end: 23.75, name: 'the constitution, Article 14' },
  { id: 3, start: 23.75, end: 36.95, name: 'privacy of the home' },
  { id: 4, start: 36.95, end: 50.35, name: 'no torture in custody' },
  { id: 5, start: 50.35, end: 60.0, name: 'everyone together' },
];
const TURN = 0.7; // page turn length, centred on each scene boundary
const CUES = [
  { t: 0.4, kind: 'chime' }, { t: 4.4, kind: 'swish' }, { t: 5.2, kind: 'pop' }, { t: 6.4, kind: 'pop' },
  { t: 9.4, kind: 'pop' }, { t: 10.9, kind: 'tap' },
  { t: 12.65, kind: 'turn' }, { t: 13.0, kind: 'rise' }, { t: 13.9, kind: 'swish' }, { t: 15.0, kind: 'chime' },
  { t: 18.6, kind: 'chime' },
  { t: 23.75, kind: 'turn' }, { t: 28.1, kind: 'shimmer' }, { t: 33.2, kind: 'pop' }, { t: 34.3, kind: 'pop' },
  { t: 36.95, kind: 'turn' }, { t: 38.5, kind: 'stamp' }, { t: 41.8, kind: 'pop' }, { t: 42.9, kind: 'pop' },
  { t: 46.4, kind: 'tap' }, { t: 47.2, kind: 'shimmer' },
  { t: 50.35, kind: 'turn' }, { t: 50.6, kind: 'tap' }, { t: 50.9, kind: 'tap' }, { t: 51.2, kind: 'tap' },
  { t: 51.5, kind: 'tap' }, { t: 51.8, kind: 'tap' }, { t: 52.1, kind: 'tap' }, { t: 52.4, kind: 'tap' },
  { t: 53.6, kind: 'chime' },
];
if (typeof window !== 'undefined') { window.FILM = FILM; }
