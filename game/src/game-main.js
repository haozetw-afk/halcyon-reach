// Halcyon Reach — main state machine: title, hangar, sortie board, campaign,
// flight (chase / cockpit / tower cameras), pause, map and graded debrief.
// 36 aircraft, 60 airfields, 720 sorties, 48 chapters, 12 modes, 16 weathers.

import { AIRCRAFT } from "./aircraft-data.js";
import { CAMPAIGN, MODES, SORTIES, sortiesForMode } from "./missions.js";
import { AIRFIELDS, WEATHERS } from "./world-data.js";
import { createFlight, gradeLanding, makeRings, ringPassed, stepFlight } from "./flight-model.js";
import { drawClouds, drawRunwayAhead, drawSky, drawTargetRing, drawTerrain, regionOf } from "./terrain-render.js";
import { drawAircraftChase, roundRect } from "./aircraft-render.js";
import { drawCockpitFrame, drawHudTapes, drawMinimap } from "./cockpit-hud.js";
import { drawCampaignMap, drawDebrief, drawHangarScreen, drawSortieBoard, drawTitleScreen, panel } from "./menus.js";
import { FlightAudio } from "./audio.js";
import { PilotInput } from "./input.js";

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const input = new PilotInput(canvas);
const audio = new FlightAudio();
document.getElementById("fallback").style.display = "none";

const state = {
  screen: "title", timeSec: 0, menuIndex: 0,
  aircraftIndex: 17, mode: "cargo", sortieIndex: 0, boardOffset: 0,
  boardList: sortiesForMode("cargo"), campaignIndex: 0,
  funds: 2400, flown: 0, achievements: [0, 6, 16],
  flight: null, sortie: null, rings: [], camera: "chase",
  paused: false, showMap: false, lastResult: null, message: "", messageUntil: 0,
  combo: 0, stallBeepAt: 0,
};

function saveProgress() {
  try {
    localStorage.setItem("halcyon-reach", JSON.stringify({
      funds: state.funds, flown: state.flown, aircraftIndex: state.aircraftIndex,
    }));
  } catch { /* private mode: progress simply does not persist */ }
}
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem("halcyon-reach") || "null");
    if (saved) Object.assign(state, saved);
  } catch { /* fresh pilot */ }
}
loadProgress();

export function startSortie(sortie) {
  const aircraft = AIRCRAFT[state.aircraftIndex];
  const from = AIRFIELDS[sortie.from];
  const weather = WEATHERS[sortie.weatherIndex];
  state.sortie = sortie;
  state.flight = createFlight(aircraft, from, weather);
  if (sortie.mode === "glider") { state.flight.engineOn = false; state.flight.throttle = 0; state.flight.altitudeFt += 3200; }
  state.rings = makeRings(from, AIRFIELDS[sortie.to], sortie.rings);
  state.combo = 0;
  state.screen = "flight";
  state.paused = false;
  say(`${from.name} tower: cleared for departure — ${sortie.title}`);
  audio.ensureStarted(); audio.radioBlip();
}

function say(text) {
  state.message = text;
  state.messageUntil = state.timeSec + 5;
}

function finishSortie() {
  const flight = state.flight, sortie = state.sortie;
  const landing = gradeLanding(flight, AIRFIELDS[sortie.to]);
  const ringsHit = state.rings.filter((r) => r.hit).length;
  const reward = Math.round(sortie.reward * (0.35 + 0.65 * ringsHit / Math.max(1, state.rings.length)) + landing.points * 0.4);
  state.funds += reward;
  state.flown += 1;
  state.lastResult = {
    title: sortie.title, grade: landing.grade, points: landing.points,
    rings: ringsHit, ringsTotal: state.rings.length,
    minutes: Math.max(1, Math.round(flight.timeSec / 60)),
    distanceNm: Math.round(flight.distanceNm * 10) / 10, reward,
  };
  audio.touchdown(landing.grade);
  saveProgress();
  state.screen = "debrief";
}

function updateFlight(dt) {
  const flight = state.flight, aircraft = AIRCRAFT[state.aircraftIndex];
  if (input.justPressed("KeyF")) { flight.flaps = (flight.flaps + 1) % 3; say("Flaps " + ["up", "takeoff", "landing"][flight.flaps]); }
  if (input.justPressed("KeyG")) { flight.gearDown = !flight.gearDown; say(flight.gearDown ? "Gear down, three greens" : "Gear up"); }
  flight.brake = input.down("KeyB");
  if (input.justPressed("KeyC")) {
    state.camera = { chase: "cockpit", cockpit: "tower", tower: "chase" }[state.camera];
    say("Camera: " + state.camera);
  }
  if (input.justPressed("KeyM")) state.showMap = !state.showMap;
  if (input.justPressed("KeyP")) state.paused = !state.paused;
  if (input.justPressed("KeyN")) say(audio.toggleMute() ? "Sound off" : "Sound on");
  if (state.paused) return;
  stepFlight(flight, aircraft, input.flightControls(), dt);
  audio.updateEngine(flight.throttle, flight.speedKt, flight.engineOn);
  if (flight.stalled && state.timeSec > state.stallBeepAt) {
    audio.stallWarning(); state.stallBeepAt = state.timeSec + 1.4;
  }
  const next = state.rings.find((r) => !r.hit);
  if (next && ringPassed(flight, next)) {
    next.hit = true; state.combo += 1; flight.ringsHit += 1;
    flight.score += 120 + state.combo * 25;
    audio.ringChime(state.combo);
    say(`Ring ${next.id + 1} threaded — combo x${state.combo}`);
  }
  const dest = AIRFIELDS[state.sortie.to];
  const distDest = Math.hypot(flight.x - dest.x, flight.y - dest.y);
  if (flight.onGround && flight.speedKt < 24 && flight.timeSec > 12) finishSortie();
  else if (flight.damage >= 100) { flight.damage = 100; finishSortie(); }
  else if (distDest < 2 && flight.aglFt < 60 && flight.speedKt < 40) finishSortie();
}

function objectiveText() {
  const flight = state.flight, sortie = state.sortie;
  const next = state.rings.find((r) => !r.hit);
  const dest = AIRFIELDS[sortie.to];
  if (next) {
    const dist = Math.max(1, Math.round(Math.hypot(next.x - flight.x, next.y - flight.y) / 6));
    return `◆ Ring ${next.id + 1}/${state.rings.length} · ${dist} nm · ${next.altitudeFt} ft — then land at ${dest.name}`;
  }
  const dist = Math.max(1, Math.round(Math.hypot(dest.x - flight.x, dest.y - flight.y) / 6));
  return `◆ All rings threaded — land at ${dest.name} RWY ${String(Math.round(dest.runwayHeading / 10)).padStart(2, "0")} · ${dist} nm · gear ${flight.gearDown ? "DOWN" : "UP"}`;
}

function drawFlight() {
  const flight = state.flight, aircraft = AIRCRAFT[state.aircraftIndex];
  const dest = AIRFIELDS[state.sortie.to];
  const weather = WEATHERS[state.sortie.weatherIndex];
  const region = regionOf(dest);
  drawSky(ctx, W, H, weather, state.timeSec, flight.headingDeg);
  const horizon = drawTerrain(ctx, W, H, flight, region, weather);
  drawClouds(ctx, W, H, weather, state.timeSec, flight.bank);
  drawRunwayAhead(ctx, W, H, horizon, flight, dest);
  const next = state.rings.find((r) => !r.hit);
  for (const ring of state.rings) drawTargetRing(ctx, W, H, flight, ring, ring === next);
  if (state.camera === "chase") {
    drawAircraftChase(ctx, W / 2, H * 0.58, 0.92, aircraft, flight, state.timeSec);
  } else if (state.camera === "tower") {
    drawAircraftChase(ctx, W * 0.42, H * 0.42, 0.5, aircraft, flight, state.timeSec);
    ctx.fillStyle = "rgba(6,20,32,.7)"; roundRect(ctx, 34, H - 92, 430, 56, 12); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.font = "700 19px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText(`${dest.name} tower cam · ${aircraft.name} on final`, 56, H - 58);
  } else {
    drawCockpitFrame(ctx, W, H, flight, aircraft);
  }
  drawHudTapes(ctx, W, H, flight, aircraft, objectiveText());
  drawMinimap(ctx, W - 104, 116, 72, flight, AIRFIELDS, dest, state.rings);
  // sortie identity strip: scale and stakes, readable at a glance
  ctx.fillStyle = "rgba(6,20,32,.68)"; roundRect(ctx, 26, 16, 398, 74, 13); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.5)"; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "700 20px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText(state.sortie.title, 46, 46);
  ctx.fillStyle = "#cfe4f2"; ctx.font = "600 15.5px system-ui, sans-serif";
  ctx.fillText(`${aircraft.name} · ${weather.name} · ${state.sortie.reward} cr`, 46, 72);
  if (state.message && state.timeSec < state.messageUntil) {
    ctx.fillStyle = "rgba(6,20,32,.78)"; roundRect(ctx, W / 2 - 340, H - 252, 680, 42, 11); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.font = "600 17.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(state.message, W / 2, H - 225);
  }
  if (state.showMap) drawFlightMap();
  if (state.paused) {
    ctx.fillStyle = "rgba(4,14,24,.62)"; ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 300, H / 2 - 150, 600, 300, null);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 44px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("PAUSED", W / 2, H / 2 - 70);
    ctx.fillStyle = "#cfe4f2"; ctx.font = "500 18px system-ui, sans-serif";
    ["W/S throttle · arrows pitch & bank · Q/E rudder", "F flaps · G gear · B brakes · C camera · M map",
     "Thread the rings, then land slow, aligned, gear down.", "P resume · Esc abandon sortie"].forEach((line, i) =>
      ctx.fillText(line, W / 2, H / 2 - 18 + i * 34));
  }
}

function drawFlightMap() {
  panel(ctx, W / 2 - 420, 90, 840, 620, "CHART — 60 AIRFIELDS · 12 REGIONS");
  for (const field of AIRFIELDS) {
    const x = W / 2 + field.x * 0.62, y = 400 + field.y * 0.46;
    if (x < W / 2 - 400 || x > W / 2 + 400 || y < 150 || y > 690) continue;
    ctx.beginPath(); ctx.arc(x, y, field === AIRFIELDS[state.sortie.to] ? 7 : 3.6, 0, Math.PI * 2);
    ctx.fillStyle = field === AIRFIELDS[state.sortie.to] ? "#ffd166" : "#8fe8ff"; ctx.fill();
    if (field.id % 5 === 0) {
      ctx.fillStyle = "#d9ecfa"; ctx.font = "600 13px system-ui, sans-serif"; ctx.textAlign = "left";
      ctx.fillText(field.name, x + 9, y + 4);
    }
  }
  const px = W / 2 + state.flight.x * 0.62, py = 400 + state.flight.y * 0.46;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(px, py - 13); ctx.lineTo(px + 9, py + 10); ctx.lineTo(px - 9, py + 10); ctx.closePath(); ctx.fill();
}

function updateMenus() {
  if (state.screen === "title") {
    if (input.justPressed("ArrowDown", "KeyS")) { state.menuIndex = (state.menuIndex + 1) % 4; audio.uiClick(); }
    if (input.justPressed("ArrowUp", "KeyW")) { state.menuIndex = (state.menuIndex + 3) % 4; audio.uiClick(); }
    if (input.justPressed("Enter", "Space")) {
      audio.ensureStarted(); audio.uiClick();
      state.screen = ["board", "hangar", "board", "campaign"][state.menuIndex];
      if (state.menuIndex === 0) startSortie(state.boardList[state.sortieIndex] || SORTIES[0]);
    }
  } else if (state.screen === "hangar") {
    if (input.justPressed("ArrowRight", "KeyD")) state.aircraftIndex = (state.aircraftIndex + 1) % AIRCRAFT.length;
    if (input.justPressed("ArrowLeft", "KeyA")) state.aircraftIndex = (state.aircraftIndex + AIRCRAFT.length - 1) % AIRCRAFT.length;
    if (input.justPressed("ArrowDown")) state.aircraftIndex = (state.aircraftIndex + 3) % AIRCRAFT.length;
    if (input.justPressed("ArrowUp")) state.aircraftIndex = (state.aircraftIndex + AIRCRAFT.length - 3) % AIRCRAFT.length;
    if (input.justPressed("Enter")) { saveProgress(); state.screen = "board"; }
    if (input.justPressed("Escape")) state.screen = "title";
  } else if (state.screen === "board") {
    if (input.justPressed("Tab")) {
      const modes = MODES.map((m) => m.id);
      state.mode = modes[(modes.indexOf(state.mode) + 1) % modes.length];
      state.boardList = sortiesForMode(state.mode);
      state.sortieIndex = 0; state.boardOffset = 0;
    }
    if (input.justPressed("ArrowDown", "KeyS")) state.sortieIndex = Math.min(state.boardList.length - 1, state.sortieIndex + 1);
    if (input.justPressed("ArrowUp", "KeyW")) state.sortieIndex = Math.max(0, state.sortieIndex - 1);
    if (state.sortieIndex < state.boardOffset) state.boardOffset = state.sortieIndex;
    if (state.sortieIndex > state.boardOffset + 8) state.boardOffset = state.sortieIndex - 8;
    if (input.justPressed("Enter")) startSortie(state.boardList[state.sortieIndex]);
    if (input.justPressed("Escape")) state.screen = "title";
  } else if (state.screen === "campaign") {
    if (input.justPressed("ArrowDown", "KeyS")) state.campaignIndex = Math.min(CAMPAIGN.length - 1, state.campaignIndex + 1);
    if (input.justPressed("ArrowUp", "KeyW")) state.campaignIndex = Math.max(0, state.campaignIndex - 1);
    if (input.justPressed("Enter")) startSortie(SORTIES[CAMPAIGN[state.campaignIndex].sortieId]);
    if (input.justPressed("Escape")) state.screen = "title";
  } else if (state.screen === "debrief") {
    if (input.justPressed("Enter")) state.screen = "board";
    if (input.justPressed("KeyH")) state.screen = "hangar";
    if (input.justPressed("Escape")) state.screen = "title";
  } else if (state.screen === "flight" && input.justPressed("Escape")) {
    state.screen = "board"; state.flight = null;
  }
}

// Deterministic screenshot states (?shot=cover|hangar|board|campaign|debrief):
// the same code paths a player reaches, posed at a photogenic moment.
function applyShotState(shot) {
  state.timeSec = 42;
  if (shot === "cover" || shot === "cockpit") {
    state.aircraftIndex = 17;
    startSortie(SORTIES.find((s) => s.mode === "nightmail" && s.rings >= 6) || SORTIES[4]);
    const dest = AIRFIELDS[state.sortie.to];
    state.flight.x = dest.x - 13; state.flight.y = dest.y + 17;
    state.flight.altitudeFt = 3850; state.flight.headingDeg = dest.runwayHeading;
    state.flight.speedKt = 148; state.flight.throttle = 0.68;
    state.flight.bank = 0.34; state.flight.pitch = 0.06;
    state.flight.verticalFpm = 380; state.flight.gearDown = true; state.flight.flaps = 1;
    state.rings.forEach((ring, i) => {
      ring.hit = i < 2;
      if (i >= 2) {
        const ahead = 15 + (i - 2) * 17, sway = (i % 2 ? -1 : 1) * (i - 2) * 3.4;
        const rad = dest.runwayHeading * Math.PI / 180;
        ring.x = state.flight.x + Math.sin(rad) * ahead + Math.cos(rad) * sway;
        ring.y = state.flight.y - Math.cos(rad) * ahead + Math.sin(rad) * sway;
        ring.altitudeFt = 3750 + (i - 2) * 260;
      }
    });
    state.camera = shot === "cockpit" ? "cockpit" : "chase";
    state.message = ""; state.messageUntil = 0;
  } else if (shot === "hangar") {
    state.aircraftIndex = 17; state.screen = "hangar";
  } else if (shot === "board") {
    state.mode = "cargo"; state.boardList = sortiesForMode("cargo");
    state.sortieIndex = 3; state.boardOffset = 0; state.screen = "board";
  } else if (shot === "campaign") {
    state.campaignIndex = 21; state.screen = "campaign";
  } else if (shot === "debrief") {
    state.lastResult = {
      title: "Carry the mail to Lantern Bay", grade: "GREASED IT", points: 1000,
      rings: 7, ringsTotal: 7, minutes: 9, distanceNm: 64.2, reward: 1480,
    };
    state.screen = "debrief";
  } else if (shot === "title") {
    state.screen = "title";
  }
}
const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) applyShotState(shotParam);

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!shotParam) state.timeSec += dt;
  updateMenus();
  if (state.screen === "flight" && state.flight) {
    if (!shotParam) updateFlight(dt);
    drawFlight();
  } else if (state.screen === "hangar") drawHangarScreen(ctx, W, H, state);
  else if (state.screen === "board") drawSortieBoard(ctx, W, H, state);
  else if (state.screen === "campaign") drawCampaignMap(ctx, W, H, state);
  else if (state.screen === "debrief") drawDebrief(ctx, W, H, state);
  else drawTitleScreen(ctx, W, H, state);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for smoke tests: counts prove the advertised scale is real data.
window.__halcyon = { AIRCRAFT, AIRFIELDS, SORTIES, CAMPAIGN, MODES, WEATHERS, state, startSortie };
