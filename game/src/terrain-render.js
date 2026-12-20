// Halcyon Reach scenery renderer: layered sky, aurora, sun, sea, island ridges,
// harbour towns with lit windows, clouds, glowing target rings and the runway ahead.

import { REGIONS } from "./world-data.js";

const LIGHTS = {
  dawn: ["#2b4a73", "#7fb2d9", "#ffd9a8"], day: ["#3d7ab8", "#9fd0ee", "#eaf7ff"],
  golden: ["#4a3a6b", "#d98a5a", "#ffd98a"], dusk: ["#2c2a52", "#8a5a7a", "#ffb36b"],
  night: ["#0a1428", "#1d3352", "#7ef0c9"], aurora: ["#0a1e33", "#173d5c", "#7ef0c9"],
};

export function drawSky(ctx, w, h, weather, timeSec, headingDeg) {
  const [top, mid, glow] = LIGHTS[weather.light] || LIGHTS.day;
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, glow);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  // stars at night / aurora
  if (weather.light === "night" || weather.light === "aurora") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 130; i++) {
      const sx = ((i * 173 + headingDeg * 2) % w + w) % w, sy = (i * 97) % (h * 0.42);
      ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // aurora ribbons
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = h * (0.1 + band * 0.055) + Math.sin(x * 0.006 + timeSec * 0.24 + band * 1.7) * 34;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band === 1 ? "rgba(126,240,201,.34)" : "rgba(143,232,255,.2)";
      ctx.lineWidth = 26 - band * 6; ctx.stroke();
    }
  }
  // sun / moon disc with halo
  const sunX = w * 0.78 - (headingDeg % 90) * 2.2, sunY = weather.light === "day" ? h * 0.16 : h * 0.3;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  halo.addColorStop(0, "rgba(255,236,190,.95)"); halo.addColorStop(0.25, "rgba(255,205,130,.45)"); halo.addColorStop(1, "rgba(255,205,130,0)");
  ctx.fillStyle = halo; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.beginPath(); ctx.arc(sunX, sunY, weather.light === "night" ? 24 : 34, 0, Math.PI * 2);
  ctx.fillStyle = weather.light === "night" ? "#eef4ff" : "#fff3cf"; ctx.fill();
}

export function drawClouds(ctx, w, h, weather, timeSec, bank) {
  const count = Math.round(4 + weather.cloud * 13);
  for (let i = 0; i < count; i++) {
    const drift = (timeSec * (4 + i % 5) + i * 211) % (w + 360) - 180;
    const cy = 40 + ((i * 83) % Math.round(h * 0.34));
    const scale = 0.38 + (i % 5) * 0.17;
    ctx.save(); ctx.translate(drift - bank * 30, cy); ctx.scale(scale, scale * 0.46);
    ctx.fillStyle = weather.precip === "storm" ? "rgba(52,58,78,.66)" : "rgba(255,255,255,.52)";
    for (const [ox, oy, r] of [[0, 0, 58], [52, 8, 44], [-54, 10, 42], [18, -20, 46]]) {
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (weather.precip === "rain" || weather.precip === "storm") {
    ctx.strokeStyle = "rgba(190,225,255,.4)"; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 137 + timeSec * 420) % w, y = (i * 211 + timeSec * 760) % h;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  }
  if (weather.precip === "snow") {
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 0; i < 150; i++) {
      const x = (i * 149 + Math.sin(timeSec + i) * 22 + w) % w, y = (i * 181 + timeSec * 90) % h;
      ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  }
}

function ridgePath(ctx, w, baseY, amp, seed, headingDeg, bank) {
  ctx.beginPath(); ctx.moveTo(-40, baseY + amp * 2.4);
  for (let x = -40; x <= w + 40; x += 26) {
    const n = Math.sin((x + headingDeg * 7 + seed) * 0.011) * 0.6 + Math.sin((x + seed * 3) * 0.027) * 0.4;
    ctx.lineTo(x, baseY - Math.abs(n) * amp + bank * (x - w / 2) * 0.06);
  }
  ctx.lineTo(w + 40, baseY + amp * 2.6); ctx.closePath();
}

export function drawTerrain(ctx, w, h, flight, region, weather) {
  const horizon = h * 0.56 - flight.pitch * h * 0.34;
  const bank = flight.bank;
  // sea
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, region.sea); sea.addColorStop(1, "#08263c");
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, w, h - horizon);
  // sun glitter path on water
  ctx.fillStyle = "rgba(255,220,150,.16)";
  for (let i = 0; i < 46; i++) {
    const y = horizon + 14 + i * ((h - horizon) / 46);
    const width = 26 + i * 7, x = w * 0.74 - width / 2 + Math.sin(i * 2.7 + flight.timeSec * 2) * 18;
    ctx.fillRect(x, y, width * (0.5 + ((i * 13) % 10) / 14), 3);
  }
  // far snow peaks, mid ridges, near island shore (parallax by heading)
  ridgePath(ctx, w, horizon + 6, h * 0.2, 40, flight.headingDeg, bank);
  ctx.fillStyle = region.peak; ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1;
  ridgePath(ctx, w, horizon + h * 0.07, h * 0.17, 190, flight.headingDeg * 1.6, bank);
  ctx.fillStyle = region.land; ctx.fill();
  ridgePath(ctx, w, horizon + h * 0.16, h * 0.13, 420, flight.headingDeg * 2.4 + flight.x * 2, bank);
  ctx.fillStyle = shade(region.land, -26); ctx.fill();
  // pine / rock speckle on the near shore
  ctx.fillStyle = "rgba(10,34,24,.55)";
  for (let i = 0; i < 90; i++) {
    const x = ((i * 167 + flight.x * 9) % w + w) % w;
    const y = horizon + h * 0.13 + ((i * 71) % Math.round(h * 0.2));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 13); ctx.lineTo(x - 5, y + 13); ctx.closePath(); ctx.fill();
  }
  drawHarbourTown(ctx, w, h, horizon, flight, weather);
  return horizon;
}

function drawHarbourTown(ctx, w, h, horizon, flight, weather) {
  const baseX = w * 0.16 - (flight.headingDeg % 60) * 3, baseY = horizon + h * 0.19;
  for (let i = 0; i < 26; i++) {
    const bw = 16 + (i % 4) * 7, bh = 20 + ((i * 29) % 54);
    const x = baseX + i * 27, y = baseY - bh + (i % 3) * 7;
    ctx.fillStyle = i % 3 ? "#22384a" : "#2e465a";
    ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = "#16262f";
    ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + bw / 2, y - 10); ctx.lineTo(x + bw + 2, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = weather.light === "day" ? "rgba(190,225,255,.75)" : "#ffd98a";
    for (let wy = y + 7; wy < y + bh - 6; wy += 11)
      for (let wx = x + 4; wx < x + bw - 4; wx += 9)
        if ((wx * 7 + wy * 13) % 5) ctx.fillRect(wx, wy, 4, 5);
  }
  // lighthouse with sweeping beam
  const lx = baseX + 24 * 27, ly = baseY - 96;
  ctx.fillStyle = "#eef3f6"; ctx.fillRect(lx, ly, 17, 96);
  ctx.fillStyle = "#c8452e"; ctx.fillRect(lx, ly + 22, 17, 15); ctx.fillRect(lx, ly + 58, 17, 15);
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(lx + 8, ly - 5, 8, 0, Math.PI * 2); ctx.fill();
  const beam = Math.sin(flight.timeSec * 0.7) * 0.5;
  ctx.fillStyle = "rgba(255,217,138,.18)";
  ctx.beginPath(); ctx.moveTo(lx + 8, ly - 5);
  ctx.lineTo(lx + 330, ly - 60 + beam * 130); ctx.lineTo(lx + 330, ly + 30 + beam * 130); ctx.closePath(); ctx.fill();
}

export function drawRunwayAhead(ctx, w, h, horizon, flight, destField) {
  const dist = Math.hypot(flight.x - destField.x, flight.y - destField.y);
  const closeness = Math.max(0.12, Math.min(1, 26 / (dist + 6)));
  const cx = w * 0.5 - flight.bank * 60, topY = horizon + h * 0.1, botY = h * 0.94;
  const topW = 26 * closeness + 12, botW = (300 * closeness + 90);
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY); ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, botY); ctx.lineTo(cx - botW, botY); ctx.closePath();
  ctx.fillStyle = "#2b333c"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3; ctx.stroke();
  // threshold bars + centreline dashes in perspective
  ctx.fillStyle = "#f4f8fb";
  for (let i = 0; i < 6; i++) {
    const t = i / 6, y = topY + (botY - topY) * t * t, half = topW + (botW - topW) * t * t;
    ctx.fillRect(cx - half * 0.82, y, half * 0.2, 3 + t * 9);
    ctx.fillRect(cx + half * 0.62, y, half * 0.2, 3 + t * 9);
    if (i > 0) ctx.fillRect(cx - 3 - t * 5, y, 6 + t * 10, 4 + t * 16);
  }
  // edge + approach lights
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, y = topY + (botY - topY) * t * t, half = topW + (botW - topW) * t * t;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + side * (half + 12), y, 3 + t * 5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? "#ffd166" : "#8fe8ff"; ctx.fill();
    }
  }
  // PAPI lights: two white, two red = on glidepath
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(cx - botW - 44 + i * 22, botY - 26, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < 2 ? "#ffffff" : "#ff5348"; ctx.fill();
  }
  ctx.fillStyle = "rgba(234,244,255,.92)";
  ctx.font = "600 17px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`${destField.name}  RWY ${String(Math.round(destField.runwayHeading / 10)).padStart(2, "0")}  ${destField.runwayLengthM} m`, cx, topY - 14);
  return dist;
}

export function drawTargetRing(ctx, w, h, flight, ring, isNext) {
  const dx = ring.x - flight.x, dy = ring.y - flight.y;
  const dist = Math.hypot(dx, dy);
  const bearing = Math.atan2(dx, -dy) * 180 / Math.PI;
  let rel = ((bearing - flight.headingDeg + 540) % 360) - 180;
  if (Math.abs(rel) > 62) return;
  const cx = w / 2 + rel * (w / 95);
  const cy = h * 0.44 - (ring.altitudeFt - flight.altitudeFt) / 26 - flight.pitch * 190;
  const r = Math.max(16, Math.min(150, 620 / (dist + 3)));
  ctx.save();
  ctx.shadowColor = isNext ? "#ffd166" : "#7ef0c9"; ctx.shadowBlur = isNext ? 30 : 14;
  ctx.strokeStyle = ring.hit ? "rgba(126,240,201,.35)" : isNext ? "#ffd166" : "rgba(126,240,201,.85)";
  ctx.lineWidth = isNext ? 11 : 7;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.92, flight.bank * 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.86, r * 0.79, flight.bank * 0.4, 0, Math.PI * 2); ctx.stroke();
  if (isNext) {
    ctx.fillStyle = "#fff3cf"; ctx.font = "700 18px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`RING ${ring.id + 1}  ${Math.max(1, Math.round(dist / 6))} nm`, cx, cy - r - 14);
  }
  ctx.restore();
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

export function regionOf(field) { return REGIONS[field.region]; }
