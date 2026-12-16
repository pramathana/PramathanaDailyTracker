import { vi } from "vitest";

const { calls, deleteUser, signOut, redirect } = vi.hoisted(() => {
  const calls: string[] = [];
  return {
    calls,
    deleteUser: vi.fn(),
    signOut: vi.fn(async () => { calls.push("signOut"); }),
    redirect: vi.fn((u: string) => { throw new Error(`REDIRECT:${u}`); }),
  };
});
vi.mock("@/lib/supabase/server", () => ({
  requireUser: async () => ({ id: "u1" }),
  createClient: async () => ({ auth: { signOut } }),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ auth: { admin: { deleteUser } } }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect }));

import { deleteAccount } from "./actions";

describe("deleteAccount", () => {
  beforeEach(() => { calls.length = 0; deleteUser.mockReset(); redirect.mockClear(); });

  it("reports failure and does NOT sign out or redirect when deletion fails", async () => {
    deleteUser.mockResolvedValue({ error: { message: "invalid api key" } });
    const r = await deleteAccount();
    expect(r).toEqual({ error: expect.any(String) });
    expect(signOut).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("deletes first, then signs out and redirects on success", async () => {
    deleteUser.mockImplementation(async () => { calls.push("delete"); return { error: null }; });
    await expect(deleteAccount()).rejects.toThrow("REDIRECT:/login");
    expect(calls).toEqual(["delete", "signOut"]);
  });
});
