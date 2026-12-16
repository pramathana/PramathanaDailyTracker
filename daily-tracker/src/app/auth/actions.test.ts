import { vi } from "vitest";

const { signUp, redirect } = vi.hoisted(() => ({
  signUp: vi.fn(),
  redirect: vi.fn((url: string) => { throw new Error(`REDIRECT:${url}`); }),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { signUp } }) }));
vi.mock("next/navigation", () => ({ redirect }));

import { signup } from "./actions";

const form = (o: Record<string, string>) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.set(k, v)); return f; };

describe("signup", () => {
  it("asks the user to confirm their email when no session is returned", async () => {
    signUp.mockResolvedValue({ data: { session: null, user: { id: "u" } }, error: null });
    const r = await signup(undefined, form({ name: "A", email: "a@x.id", password: "12345678" }));
    expect(r).toEqual({ info: expect.stringMatching(/email/i) });
    expect(redirect).not.toHaveBeenCalled();
  });
  it("redirects to /today when a session exists", async () => {
    signUp.mockResolvedValue({ data: { session: {}, user: { id: "u" } }, error: null });
    await expect(signup(undefined, form({ name: "A", email: "a@x.id", password: "12345678" }))).rejects.toThrow("REDIRECT:/today");
  });
});
