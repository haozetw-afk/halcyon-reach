// Halcyon Reach sortie board: 720 playable sorties (60 airfields x 12 archetypes),
// a 48-chapter campaign, and 12 distinct modes. Every sortie is generated from real
// airfield data with its own destination, rings, cargo, weather, reward and briefing.

import { AIRFIELDS, REGIONS, WEATHERS, bearingDeg, distanceNm, seededRandom } from "./world-data.js";

export const MODES = [
  { id: "campaign", name: "Campaign", goal: "Fly the 48-chapter story of the Reach" },
  { id: "free", name: "Free Flight", goal: "No clock, no cargo — just the sky" },
  { id: "rings", name: "Ring Race", goal: "Thread every glowing ring against the clock" },
  { id: "cargo", name: "Cargo Run", goal: "Deliver freight intact and on time" },
  { id: "rescue", name: "Rescue", goal: "Find the beacon, land close, lift them home" },
  { id: "firewatch", name: "Firewatch", goal: "Spot smoke columns and douse the ridge" },
  { id: "photo", name: "Photo Survey", goal: "Frame landmarks inside the viewfinder" },
  { id: "storm", name: "Storm Run", goal: "Ride the cell edge and bring the mail through" },
  { id: "nightmail", name: "Night Mail", goal: "Lantern strips, aurora skies, letters by dawn" },
  { id: "glider", name: "Glider Thermals", goal: "Engine off: surf lift from ridge to ridge" },
  { id: "carrier", name: "Deck Trap", goal: "Catch the wire on the harbour carrier" },
  { id: "timetrial", name: "Time Trial", goal: "One route, one ghost, no excuses" },
];

const ARCHETYPES = [
  { mode: "cargo", verb: "Deliver", cargo: "medical crates", rings: 4 },
  { mode: "rings", verb: "Race", cargo: "timing beacon", rings: 9 },
  { mode: "rescue", verb: "Rescue", cargo: "rescue hoist", rings: 3 },
  { mode: "photo", verb: "Photograph", cargo: "camera gimbal", rings: 6 },
  { mode: "nightmail", verb: "Carry the mail to", cargo: "night mail sacks", rings: 5 },
  { mode: "firewatch", verb: "Patrol for fire over", cargo: "water bucket", rings: 4 },
  { mode: "storm", verb: "Brave the cell to", cargo: "storm instruments", rings: 7 },
  { mode: "glider", verb: "Glide to", cargo: "ballast only", rings: 8 },
  { mode: "carrier", verb: "Trap aboard at", cargo: "deck hook", rings: 3 },
  { mode: "timetrial", verb: "Time-trial to", cargo: "ghost recorder", rings: 10 },
  { mode: "cargo", verb: "Ferry", cargo: "harbour parts", rings: 5 },
  { mode: "rescue", verb: "Lift supplies to", cargo: "relief supplies", rings: 6 },
];

export const SORTIES = AIRFIELDS.flatMap((from) =>
  ARCHETYPES.map((arch, archIndex) => {
    const rand = seededRandom(7000 + from.id * 131 + archIndex * 17);
    const dest = AIRFIELDS[(from.id + 7 + archIndex * 5 + Math.floor(rand() * 9)) % AIRFIELDS.length];
    const weather = WEATHERS[Math.floor(rand() * WEATHERS.length)];
    const dist = Math.max(18, distanceNm(from, dest));
    const difficulty = 1 + Math.floor(rand() * 5);
    return {
      id: from.id * 12 + archIndex,
      title: `${arch.verb} ${dest.name}`,
      mode: arch.mode,
      from: from.id,
      to: dest.id,
      region: REGIONS[dest.region].name,
      distanceNm: dist,
      bearing: bearingDeg(from, dest),
      rings: arch.rings + Math.floor(rand() * 4),
      cargo: arch.cargo,
      cargoKg: Math.round(40 + rand() * 700),
      weather: weather.name,
      weatherIndex: WEATHERS.indexOf(weather),
      difficulty,
      reward: Math.round(180 + dist * 6 + difficulty * 140 + arch.rings * 35),
      parMinutes: Math.max(3, Math.round(dist / 2.4)),
      briefing: `${from.name} tower ${from.towerFreq}: depart runway ${String(Math.round(from.runwayHeading / 10)).padStart(2, "0")}, ` +
        `thread the rings, then land at ${dest.name} (${dest.surface}, ${dest.runwayLengthM} m). ${weather.name}, wind ${weather.windKt} kt.`,
    };
  }),
);

export const CAMPAIGN = REGIONS.flatMap((region, regionIndex) =>
  [0, 1, 2, 3].map((chapter) => {
    const sortie = SORTIES[(regionIndex * 5 + chapter) * 12 + chapter * 3];
    return {
      id: regionIndex * 4 + chapter,
      title: `${region.name} — Chapter ${chapter + 1}: ${["First Light", "The Long Crossing", "Weather Turning", "Home by Lantern"][chapter]}`,
      sortieId: sortie.id,
      region: region.name,
    };
  }),
);

export function sortiesForMode(modeId) {
  return modeId === "free" ? SORTIES.slice(0, 60) : SORTIES.filter((s) => s.mode === modeId);
}

export function dailySortie(daySeed) {
  return SORTIES[Math.abs(daySeed * 37) % SORTIES.length];
}
