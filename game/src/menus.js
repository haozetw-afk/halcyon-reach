// Halcyon Reach screens: title, hangar of 36 aircraft, the 720-sortie board,
// 12-region campaign map and the graded debrief. All drawn by the game's own code.

import { AIRCRAFT, ACHIEVEMENTS, UPGRADES } from "./aircraft-data.js";
import { CAMPAIGN, MODES, SORTIES } from "./missions.js";
import { AIRFIELDS, REGIONS } from "./world-data.js";
import { drawAircraftSide, roundRect } from "./aircraft-render.js";
import { drawClouds, drawSky } from "./terrain-render.js";

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "rgba(6,20,32,.78)"; roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "rgba(143,232,255,.42)"; ctx.lineWidth = 1.8; ctx.stroke();
  if (title) {
    ctx.fillStyle = "#ffe9a8"; ctx.font = "700 21px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText(title, x + 24, y + 38);
  }
}

export function drawTitleScreen(ctx, w, h, state) {
  drawSky(ctx, w, h, { light: "aurora", cloud: 0.3, precip: "none" }, state.timeSec, 24);
  drawClouds(ctx, w, h, { cloud: 0.35, precip: "none" }, state.timeSec, 0);
  // layered island silhouette
  for (const [base, amp, colour] of [[0.72, 90, "#1d4258"], [0.82, 70, "#14303f"], [0.94, 52, "#0c222e"]]) {
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 32) ctx.lineTo(x, h * base - Math.abs(Math.sin(x * 0.006 + amp)) * amp);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  }
  drawAircraftSide(ctx, w * 0.5, h * 0.62, 1.06, AIRCRAFT[state.aircraftIndex], state.timeSec);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,233,168,.95)"; ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText("P O L A R   A R C H I P E L A G O   A I R   S E R V I C E", w / 2, 86);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 96px Georgia, serif";
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18;
  ctx.fillText("HALCYON REACH", w / 2, 178);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#cfe9ff"; ctx.font = "600 25px system-ui, sans-serif";
  ctx.fillText("36 aircraft  ·  60 airfields  ·  12 regions  ·  720 sorties  ·  48 campaign chapters", w / 2, 224);
  const buttons = ["FLY A SORTIE", "HANGAR — 36 AIRCRAFT", "SORTIE BOARD — 720", "CAMPAIGN MAP — 12 REGIONS"];
  buttons.forEach((label, i) => {
    const bw = 430, bx = w / 2 - bw / 2, by = 262 + i * 58;
    ctx.fillStyle = i === state.menuIndex ? "#ffd166" : "rgba(8,30,48,.78)";
    roundRect(ctx, bx, by, bw, 46, 13); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.stroke();
    ctx.fillStyle = i === state.menuIndex ? "#17384e" : "#eaf4ff";
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillText(label, w / 2, by + 30);
  });
  ctx.fillStyle = "rgba(234,244,255,.88)"; ctx.font = "500 17px system-ui, sans-serif";
  ctx.fillText("W/S throttle · arrows / A,D pitch & bank · F flaps · G gear · C camera · M map · P pause · Enter select", w / 2, h - 34);
  ctx.fillText(`Pilot funds ${state.funds} cr · sorties flown ${state.flown} · achievements ${state.achievements.length}/${ACHIEVEMENTS.length}`, w / 2, h - 62);
}

export function drawHangarScreen(ctx, w, h, state) {
  backdrop(ctx, w, h, state);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 46px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("THE HANGAR", 54, 74);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillText("36 aircraft · 6 classes · every one flyable · funds " + state.funds + " cr", 56, 108);
  const selected = AIRCRAFT[state.aircraftIndex];
  panel(ctx, 54, 132, 760, 442, selected.name.toUpperCase() + " — " + selected.role);
  drawAircraftSide(ctx, 434, 302, 1.08, selected, state.timeSec);
  ctx.fillStyle = "#eaf4ff"; ctx.font = "500 19px system-ui, sans-serif";
  ctx.fillText(selected.blurb, 84, 446);
  const stats = [
    ["Cruise", selected.cruiseKt + " kt"], ["Max", selected.maxKt + " kt"], ["Stall", selected.stallKt + " kt"],
    ["Climb", selected.climbFpm + " fpm"], ["Fuel", selected.fuelGal + " gal"], ["Cargo", selected.cargoKg + " kg"],
    ["Seats", selected.seats], ["Engines", selected.engines], ["Price", selected.price ? selected.price + " cr" : "owned"],
  ];
  stats.forEach(([label, value], i) => {
    const x = 84 + (i % 3) * 240, y = 484 + Math.floor(i / 3) * 29;
    ctx.fillStyle = "#9fc2d8"; ctx.font = "600 15px system-ui, sans-serif"; ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = "#ffffff"; ctx.font = "700 19px system-ui, sans-serif"; ctx.fillText(String(value), x + 92, y);
  });
  // roster grid of all 36
  panel(ctx, 846, 132, 380, 560, "ROSTER 36 / 36");
  AIRCRAFT.forEach((craft, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 866 + col * 118, y = 184 + row * 37;
    ctx.fillStyle = i === state.aircraftIndex ? "#ffd166" : "rgba(255,255,255,.09)";
    roundRect(ctx, x, y, 110, 33, 8); ctx.fill();
    ctx.fillStyle = i === state.aircraftIndex ? "#17384e" : "#d9ecfa";
    ctx.font = "600 12.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(craft.name, x + 55, y + 21);
  });
  ctx.textAlign = "left";
  panel(ctx, 54, 592, 760, 100, "UPGRADES — " + UPGRADES.length + " FITTED IN THE WORKSHOP");
  ctx.fillStyle = "#cfe4f2"; ctx.font = "500 16.5px system-ui, sans-serif";
  ctx.fillText(UPGRADES.slice(0, 6).map((u) => u.name).join("  ·  "), 84, 656);
  ctx.fillText(UPGRADES.slice(6, 12).map((u) => u.name).join("  ·  "), 84, 680);
  footer(ctx, w, h, "←/→ choose aircraft · Enter fly this aircraft · Esc back");
}

export function drawSortieBoard(ctx, w, h, state) {
  backdrop(ctx, w, h, state);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 46px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("SORTIE BOARD", 54, 74);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillText("720 sorties · 60 airfields × 12 archetypes · 12 modes · 16 weather systems", 56, 108);
  // mode tabs
  MODES.forEach((mode, i) => {
    const x = 54 + (i % 6) * 196, y = 128 + Math.floor(i / 6) * 44;
    ctx.fillStyle = mode.id === state.mode ? "#ffd166" : "rgba(8,30,48,.8)";
    roundRect(ctx, x, y, 186, 36, 10); ctx.fill();
    ctx.fillStyle = mode.id === state.mode ? "#17384e" : "#d9ecfa";
    ctx.font = "700 15.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(mode.name, x + 93, y + 23);
  });
  ctx.textAlign = "left";
  const list = state.boardList;
  panel(ctx, 54, 228, 770, 464, "DEPARTURES — " + list.length + " IN THIS MODE");
  list.slice(state.boardOffset, state.boardOffset + 9).forEach((sortie, i) => {
    const y = 308 + i * 42, active = state.boardOffset + i === state.sortieIndex;
    ctx.fillStyle = active ? "rgba(255,209,102,.92)" : "rgba(255,255,255,.07)";
    roundRect(ctx, 76, y - 27, 726, 38, 9); ctx.fill();
    ctx.fillStyle = active ? "#17384e" : "#eaf4ff"; ctx.font = "700 17.5px system-ui, sans-serif";
    ctx.fillText(sortie.title, 92, y);
    ctx.font = "600 15px system-ui, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(`${sortie.distanceNm} nm · ${sortie.rings} rings · ${sortie.weather} · ${sortie.reward} cr`, 786, y);
    ctx.textAlign = "left";
  });
  const chosen = list[state.sortieIndex] || SORTIES[0];
  panel(ctx, 852, 228, 374, 464, "BRIEFING");
  const from = AIRFIELDS[chosen.from], to = AIRFIELDS[chosen.to];
  const lines = [
    chosen.title, "", `${from.name} (${from.code}) → ${to.name} (${to.code})`,
    `Region: ${chosen.region}`, `Bearing ${String(chosen.bearing).padStart(3, "0")}° · ${chosen.distanceNm} nm`,
    `Cargo: ${chosen.cargo} (${chosen.cargoKg} kg)`, `Weather: ${chosen.weather}`,
    `Difficulty: ${"★".repeat(chosen.difficulty)}${"☆".repeat(5 - chosen.difficulty)}`,
    `Par ${chosen.parMinutes} min · reward ${chosen.reward} cr`, "",
    ...wrapText(chosen.briefing, 34),
  ];
  ctx.font = "500 17px system-ui, sans-serif";
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? "#ffffff" : "#cfe4f2";
    if (i === 0) ctx.font = "700 20px system-ui, sans-serif"; else ctx.font = "500 17px system-ui, sans-serif";
    ctx.fillText(line, 880, 292 + i * 27);
  });
  footer(ctx, w, h, "↑/↓ choose sortie · Tab change mode · Enter take off · Esc back");
}

export function drawCampaignMap(ctx, w, h, state) {
  backdrop(ctx, w, h, state);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 46px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("CAMPAIGN — THE TWELVE REGIONS", 54, 74);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillText("48 chapters · 60 airfields · chapter " + (state.campaignIndex + 1) + " of 48 selected", 56, 108);
  panel(ctx, 54, 132, 800, 560, "ARCHIPELAGO CHART");
  // stylised chart: regions as island blobs, airfields as lit dots, route line
  REGIONS.forEach((region, i) => {
    const angle = i / REGIONS.length * Math.PI * 2;
    const cx = 454 + Math.cos(angle) * 268, cy = 412 + Math.sin(angle) * 196;
    ctx.fillStyle = region.land; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.ellipse(cx, cy, 86, 52, angle, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = region.accent;
    ctx.font = "700 14.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(region.name, cx, cy - 4);
    ctx.fillStyle = "#eaf4ff"; ctx.font = "500 12.5px system-ui, sans-serif";
    ctx.fillText(region.biome + " · 5 fields", cx, cy + 16);
  });
  ctx.textAlign = "left";
  for (const field of AIRFIELDS) {
    const x = 454 + field.x * 0.52, y = 412 + field.y * 0.4;
    if (x < 80 || x > 828 || y < 170 || y > 664) continue;
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd98a"; ctx.fill();
  }
  panel(ctx, 882, 132, 344, 560, "CHAPTERS");
  CAMPAIGN.slice(Math.max(0, state.campaignIndex - 4), Math.max(0, state.campaignIndex - 4) + 13).forEach((chapter, i) => {
    const idx = Math.max(0, state.campaignIndex - 4) + i;
    const y = 204 + i * 38;
    ctx.fillStyle = idx === state.campaignIndex ? "#ffd166" : "rgba(255,255,255,.08)";
    roundRect(ctx, 902, y - 24, 304, 32, 8); ctx.fill();
    ctx.fillStyle = idx === state.campaignIndex ? "#17384e" : "#d9ecfa";
    ctx.font = "600 13.5px system-ui, sans-serif";
    ctx.fillText(chapter.title, 914, y);
  });
  footer(ctx, w, h, "↑/↓ choose chapter · Enter fly it · Esc back");
}

export function drawDebrief(ctx, w, h, state) {
  backdrop(ctx, w, h, state);
  const result = state.lastResult;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8"; ctx.font = "600 23px system-ui, sans-serif";
  ctx.fillText("SORTIE DEBRIEF", w / 2, 104);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 72px Georgia, serif";
  ctx.fillText(result ? result.grade : "SAFE ARRIVAL", w / 2, 182);
  drawAircraftSide(ctx, w / 2, 330, 1.05, AIRCRAFT[state.aircraftIndex], state.timeSec);
  panel(ctx, w / 2 - 380, 452, 760, 216, null);
  const rows = result ? [
    ["Sortie", result.title], ["Rings threaded", result.rings + " / " + result.ringsTotal],
    ["Flight time", result.minutes + " min"], ["Distance", result.distanceNm + " nm"],
    ["Landing", result.grade + " · " + result.points + " pts"],
    ["Reward earned", result.reward + " cr"], ["Pilot funds", state.funds + " cr"],
  ] : [["Sortie", "—"]];
  rows.forEach(([label, value], i) => {
    const y = 496 + i * 27;
    ctx.textAlign = "left"; ctx.fillStyle = "#9fc2d8"; ctx.font = "600 16px system-ui, sans-serif";
    ctx.fillText(label.toUpperCase(), w / 2 - 330, y);
    ctx.textAlign = "right"; ctx.fillStyle = "#ffffff"; ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText(String(value), w / 2 + 330, y);
  });
  ctx.textAlign = "center"; ctx.fillStyle = "#eaf4ff"; ctx.font = "600 19px system-ui, sans-serif";
  ctx.fillText("Enter — back to the board · H — hangar · Esc — title", w / 2, h - 44);
}

function backdrop(ctx, w, h, state) {
  drawSky(ctx, w, h, { light: "dusk", cloud: 0.4, precip: "none" }, state.timeSec, 40);
  drawClouds(ctx, w, h, { cloud: 0.4, precip: "none" }, state.timeSec, 0);
  ctx.fillStyle = "rgba(5,16,26,.45)"; ctx.fillRect(0, 0, w, h);
}

function footer(ctx, w, h, text) {
  ctx.fillStyle = "rgba(234,244,255,.9)"; ctx.font = "600 17px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(text, w / 2, h - 30);
}

export function wrapText(text, width) {
  const words = text.split(" "), lines = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > width) { lines.push(line.trim()); line = word; }
    else line += " " + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
