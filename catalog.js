export const categories = {
  cars: {
    title: "Supercars",
    cover: "p1",
    stats: {
      power: ["Power", "PS"],
      sprint: ["0–100 km/h", "s"],
      speed: ["Top speed", "km/h"],
    },
  },
  bikes: {
    title: "Superbikes",
    cover: "panigale",
    stats: {
      power: ["Power", "PS"],
      displacement: ["Displacement", "cc"],
      torque: ["Torque", "Nm"],
    },
  },
  jets: {
    title: "Fighter jets",
    cover: "falcon",
    stats: {
      mach: ["Speed class", "Mach"],
      span: ["Wingspan", "m"],
      length: ["Length", "m"],
    },
  },
  planes: {
    title: "Airliners",
    cover: "a380",
    stats: {
      mach: ["Cruise speed", "Mach"],
      span: ["Wingspan", "m"],
      length: ["Length", "m"],
    },
  },
};
// Also the original prototype's numeric bookmark order. Never reorder for storage.
export const legacy = ["gt3", "zx10", "raptor", "concorde"];
export const featured = [...legacy];
