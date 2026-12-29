// The keys that move the player: WASD or the arrow keys to walk, and Space to jump.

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

const heldKeys = new Set<string>();
let isJumpPressed = false;
window.addEventListener('keydown', (event) => {
  if (event.code in DIRECTIONS) heldKeys.add(event.code);
  if (event.code !== JUMP_KEY) return;
  event.preventDefault(); // Space scrolls a page
  if (!event.repeat) isJumpPressed = true;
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

/** True one time for each press of the jump key. Ask in each step, so a press in the air does not wait for the ground. */
export function takeJumpPress(): boolean {
  const wasPressed = isJumpPressed;
  isJumpPressed = false;
  return wasPressed;
}
