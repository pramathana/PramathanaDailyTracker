import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL!;
const ANON = process.env.SUPABASE_ANON_KEY!;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function newUser(tag: string) {
  const admin = createClient(URL, SERVICE, { auth: { persistSession: false } });
  const email = `${tag}-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const password = "Passw0rd!test";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const client = createClient(URL, ANON, { auth: { persistSession: false } });
  const { error: e2 } = await client.auth.signInWithPassword({ email, password });
  if (e2) throw e2;
  return { id: data.user!.id, client, admin };
}

describe("RLS isolation", () => {
  let A: Awaited<ReturnType<typeof newUser>>;
  let B: Awaited<ReturnType<typeof newUser>>;
  let habitA: string;

  beforeAll(async () => {
    A = await newUser("a");
    B = await newUser("b");
    const { data, error } = await A.client
      .from("habits")
      .insert({ user_id: A.id, name: "Minum air" })
      .select("id")
      .single();
    if (error) throw error;
    habitA = data.id;
  });

  it("new users get 6 default life areas and a profile", async () => {
    const areas = await A.client.from("life_areas").select("name");
    expect(areas.data).toHaveLength(6);
    const prof = await A.client.from("profiles").select("id").eq("id", A.id);
    expect(prof.data).toHaveLength(1);
  });

  it("B cannot read A's habit", async () => {
    const r = await B.client.from("habits").select("id").eq("id", habitA);
    expect(r.data).toEqual([]);
  });

  it("B cannot update or delete A's habit", async () => {
    const u = await B.client.from("habits").update({ name: "hack" }).eq("id", habitA).select();
    expect(u.data).toEqual([]);
    const d = await B.client.from("habits").delete().eq("id", habitA).select();
    expect(d.data).toEqual([]);
    const still = await A.client.from("habits").select("name").eq("id", habitA).single();
    expect(still.data?.name).toBe("Minum air");
  });

  it("B cannot insert a row claiming A's user_id", async () => {
    const r = await B.client.from("habits").insert({ user_id: A.id, name: "x" });
    expect(r.error).not.toBeNull();
  });

  it("B cannot log against A's habit even as itself", async () => {
    const r = await B.client
      .from("habit_logs")
      .insert({ user_id: B.id, habit_id: habitA, date: "2026-12-16" });
    expect(r.error).not.toBeNull();
  });

  it("counter value cannot be negative", async () => {
    const r = await A.client
      .from("habit_logs")
      .insert({ user_id: A.id, habit_id: habitA, date: "2026-12-16", value: -1 });
    expect(r.error).not.toBeNull();
  });

  it("deleting a habit removes its logs", async () => {
    const { data: h } = await A.client.from("habits").insert({ user_id: A.id, name: "tmp" }).select("id").single();
    await A.client.from("habit_logs").insert({ user_id: A.id, habit_id: h!.id, date: "2026-12-16" });
    await A.client.from("habits").delete().eq("id", h!.id);
    const logs = await A.client.from("habit_logs").select("id").eq("habit_id", h!.id);
    expect(logs.data).toEqual([]);
  });
});

describe("cross-user foreign keys", () => {
  it("cannot attach a goal/habit/task to another user's life area", async () => {
    const A = await newUser("fa");
    const B = await newUser("fb");
    const areaB = (await B.client.from("life_areas").select("id").limit(1).single()).data!.id;
    const g = await A.client.from("goals").insert({ user_id: A.id, title: "x", year: 2027, area_id: areaB });
    const h = await A.client.from("habits").insert({ user_id: A.id, name: "x", area_id: areaB });
    const t = await A.client.from("tasks").insert({ user_id: A.id, title: "x", date: "2026-12-16", area_id: areaB });
    expect(g.error).not.toBeNull();
    expect(h.error).not.toBeNull();
    expect(t.error).not.toBeNull();
  });
});
