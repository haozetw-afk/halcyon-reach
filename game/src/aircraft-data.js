// Halcyon Reach hangar: 36 flyable aircraft in 6 classes, each with its own
// speed, stall, climb, fuel, handling, cargo and livery. Unlocks are earned in play.

const CLASSES = [
  { role: "Trainer", baseSpeed: 118, stall: 48, climb: 780, fuel: 42, agility: 0.9, cargo: 120, price: 0 },
  { role: "Bush plane", baseSpeed: 142, stall: 44, climb: 1050, fuel: 64, agility: 0.95, cargo: 420, price: 900 },
  { role: "Seaplane", baseSpeed: 156, stall: 52, climb: 920, fuel: 88, agility: 0.78, cargo: 560, price: 1600 },
  { role: "Mail twin", baseSpeed: 196, stall: 62, climb: 1280, fuel: 130, agility: 0.72, cargo: 900, price: 3200 },
  { role: "Racer", baseSpeed: 268, stall: 78, climb: 2100, fuel: 58, agility: 1.25, cargo: 60, price: 5400 },
  { role: "Rescue lifter", baseSpeed: 172, stall: 50, climb: 1420, fuel: 180, agility: 0.66, cargo: 1600, price: 7600 },
];

const NAMES = [
  ["Kestrel Pup", "Ternlet", "Puffin Two", "Sparrowhawk S", "Fledgling", "Mothwing"],
  ["Briar Cub", "Mossback", "Gravel Hound", "Pine Mule", "Scree Runner", "Tundra Ox"],
  ["Glasswing", "Tide Skimmer", "Lagoon Heron", "Pearl Diver", "Salt Kite", "Harbour Gull"],
  ["Night Postman", "Meridian Twin", "Lantern Carrier", "Aurora Mail", "Solace Runner", "Crown Courier"],
  ["Vanta Dart", "Ember Streak", "Solstice Nine", "Cinder Arrow", "Halcyon V", "Meridian R"],
  ["Icebell Rescue", "Storm Shepherd", "Beacon Lifter", "Frost Angel", "Harbour Giant", "Aurora Medic"],
];

const LIVERIES = [
  ["#e8f2f8", "#1d6fb8", "#ffb36b"], ["#f4e8d8", "#b84a2e", "#2e5d4b"], ["#e2f4ee", "#0e7a6b", "#ffd166"],
  ["#ece6f8", "#5a3fa8", "#8fe8ff"], ["#f8e8ee", "#a82e5a", "#ffe9a8"], ["#e8eef8", "#24384f", "#7ef0c9"],
];

export const AIRCRAFT = CLASSES.flatMap((cls, classIndex) =>
  NAMES[classIndex].map((name, slot) => {
    const step = slot * 0.045;
    return {
      id: classIndex * 6 + slot,
      name,
      role: cls.role,
      cruiseKt: Math.round(cls.baseSpeed * (1 + step)),
      maxKt: Math.round(cls.baseSpeed * 1.28 * (1 + step)),
      stallKt: Math.round(cls.stall * (1 - slot * 0.012)),
      climbFpm: Math.round(cls.climb * (1 + step * 1.4)),
      fuelGal: Math.round(cls.fuel * (1 + slot * 0.08)),
      agility: Number((cls.agility * (1 + slot * 0.03)).toFixed(2)),
      cargoKg: Math.round(cls.cargo * (1 + slot * 0.12)),
      price: cls.price + slot * Math.round(cls.price * 0.35 + 120),
      seats: [2, 4, 6, 8, 1, 12][classIndex],
      engines: [1, 1, 2, 2, 1, 2][classIndex],
      floats: classIndex === 2,
      ski: classIndex === 5 || slot === 5,
      livery: LIVERIES[(classIndex + slot) % LIVERIES.length],
      blurb: `${cls.role} for ${["learning the Reach", "short rough strips", "lagoon and harbour work", "night mail contracts", "ring races against the clock", "rescue and heavy lift"][classIndex]}.`,
    };
  }),
);

export const UPGRADES = [
  "Polished prop", "Long-range tanks", "Tundra tyres", "Float step fairings", "Heated pitot",
  "Aurora floodlights", "Cargo pod", "Reinforced gear", "Quiet exhaust", "Glass cockpit",
  "Autopilot servo", "De-ice boots", "STOL wing kit", "Rescue hoist", "Camera gimbal",
  "Fire bucket", "Storm radar", "Tailwheel lock", "Oxygen bottles", "Ski conversion",
  "Night-vision visor", "Turbocharger", "Composite spars", "Golden livery trim",
].map((name, i) => ({ id: i, name, price: 250 + i * 180, effect: ["speed", "fuel", "landing", "handling"][i % 4] }));

export const ACHIEVEMENTS = [
  "First solo", "Ten landings", "Ring runner", "Night mail", "Storm survivor", "Greased it",
  "Fjord explorer", "Island hopper", "Cargo master", "Rescue hero", "Photo ace", "Fire watcher",
  "Glider heart", "Carrier trap", "Capital arrival", "Aurora witness", "Crosswind artist",
  "Fuel miser", "Speed demon", "Gentle hands", "Map maker", "Weather reader", "Long haul",
  "Short strip", "Seaplane skipper", "Ski pilot", "Dawn patrol", "Golden hour", "Moonlighter",
  "Twelve regions", "Sixty fields", "Hundred sorties", "Perfect circuit", "No scratch",
  "Thermal rider", "Harbour lights", "Volcano watcher", "Delta drifter", "Capital courier", "Legend of the Reach",
].map((name, i) => ({ id: i, name, reward: 100 + i * 40 }));
