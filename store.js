// Where ornaments are kept: Supabase when configured, otherwise this browser only (demo).
(function () {
  const C = window.RP_CONFIG;
  const live = !!(C.SUPABASE_URL && C.SUPABASE_KEY);
  const H = live ? { apikey: C.SUPABASE_KEY, Authorization: "Bearer " + C.SUPABASE_KEY, "Content-Type": "application/json" } : null;
  const DEMO_KEY = "rp_demo_ornaments3d";

  async function list() {
    if (!live) return JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
    const r = await fetch(C.SUPABASE_URL + "/rest/v1/ornaments?select=id,x,y,z,shape,color,name&order=id", { headers: H });
    if (!r.ok) throw new Error("load " + r.status);
    return r.json();
  }

  async function add(o) {
    if (!live) {
      const all = JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
      o = { id: Date.now(), ...o }; all.push(o); localStorage.setItem(DEMO_KEY, JSON.stringify(all)); return o;
    }
    const r = await fetch(C.SUPABASE_URL + "/rest/v1/ornaments", { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(o) });
    if (!r.ok) throw new Error("save " + r.status);
    return o;
  }

  window.RP_STORE = { live, list, add };
})();
