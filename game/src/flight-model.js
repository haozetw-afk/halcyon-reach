// Halcyon Reach flight model: throttle, pitch, bank, stall, thermals, wind,
// fuel burn, flap/gear drag, damage and a graded landing judgement.

import { terrainHeightAt } from "./world-data.js";

export function createFlight(aircraft, fromField, weather) {
  return {
    x: fromField.x, y: fromField.y + 26,
    altitudeFt: Math.max(fromField.elevationFt + 1500, 3300),
    headingDeg: fromField.runwayHeading,
    speedKt: Math.round(aircraft.cruiseKt * 0.72),
    verticalFpm: 240,
    throttle: 0.62, pitch: 0.08, bank: 0,
    flaps: 0, gearDown: true, brake: false,
    fuelGal: aircraft.fuelGal, damage: 0,
    engineOn: true, stalled: false, onGround: false,
    windKt: weather.windKt, gustKt: weather.gustKt, turbulence: weather.turbulence,
    timeSec: 0, distanceNm: 0, ringsHit: 0, score: 0,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function stepFlight(flight, aircraft, input, dt) {
  flight.timeSec += dt;
  if (input.throttleUp) flight.throttle = clamp(flight.throttle + dt * 0.55, 0, 1);
  if (input.throttleDown) flight.throttle = clamp(flight.throttle - dt * 0.55, 0, 1);
  if (input.pitchUp) flight.pitch = clamp(flight.pitch + dt * 0.7, -0.55, 0.6);
  if (input.pitchDown) flight.pitch = clamp(flight.pitch - dt * 0.7, -0.55, 0.6);
  if (!input.pitchUp && !input.pitchDown) flight.pitch *= Math.pow(0.35, dt);
  const bankTarget = (input.bankLeft ? -1 : 0) + (input.bankRight ? 1 : 0);
  flight.bank += (bankTarget * 0.95 * aircraft.agility - flight.bank) * Math.min(1, dt * 3.2);
  if (input.rudderLeft) flight.headingDeg -= dt * 9;
  if (input.rudderRight) flight.headingDeg += dt * 9;

  const flapLift = flight.flaps * 7;
  const stallSpeed = aircraft.stallKt - flapLift;
  flight.stalled = flight.speedKt < stallSpeed && !flight.onGround;

  const drag = flight.flaps * 13 + (flight.gearDown ? 8 : 0) + Math.abs(flight.bank) * 15;
  const poweredTarget = 54 + flight.throttle * (aircraft.maxKt - 54) - drag - flight.pitch * 58;
  const glideTarget = 74 - flight.pitch * 66 - drag * 0.5;
  const targetSpeed = flight.engineOn && flight.fuelGal > 0 ? poweredTarget : glideTarget;
  flight.speedKt = clamp(flight.speedKt + (targetSpeed - flight.speedKt) * dt * 0.42, 0, aircraft.maxKt * 1.14);

  const thermal = Math.max(0, Math.sin(flight.x * 0.02) * Math.cos(flight.y * 0.017)) * 620;
  const lift = flight.stalled ? -1450 : flight.pitch * aircraft.climbFpm * 1.55;
  const sink = flight.engineOn ? 0 : 520;
  flight.verticalFpm += ((lift + thermal - sink) - flight.verticalFpm) * Math.min(1, dt * 1.8);

  const turnRate = flight.bank * 26 * clamp(flight.speedKt / 120, 0.35, 1.5);
  flight.headingDeg = (flight.headingDeg + turnRate * dt + 360) % 360;
  const rad = flight.headingDeg * Math.PI / 180;
  const groundKt = Math.max(0, flight.speedKt - flight.windKt * 0.35);
  flight.x += Math.sin(rad) * groundKt * dt * 0.055;
  flight.y -= Math.cos(rad) * groundKt * dt * 0.055;
  flight.distanceNm += groundKt * dt / 3600;
  flight.altitudeFt += flight.verticalFpm * dt / 60;

  if (flight.engineOn && flight.fuelGal > 0) {
    flight.fuelGal = Math.max(0, flight.fuelGal - dt * (0.006 + flight.throttle * 0.02));
    if (flight.fuelGal === 0) flight.engineOn = false;
  }

  const groundFt = terrainHeightAt(flight.x, flight.y);
  flight.groundFt = groundFt;
  flight.aglFt = flight.altitudeFt - groundFt;
  if (flight.aglFt <= 0) {
    flight.altitudeFt = groundFt;
    flight.onGround = true;
    if (flight.verticalFpm < -950) flight.damage = Math.min(100, flight.damage + 55);
    else if (flight.verticalFpm < -620) flight.damage = Math.min(100, flight.damage + 22);
    flight.verticalFpm = 0;
    flight.speedKt = Math.max(0, flight.speedKt - dt * (flight.brake ? 46 : 13));
    if (flight.throttle > 0.72 && flight.speedKt > stallSpeed + 12) {
      flight.onGround = false;
      flight.altitudeFt += 26;
      flight.verticalFpm = 420;
    }
  } else {
    flight.onGround = false;
  }
  return flight;
}

export function gradeLanding(flight, destField) {
  const dist = Math.hypot(flight.x - destField.x, flight.y - destField.y);
  const headingError = Math.abs(((flight.headingDeg - destField.runwayHeading + 540) % 360) - 180);
  const aligned = headingError < 28 || headingError > 152;
  const gentle = Math.abs(flight.verticalFpm) < 520;
  const slow = flight.speedKt < 96;
  const near = dist < 7.5;
  let grade = "—", points = 0;
  if (near && aligned && gentle && slow && flight.gearDown) { grade = "GREASED IT"; points = 1000; }
  else if (near && gentle && slow) { grade = "SAFE ARRIVAL"; points = 720; }
  else if (near) { grade = "FIRM BUT HOME"; points = 430; }
  else if (dist < 16) { grade = "OFF-FIELD LANDING"; points = 180; }
  else { grade = "NOT AT THE FIELD"; points = 40; }
  if (!flight.gearDown && near) { grade = "BELLY LANDING"; points = Math.min(points, 240); }
  return { grade, points, dist: Math.round(dist * 10) / 10, headingError: Math.round(headingError), aligned, gentle, slow, near };
}

export function ringPassed(flight, ring) {
  const dx = flight.x - ring.x, dy = flight.y - ring.y;
  const dz = (flight.altitudeFt - ring.altitudeFt) / 900;
  return Math.hypot(dx, dy, dz) < ring.radius;
}

export function makeRings(fromField, destField, count) {
  const rings = [];
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const sway = Math.sin(t * Math.PI * 2.2) * 16;
    rings.push({
      id: i - 1,
      x: fromField.x + (destField.x - fromField.x) * t + sway,
      y: fromField.y + (destField.y - fromField.y) * t + Math.cos(t * Math.PI * 1.7) * 11,
      altitudeFt: Math.round(1500 + Math.sin(t * Math.PI) * 2600 + (i % 3) * 420),
      radius: 6.5 - Math.min(2.4, i * 0.16),
      hit: false,
    });
  }
  return rings;
}
