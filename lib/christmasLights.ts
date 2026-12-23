// Local SVG coordinates start at the right edge, level with the socket.
export const FEED_X = -112;
export const FEED_Y = 11;
export const SEATED = { x: -62, y: 0, turn: 1 };

export function plugGeometry(width: number) {
  const compact = width <= 1100;
  const scale = compact ? 0.72 : 1;
  const centerY = compact ? (width <= 720 ? 49 : 43) : 70;
  const anchorY = (FEED_Y + 4 - centerY) / scale;
  const drop = compact ? 10 : 26;
  return { scale, centerY, anchorY, drop };
}

export type PlugGeometry = ReturnType<typeof plugGeometry>;

export function strand(width: number) {
  const compact = width <= 1100;
  const inset = compact ? 16 : 24;
  const plug = plugGeometry(width);
  const feed = width + FEED_X * plug.scale;
  const spans = Math.max(1, Math.round((feed - inset) / 245));
  const hooks = Array.from({ length: spans + 1 }, (_, i) => ({
    x: inset + ((feed - inset) * i) / spans,
    y: i === spans ? FEED_Y : [10, 15, 9, 14, 11][i % 5],
  }));
  hooks.push({ x: width - inset, y: 10 });

  const bulbs: { x: number; y: number; angle: number }[] = [];
  let wire = `M${inset} ${hooks[0].y}`;
  for (let i = 0; i <= spans; i++) {
    const a = hooks[i];
    const b = hooks[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    // Leave the last loop shallow to make room for the plug below it.
    const depth = i === spans ? (compact ? 6 : 12) : Math.min(dx * 0.16, [30, 38, 29, 35][i % 4]);
    wire += ` Q${a.x + dx / 2} ${a.y + dy / 2 + depth * 2} ${b.x} ${b.y}`;

    // Run bare wire behind About's Back button, then hang the first bulb
    // just past its right edge. Keep the hooks and the curve in place.
    const start = i === 0 ? (compact ? 119 : 124) : a.x;
    const count = Math.round((b.x - start) / 25);
    for (let j = 0; j < count; j++) {
      const along = (j + 0.5 + 0.055 * Math.sin(bulbs.length * 2.3)) / count;
      const x = start + (b.x - start) * along;
      const t = (x - a.x) / dx;
      const slope = (dy + 4 * depth * (1 - 2 * t)) / dx;
      bulbs.push({
        x,
        y: a.y + dy * t + 4 * depth * t * (1 - t),
        angle: Math.atan(slope) * (130 / Math.PI) + 7 * Math.sin(bulbs.length * 4),
      });
    }
  }
  return { width, hooks, bulbs, wire, plug };
}

export function dragPlug(x: number, y: number, drop: number) {
  // A horizontal swipe from the hanging position should also find the socket.
  const contact = SEATED.x - 14;
  const miss = y - Math.max(-20, Math.min(drop + 12, y));
  if (x >= contact && miss === 0) return SEATED;
  const turn = Math.max(0, Math.min(1, (x - FEED_X) / (contact - FEED_X)));
  const freeY = Math.max(drop - 12, Math.min(drop, y));
  return {
    x: Math.max(FEED_X - 34, Math.min(contact, x)),
    y: freeY * (1 - turn) + Math.max(-14, Math.min(14, miss)) * turn,
    turn,
  };
}

export function plugPose({ anchorY, drop }: PlugGeometry, x: number, y: number, turn: number) {
  // The free plug travels on a pendulum arc. As the hand turns it into the
  // socket, blend out the arc and bend the lead into the strain relief.
  const radius = drop - anchorY;
  const swing = Math.asin(Math.max(-1, Math.min(1, (x - FEED_X) / radius)));
  const height = y - radius * (1 - Math.cos(swing)) * (1 - turn);
  const angle = (Math.PI / 2 - swing) * (1 - turn);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tailX = x - 28 * cos;
  const tailY = height - 28 * sin;
  const bend = Math.hypot(tailX - FEED_X, tailY - anchorY) * 0.45;
  const cable = `M${FEED_X} ${anchorY} C${FEED_X} ${anchorY + bend} ${tailX - bend * cos} ${tailY - bend * sin} ${tailX} ${tailY}`;
  return { height, angle: angle * 180 / Math.PI, cable };
}
