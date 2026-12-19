const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export function renderMohrsCircle(svg, state, res) {
  svg.innerHTML = "";
  const W = 520, H = 340;
  const midY = H / 2;

  const maxAbs = Math.max(
    Math.abs(res.sigma1),
    Math.abs(res.sigma2),
    res.tauMax,
    10
  );
  const scale = (W * 0.34) / maxAbs;
  const toX = (s) => W / 2 + (s - res.center) * scale;
  const toY = (t) => midY - t * scale;

  // Axes
  svg.appendChild(el("line", { x1: 20, y1: midY, x2: W - 20, y2: midY, stroke: "#475569", "stroke-width": 1.2 }));
  svg.appendChild(el("line", { x1: W / 2, y1: 18, x2: W / 2, y2: H - 18, stroke: "#475569", "stroke-width": 1.2 }));
  svg.appendChild(el("text", { x: W - 48, y: midY - 8, fill: "#94a3b8", "font-size": 12 })).textContent = "σ (MPa)";
  svg.appendChild(el("text", { x: W / 2 + 8, y: 26, fill: "#94a3b8", "font-size": 12 })).textContent = "τ (MPa)";

  // Circle
  const cx = toX(res.center);
  const rPx = Math.max(res.radius * scale, 2);
  svg.appendChild(el("circle", {
    cx, cy: midY, r: rPx,
    fill: "rgba(56,189,248,0.08)",
    stroke: "#38bdf8",
    "stroke-width": 2.2
  }));

  // Reference point X(sigmaX, tauXY) and rotated plane X'(sigmaX', tauX'y')
  const x1 = toX(state.sigmaX), y1 = toY(state.tauXY);
  const x2 = toX(res.sigmaXPrime), y2 = toY(res.tauXPrimeYPrime);

  svg.appendChild(el("line", { x1: cx, y1: midY, x2: x1, y2: y1, stroke: "#94a3b8", "stroke-dasharray": "4 3" }));
  svg.appendChild(el("line", { x1: cx, y1: midY, x2: x2, y2: y2, stroke: "#f59e0b", "stroke-width": 2 }));

  svg.appendChild(el("circle", { cx: x1, cy: y1, r: 5, fill: "#e2e8f0" }));
  svg.appendChild(el("circle", { cx: x2, cy: y2, r: 5.5, fill: "#f59e0b" }));

  // Labels
  svg.appendChild(el("text", { x: toX(res.sigma1) + 4, y: midY + 16, fill: "#38bdf8", "font-size": 11 }))
    .textContent = `σ1=${res.sigma1.toFixed(1)}`;
  svg.appendChild(el("text", { x: toX(res.sigma2) - 48, y: midY + 16, fill: "#38bdf8", "font-size": 11 }))
    .textContent = `σ2=${res.sigma2.toFixed(1)}`;
  svg.appendChild(el("text", { x: x2 + 8, y: y2 - 6, fill: "#f59e0b", "font-size": 11 }))
    .textContent = `θ' (${res.sigmaXPrime.toFixed(1)}, ${res.tauXPrimeYPrime.toFixed(1)})`;
}

export function renderStressElement(svg, state, res) {
  svg.innerHTML = "";
  const W = 520, H = 260;
  const cx = W / 2, cy = H / 2;
  const size = 90;

  // Base axes
  svg.appendChild(el("rect", {
    x: cx - size / 2, y: cy - size / 2, width: size, height: size,
    fill: "none", stroke: "#475569", "stroke-dasharray": "5 4"
  }));

  // Rotated element (SVG y-down, so negate theta for CCW visual)
  const g = el("g", { transform: `translate(${cx},${cy}) rotate(${-state.thetaDeg})` });
  g.appendChild(el("rect", {
    x: -size / 2, y: -size / 2, width: size, height: size,
    fill: "rgba(245,158,11,0.14)", stroke: "#f59e0b", "stroke-width": 2.2
  }));

  // Normal stress arrows on x' faces
  g.appendChild(el("line", { x1: size / 2, y1: 0, x2: size / 2 + 34, y2: 0, stroke: "#38bdf8", "stroke-width": 2.2 }));
  g.appendChild(el("line", { x1: -size / 2, y1: 0, x2: -size / 2 - 34, y2: 0, stroke: "#38bdf8", "stroke-width": 2.2 }));

  svg.appendChild(g);

  svg.appendChild(el("text", { x: 14, y: 24, fill: "#e2e8f0", "font-size": 12 }))
    .textContent = `θ = ${state.thetaDeg.toFixed(1)}° | σx' = ${res.sigmaXPrime.toFixed(2)} MPa | σy' = ${res.sigmaYPrime.toFixed(2)} MPa | τx'y' = ${res.tauXPrimeYPrime.toFixed(2)} MPa`;
}