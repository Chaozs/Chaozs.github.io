// The Matrix opening: a corridor of code with a lit door at the end. Original artwork, drawn in code.
export default function corridorArt(): string {
  const lines: string[] = [], far = { x: 700, y: 235, w: 62, h: 92 };
  const corner = (sx: number, sy: number, t: number) => [far.x + sx * (far.w + (760 - far.w) * t), far.y + sy * (far.h + (330 - far.h) * t)];
  for (let i = 0; i <= 10; i += 1) {
    const t = (i / 10) ** 2.2, [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => corner(sx, sy, t));
    lines.push(`<path class="ring" style="--i:${i}" d="M${ax} ${ay}L${bx} ${by}L${cx} ${cy}L${dx} ${dy}Z"/>`);
  }
  for (let i = 0; i <= 8; i += 1) {
    const k = i / 4 - 1;
    for (const [x1, y1, x2, y2] of [[k, 1, k, 1], [k, -1, k, -1], [-1, k, -1, k], [1, k, 1, k]]) {
      const [a, b] = corner(x1, y1, 0), [c, d] = corner(x2, y2, 1);
      lines.push(`<path d="M${a} ${b}L${c} ${d}"/>`);
    }
  }
  return `<svg class="corridor" viewBox="0 0 1400 470" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="exit"><stop stop-color="#d9ffe4" stop-opacity=".85"/><stop offset=".25" stop-color="#3bd16f" stop-opacity=".4"/><stop offset="1" stop-color="#3bd16f" stop-opacity="0"/></radialGradient></defs>
<g fill="none" stroke="#3bd16f" stroke-width="1.4" opacity=".55">${lines.join("")}</g><ellipse class="glow" cx="700" cy="240" rx="330" ry="250" fill="url(#exit)"/>
<path d="M652 327V160H748V327Z" fill="#04140a" stroke="#9dffbf" stroke-width="3"/><path class="door" d="M652 327V160L712 176V343Z" fill="#0d3a1f" stroke="#9dffbf" stroke-width="2.5"/><path d="M714 180L748 163V325L714 338Z" fill="#e8ffee"/><circle cx="703" cy="258" r="4" fill="#d9ffe4"/></svg>`;
}
