// Keyboard and mouse input for Terrace & Tide. This module only translates
// raw events into named intentions; main.js decides what each intention
// does to the garden, which keeps input testable and the rules in one place.

export function createInputState() {
  return {
    keysDown: new Set(),
    mouseX: 640,
    mouseY: 360,
  };
}

export function attachInputListeners(canvas, input, handlers) {
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    if (handlers.onHover) handlers.onHover(point.x, point.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    if (handlers.onClick) handlers.onClick(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    input.keysDown.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (handlers.onKey) handlers.onKey(key, event);
  });

  window.addEventListener('keyup', (event) => {
    input.keysDown.delete(event.key.toLowerCase());
  });
}

export function movementVectorFromKeys(input) {
  let dx = 0;
  let dy = 0;
  if (input.keysDown.has('a') || input.keysDown.has('arrowleft')) dx -= 1;
  if (input.keysDown.has('d') || input.keysDown.has('arrowright')) dx += 1;
  if (input.keysDown.has('w') || input.keysDown.has('arrowup')) dy -= 1;
  if (input.keysDown.has('s') || input.keysDown.has('arrowdown')) dy += 1;
  const length = Math.hypot(dx, dy);
  if (length === 0) return { dx: 0, dy: 0 };
  return { dx: dx / length, dy: dy / length };
}

export function seedIndexFromKey(key) {
  const digit = Number.parseInt(key, 10);
  if (digit >= 1 && digit <= 6) return digit - 1;
  return -1;
}
