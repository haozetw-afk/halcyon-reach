// Halcyon Reach world atlas: 12 regions, 60 named airfields, 16 weather systems.
// Every airfield is a real departure and destination: coordinates, runway heading,
// elevation, surface and regional weather bias all feed the flight model and renderer.

export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
}

export const REGIONS = [
  { name: "Aurora Fjord", biome: "fjord", sky: "#16324e", sea: "#0d3a52", land: "#2e5d4b", peak: "#dfeaf2", accent: "#7ef0c9" },
  { name: "Ember Coast", biome: "volcanic", sky: "#3a2438", sea: "#17384e", land: "#4a3a34", peak: "#8a5a48", accent: "#ffb36b" },
  { name: "Glasswater Isles", biome: "lagoon", sky: "#17456b", sea: "#0e6b7a", land: "#3f7d5a", peak: "#e8e3c8", accent: "#8fe8ff" },
  { name: "Pinefall Highlands", biome: "forest", sky: "#1d3a4a", sea: "#14425c", land: "#27543c", peak: "#cfe0d8", accent: "#b7e39a" },
  { name: "Saffron Steppe", biome: "steppe", sky: "#4a3a52", sea: "#1c4a63", land: "#8a6f3f", peak: "#e5cf9e", accent: "#ffd98a" },
  { name: "Mistral Cliffs", biome: "cliff", sky: "#24384f", sea: "#103c5c", land: "#55606b", peak: "#e6edf2", accent: "#a8c8ff" },
  { name: "Lantern Bay", biome: "harbour", sky: "#1b2c52", sea: "#0f3d5e", land: "#33546b", peak: "#d8e2ea", accent: "#ffd166" },
  { name: "Frostmere Tundra", biome: "tundra", sky: "#2a3d5c", sea: "#16405e", land: "#7d8b8a", peak: "#ffffff", accent: "#c9f2ff" },
  { name: "Cinder Dunes", biome: "desert", sky: "#51384a", sea: "#1a4a66", land: "#a97c46", peak: "#ecc98f", accent: "#ffcf87" },
  { name: "Verdigris Delta", biome: "delta", sky: "#173f4a", sea: "#0d5c63", land: "#2f6b4f", peak: "#d9e8c9", accent: "#9df0b3" },
  { name: "Obsidian Reach", biome: "basalt", sky: "#141c33", sea: "#0c2f4a", land: "#2c3138", peak: "#9fb2c4", accent: "#b49aff" },
  { name: "Halcyon Capital", biome: "capital", sky: "#1e3a5f", sea: "#12486b", land: "#3a5f52", peak: "#eef3f6", accent: "#ffe9a8" },
];

const FIELD_STEMS = [
  ["Northlight", "Kestrelwick", "Sablefjord", "Aurora Gate", "Tern Hollow"],
  ["Emberfall", "Ashcombe", "Cinder Port", "Magma Flats", "Sootwing"],
  ["Glasswater", "Coral Shelf", "Tideglass", "Pearl Anchorage", "Lagoon Crown"],
  ["Pinefall", "Wolfpine", "Highmere", "Fern Hollow", "Stonepine"],
  ["Saffron", "Wheatmere", "Amber Steppe", "Kite Field", "Sunbarrow"],
  ["Mistral", "Galehead", "Cliffhaven", "Windspire", "Breaker Point"],
  ["Lantern Bay", "Harbourlight", "Beacon Row", "Ferrywick", "Lampmere"],
  ["Frostmere", "Whiteout", "Icebell", "Snowharbour", "Glacier Toe"],
  ["Cinder Dunes", "Mirage Flats", "Dunewatch", "Oasis Strip", "Sandspire"],
  ["Verdigris", "Reedwater", "Delta Crown", "Marshlight", "Silt Haven"],
  ["Obsidian", "Basalt Gate", "Nightspire", "Void Harbour", "Eclipse Flats"],
  ["Halcyon Capital", "Meridian Row", "Crownfield", "Solace Gate", "Regent Harbour"],
];

const SURFACES = ["asphalt", "grass", "gravel", "ice", "sand", "seaplane dock", "carrier deck", "boardwalk"];

export const AIRFIELDS = REGIONS.flatMap((region, regionIndex) =>
  FIELD_STEMS[regionIndex].map((stem, slot) => {
    const rand = seededRandom(1000 + regionIndex * 97 + slot * 13);
    const angle = (regionIndex / REGIONS.length) * Math.PI * 2 + slot * 0.21;
    const radius = 260 + regionIndex * 34 + slot * 58;
    return {
      id: regionIndex * 5 + slot,
      name: stem,
      code: stem.replace(/[^A-Z]/gi, "").slice(0, 3).toUpperCase() + (regionIndex * 5 + slot),
      region: regionIndex,
      x: Math.round(Math.cos(angle) * radius + (rand() - 0.5) * 90),
      y: Math.round(Math.sin(angle) * radius + (rand() - 0.5) * 90),
      elevationFt: Math.round(40 + rand() * 2400),
      runwayHeading: Math.round(rand() * 35) * 10,
      runwayLengthM: Math.round(620 + rand() * 1900),
      surface: SURFACES[Math.floor(rand() * SURFACES.length)],
      towerFreq: (118 + rand() * 18).toFixed(2),
      lights: rand() > 0.25,
      fuel: rand() > 0.15,
      population: Math.round(400 + rand() * 48000),
    };
  }),
);

export const WEATHERS = [
  { name: "Dawn calm", windKt: 4, gustKt: 2, visibilityKm: 40, turbulence: 0.05, cloud: 0.15, precip: "none", light: "dawn" },
  { name: "Golden hour", windKt: 7, gustKt: 3, visibilityKm: 36, turbulence: 0.08, cloud: 0.25, precip: "none", light: "golden" },
  { name: "Aurora night", windKt: 6, gustKt: 2, visibilityKm: 44, turbulence: 0.04, cloud: 0.1, precip: "none", light: "aurora" },
  { name: "Sea breeze", windKt: 14, gustKt: 6, visibilityKm: 30, turbulence: 0.18, cloud: 0.35, precip: "none", light: "day" },
  { name: "Mistral gale", windKt: 28, gustKt: 14, visibilityKm: 24, turbulence: 0.42, cloud: 0.45, precip: "none", light: "day" },
  { name: "Fjord fog", windKt: 5, gustKt: 2, visibilityKm: 3, turbulence: 0.1, cloud: 0.9, precip: "fog", light: "dawn" },
  { name: "Lantern rain", windKt: 12, gustKt: 7, visibilityKm: 12, turbulence: 0.24, cloud: 0.8, precip: "rain", light: "dusk" },
  { name: "Storm cell", windKt: 34, gustKt: 22, visibilityKm: 8, turbulence: 0.75, cloud: 0.95, precip: "storm", light: "dusk" },
  { name: "Snow squall", windKt: 18, gustKt: 11, visibilityKm: 5, turbulence: 0.38, cloud: 0.85, precip: "snow", light: "day" },
  { name: "Thermal noon", windKt: 8, gustKt: 5, visibilityKm: 38, turbulence: 0.22, cloud: 0.4, precip: "none", light: "day" },
  { name: "Dust veil", windKt: 16, gustKt: 9, visibilityKm: 9, turbulence: 0.3, cloud: 0.55, precip: "dust", light: "golden" },
  { name: "Moonlit still", windKt: 3, gustKt: 1, visibilityKm: 42, turbulence: 0.03, cloud: 0.12, precip: "none", light: "night" },
  { name: "Crosswind lesson", windKt: 20, gustKt: 8, visibilityKm: 28, turbulence: 0.28, cloud: 0.3, precip: "none", light: "day" },
  { name: "Harbour haze", windKt: 9, gustKt: 4, visibilityKm: 14, turbulence: 0.14, cloud: 0.6, precip: "haze", light: "golden" },
  { name: "Volcanic ash drift", windKt: 13, gustKt: 6, visibilityKm: 10, turbulence: 0.34, cloud: 0.7, precip: "ash", light: "dusk" },
  { name: "Polar clear", windKt: 11, gustKt: 4, visibilityKm: 48, turbulence: 0.12, cloud: 0.08, precip: "none", light: "aurora" },
];

export function terrainHeightAt(x, y) {
  const ridge = Math.sin(x * 0.011) * Math.cos(y * 0.013) * 900;
  const hills = Math.sin((x + y) * 0.004) * 520;
  const detail = Math.sin(x * 0.05) * Math.cos(y * 0.043) * 120;
  return Math.max(0, 420 + ridge + hills + detail);
}

export function distanceNm(a, b) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 6);
}

export function bearingDeg(from, to) {
  const deg = Math.atan2(to.x - from.x, -(to.y - from.y)) * 180 / Math.PI;
  return Math.round((deg + 360) % 360);
}
