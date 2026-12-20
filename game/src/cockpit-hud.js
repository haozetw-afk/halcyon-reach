// Halcyon Reach cockpit and HUD: lit round gauges, speed/altitude tapes,
// heading ribbon, artificial horizon, minimap, warnings and objective panel.

import { roundRect } from "./aircraft-render.js";

export function drawCockpitFrame(ctx, w, h, flight, aircraft) {
  // glareshield + pillars framing the view, instruments lit beneath
  ctx.fillStyle = "#101c26";
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, h * 0.78);
  ctx.quadraticCurveTo(w * 0.5, h * 0.68, w, h * 0.78);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1a2c3a";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.5, h * 0.7, w, h * 0.8);
  ctx.lineTo(w, h * 0.84); ctx.quadraticCurveTo(w * 0.5, h * 0.74, 0, h * 0.84); ctx.closePath(); ctx.fill();
  for (const side of [0, 1]) {
    ctx.fillStyle = "#101c26";
    ctx.beginPath();
    const x = side ? w : 0, inner = side ? w * 0.9 : w * 0.1;
    ctx.moveTo(x, 0); ctx.lineTo(inner, 0); ctx.lineTo(side ? w * 0.97 : w * 0.03, h * 0.8); ctx.lineTo(x, h * 0.8);
    ctx.closePath(); ctx.fill();
  }
  // yoke
  ctx.save(); ctx.translate(w / 2, h * 0.985); ctx.rotate(flight.bank * 0.7);
  ctx.strokeStyle = "#05090e"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-92, -34); ctx.quadraticCurveTo(0, 26, 92, -34); ctx.stroke();
  ctx.fillStyle = "#24384a"; roundRect(ctx, -34, -22, 68, 42, 12); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.font = "700 15px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("HR", 0, 4);
  ctx.restore();
  drawGaugeCluster(ctx, w, h, flight, aircraft);
}

function gauge(ctx, cx, cy, r, label, valueText, fraction, colour) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0a141e"; ctx.fill();
  ctx.strokeStyle = "#3d5a70"; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.strokeStyle = i > 8 ? "#ff8a7a" : "#cfe4f2"; ctx.lineWidth = i % 5 ? 1.6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
    ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); ctx.stroke();
  }
  const needle = Math.PI * 0.75 + Math.max(0, Math.min(1, fraction)) * Math.PI * 1.5;
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needle) * (r - 14), cy + Math.sin(needle) * (r - 14)); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = "#eaf4ff"; ctx.fill();
  ctx.fillStyle = "#9fc2d8"; ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(label, cx, cy + r * 0.52);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText(valueText, cx, cy + r * 0.8);
}

export function drawGaugeCluster(ctx, w, h, flight, aircraft) {
  const cy = h * 0.885, r = 52;
  gauge(ctx, w * 0.2, cy, r, "AIRSPEED KT", String(Math.round(flight.speedKt)), flight.speedKt / (aircraft.maxKt * 1.15), "#8fe8ff");
  drawAttitudeIndicator(ctx, w * 0.32, cy, r, flight);
  gauge(ctx, w * 0.44, cy, r, "ALTITUDE FT", String(Math.round(flight.altitudeFt)), (flight.altitudeFt % 10000) / 10000, "#ffd166");
  gauge(ctx, w * 0.56, cy, r, "VERTICAL FPM", String(Math.round(flight.verticalFpm)), 0.5 + flight.verticalFpm / 5200, "#7ef0c9");
  gauge(ctx, w * 0.68, cy, r, "FUEL GAL", flight.fuelGal.toFixed(0), flight.fuelGal / aircraft.fuelGal, flight.fuelGal < aircraft.fuelGal * 0.18 ? "#ff5348" : "#ffb36b");
  gauge(ctx, w * 0.8, cy, r, "THROTTLE", Math.round(flight.throttle * 100) + "%", flight.throttle, "#b49aff");
}

export function drawAttitudeIndicator(ctx, cx, cy, r, flight) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-flight.bank * 0.85);
  const pitchPx = flight.pitch * 64;
  ctx.fillStyle = "#3d7ab8"; ctx.fillRect(-r - 8, -r - 8 + pitchPx, (r + 8) * 2, r + 8);
  ctx.fillStyle = "#7a5a3a"; ctx.fillRect(-r - 8, pitchPx, (r + 8) * 2, r + 8);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-r, pitchPx); ctx.lineTo(r, pitchPx); ctx.stroke();
  ctx.lineWidth = 1.6;
  for (const dy of [-32, -16, 16, 32]) {
    ctx.beginPath(); ctx.moveTo(-22, pitchPx + dy); ctx.lineTo(22, pitchPx + dy); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#3d5a70"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy); ctx.lineTo(cx - 12, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx + 12, cy); ctx.lineTo(cx + 34, cy);
  ctx.stroke();
  ctx.fillStyle = "#9fc2d8"; ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("ATTITUDE", cx, cy + r * 0.72);
}

export function drawHudTapes(ctx, w, h, flight, aircraft, objective) {
  // heading ribbon across the top
  ctx.fillStyle = "rgba(6,20,32,.62)"; roundRect(ctx, w / 2 - 205, 16, 410, 46, 12); ctx.fill();
  ctx.strokeStyle = "rgba(143,232,255,.5)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.textAlign = "center";
  for (let d = -60; d <= 60; d += 10) {
    const heading = ((Math.round(flight.headingDeg / 10) * 10 + d) % 360 + 360) % 360;
    const x = w / 2 + d * 4.1 - (flight.headingDeg % 10) * 4.1;
    const label = heading === 0 ? "N" : heading === 90 ? "E" : heading === 180 ? "S" : heading === 270 ? "W" : String(heading / 10).padStart(2, "0");
    ctx.fillStyle = heading % 90 === 0 ? "#ffd166" : "#cfe4f2";
    ctx.font = heading % 90 === 0 ? "700 19px system-ui, sans-serif" : "600 14px system-ui, sans-serif";
    ctx.fillText(label, x, 38);
    ctx.fillRect(x - 1, 44, 2, 9);
  }
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.moveTo(w / 2 - 9, 62); ctx.lineTo(w / 2 + 9, 62); ctx.lineTo(w / 2, 76); ctx.closePath(); ctx.fill();
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillText(`HDG ${String(Math.round(flight.headingDeg)).padStart(3, "0")}°`, w / 2, 96);

  tape(ctx, 26, h * 0.3, 92, h * 0.36, "SPEED", Math.round(flight.speedKt) + " kt",
    flight.speedKt / (aircraft.maxKt * 1.15), "#8fe8ff", flight.stalled);
  tape(ctx, w - 118, h * 0.3, 92, h * 0.36, "ALTITUDE", Math.round(flight.altitudeFt) + " ft",
    Math.min(1, flight.altitudeFt / 12000), "#ffd166", flight.aglFt < 420);
  // objective panel
  ctx.fillStyle = "rgba(6,20,32,.68)"; roundRect(ctx, w / 2 - 300, h - 196, 600, 58, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText(objective, w / 2, h - 160);
  // warnings
  const warnings = [];
  if (flight.stalled) warnings.push("STALL — NOSE DOWN, POWER UP");
  if (!flight.gearDown && flight.aglFt < 900) warnings.push("GEAR UP");
  if (flight.fuelGal < aircraft.fuelGal * 0.15) warnings.push("LOW FUEL");
  if (flight.damage > 45) warnings.push("AIRFRAME DAMAGE " + Math.round(flight.damage) + "%");
  warnings.forEach((text, i) => {
    const blink = Math.sin(flight.timeSec * 6) > -0.2;
    ctx.fillStyle = blink ? "rgba(160,26,18,.88)" : "rgba(90,16,12,.88)";
    roundRect(ctx, w / 2 - 210, 112 + i * 44, 420, 36, 9); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText(text, w / 2, 136 + i * 44);
  });
}

function tape(ctx, x, y, w, h, label, value, fraction, colour, alert) {
  ctx.fillStyle = "rgba(6,20,32,.62)"; roundRect(ctx, x, y, w, h, 13); ctx.fill();
  ctx.strokeStyle = alert ? "#ff5348" : "rgba(143,232,255,.45)"; ctx.lineWidth = alert ? 3 : 1.6; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.14)";
  roundRect(ctx, x + w / 2 - 9, y + 44, 18, h - 96, 8); ctx.fill();
  const fillH = (h - 96) * Math.max(0, Math.min(1, fraction));
  ctx.fillStyle = colour;
  roundRect(ctx, x + w / 2 - 9, y + h - 52 - fillH, 18, fillH, 8); ctx.fill();
  ctx.fillStyle = "#9fc2d8"; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 24);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillText(value, x + w / 2, y + h - 16);
}

export function drawMinimap(ctx, cx, cy, r, flight, fields, destField, rings) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(7,28,44,.78)"; ctx.fill();
  ctx.strokeStyle = "rgba(126,240,201,.65)"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.clip();
  ctx.strokeStyle = "rgba(143,232,255,.18)"; ctx.lineWidth = 1;
  for (const rr of [r * 0.36, r * 0.68]) { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke(); }
  const scale = r / 95;
  for (const field of fields) {
    const x = cx + (field.x - flight.x) * scale, y = cy + (field.y - flight.y) * scale;
    if (Math.hypot(x - cx, y - cy) > r - 4) continue;
    ctx.beginPath(); ctx.arc(x, y, field === destField ? 6 : 3, 0, Math.PI * 2);
    ctx.fillStyle = field === destField ? "#ffd166" : "#8fe8ff"; ctx.fill();
  }
  for (const ring of rings) {
    if (ring.hit) continue;
    const x = cx + (ring.x - flight.x) * scale, y = cy + (ring.y - flight.y) * scale;
    if (Math.hypot(x - cx, y - cy) > r - 4) continue;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.strokeStyle = "#7ef0c9"; ctx.lineWidth = 2.2; ctx.stroke();
  }
  ctx.translate(cx, cy); ctx.rotate(flight.headingDeg * Math.PI / 180);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8, 10); ctx.lineTo(0, 5); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#cfe4f2"; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("N", cx, cy - r - 7);
}
