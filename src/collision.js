/**
 * Pure collision functions: circle-rectangle, side detection, paddle bounce angle.
 * Owner: Deseree Dzigbordi Horgle
 * @module collision
 */

/**
 * Check whether a circle overlaps a rectangle. Finds the point of the
 * rectangle closest to the circle's centre and compares squared distances,
 * so no square root is needed.
 * @param {number} cx Circle centre x in game pixels.
 * @param {number} cy Circle centre y in game pixels.
 * @param {number} r Circle radius in game pixels.
 * @param {{x: number, y: number, w: number, h: number}} rect Rectangle, top-left corner and size.
 * @returns {boolean} True if they overlap or touch.
 */
export function circleRect(cx, cy, r, rect) {
  const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy <= r * r;
}

/**
 * Find which side of a rectangle a circle hit, and how far to move the
 * circle to get it out. The side is the axis with the smaller overlap.
 * @param {number} cx Circle centre x in game pixels.
 * @param {number} cy Circle centre y in game pixels.
 * @param {number} r Circle radius in game pixels.
 * @param {{x: number, y: number, w: number, h: number}} rect Rectangle, top-left corner and size.
 * @returns {{axis: 'x' | 'y', push: number} | null} Null when not touching.
 *   A negative push moves the circle left or up; a positive one right or down.
 */
export function collisionSide(cx, cy, r, rect) {
  if (!circleRect(cx, cy, r, rect)) {
    return null;
  }
  const fromLeft = cx + r - rect.x;
  const fromRight = rect.x + rect.w - (cx - r);
  const fromTop = cy + r - rect.y;
  const fromBottom = rect.y + rect.h - (cy - r);
  const overlapX = Math.min(fromLeft, fromRight);
  const overlapY = Math.min(fromTop, fromBottom);
  if (overlapX < overlapY) {
    return { axis: 'x', push: fromLeft < fromRight ? -fromLeft : fromRight };
  }
  return { axis: 'y', push: fromTop < fromBottom ? -fromTop : fromBottom };
}

/**
 * New ball velocity after hitting the paddle. Where the ball lands sets the
 * angle: straight up in the middle, maxAngle to the left or right at the edges.
 * @param {number} ballX Ball centre x in game pixels.
 * @param {{x: number, w: number}} paddleRect Paddle rectangle (paddle.rect).
 * @param {number} speed Ball speed in pixels per second; it stays the same.
 * @param {number} maxAngle Largest angle from vertical, in radians.
 * @returns {{vx: number, vy: number, hit: number}} hit runs from -1 (left edge) to 1 (right edge).
 */
export function paddleBounce(ballX, paddleRect, speed, maxAngle) {
  const half = paddleRect.w / 2;
  const centre = paddleRect.x + half;
  const hit = Math.max(-1, Math.min(1, (ballX - centre) / half));
  const angle = hit * maxAngle;
  return { vx: speed * Math.sin(angle), vy: -speed * Math.cos(angle), hit };
}

/**
 * Check whether two rectangles overlap. Used for catching power-ups with the paddle.
 * @param {{x: number, y: number, w: number, h: number}} a First rectangle.
 * @param {{x: number, y: number, w: number, h: number}} b Second rectangle.
 * @returns {boolean}
 */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
