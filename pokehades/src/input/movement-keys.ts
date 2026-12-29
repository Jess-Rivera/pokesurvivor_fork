// The keys that move the player: WASD or the arrow keys to walk, Space to jump and Left Shift to dash.

// By place on the keyboard, not by letter. So the keys are in the same place on each keyboard layout.
const DIRECTIONS: Record<string, { x: number; y: number }> = {
  KeyW: { x: 0, y: -1 },
  KeyA: { x: -1, y: 0 },
  KeyS: { x: 0, y: 1 },
  KeyD: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowDown: { x: 0, y: 1 },
  ArrowRight: { x: 1, y: 0 },
};

const JUMP_KEY = 'Space';
const DASH_KEY = 'ShiftLeft';

const heldKeys = new Set<string>();
const newPresses = new Set<string>();
window.addEventListener('keydown', (event) => {
  if (event.code in DIRECTIONS) heldKeys.add(event.code);
  if (event.code !== JUMP_KEY && event.code !== DASH_KEY) return;
  event.preventDefault(); // Space scrolls a page
  if (!event.repeat) newPresses.add(event.code);
});
window.addEventListener('keyup', (event) => heldKeys.delete(event.code));
// The page gets no keyup while a different window has the focus, so a held key would stay held.
window.addEventListener('blur', () => heldKeys.clear());

/** The held direction. Its length is 1, also on a diagonal, or 0 when nothing is held. */
export function heldDirection(): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (const key of heldKeys) {
    x += DIRECTIONS[key].x;
    y += DIRECTIONS[key].y;
  }
  const length = Math.hypot(x, y);
  return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
}

// Each is true one time for each press. Ask in each step, or an old press waits and acts too late.
export const takeJumpPress = () => newPresses.delete(JUMP_KEY);
export const takeDashPress = () => newPresses.delete(DASH_KEY);
