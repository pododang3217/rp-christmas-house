// Site settings. Fill SUPABASE_URL / SUPABASE_KEY (the public "anon" key) once the Supabase project exists.
// While they are empty the site runs in DEMO mode: ornaments are kept only in this browser.
window.RP_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_KEY: "",
  // Each part of the house opens on the day its episode goes up (Korea 06:00 = UTC 21:00 the day before).
  // ?preview=all in the address bar opens everything (for checking).
  ROOMS: [
    { id: "tree",      name: "The Tree",       opens: "2026-12-05T21:00:00Z", ep: 1 },
    { id: "porch",     name: "Front Porch",    opens: "2026-12-08T21:00:00Z", ep: 2 },
    { id: "kitchen",   name: "Kitchen",        opens: "2026-12-11T21:00:00Z", ep: 3 },
    { id: "fireplace", name: "Fireplace",      opens: "2026-12-15T21:00:00Z", ep: 4 },
    { id: "gifts",     name: "Under the Tree", opens: "2026-12-19T21:00:00Z", ep: 5 },
    { id: "night",     name: "Christmas Eve",  opens: "2026-12-23T21:00:00Z", ep: 6 },
  ],
  SHAPES: ["ball", "star", "bell", "cane", "heart", "snow"],
  COLORS: ["#e53935", "#fbc02d", "#1e88e5", "#43a047", "#8e24aa", "#ffffff", "#ff7043", "#ec407a"],
  NAME_MAX: 12,
  MIN_GAP: 0.2,   // metres between two ornaments on the tree
};
