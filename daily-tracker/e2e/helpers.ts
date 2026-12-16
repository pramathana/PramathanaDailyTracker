import { expect, type Page } from "@playwright/test";

export async function signUp(page: Page, name = "Dewi") {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@test.local`;
  await page.goto("/signup");
  await page.getByLabel("Nama").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill("Passw0rd!test");
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/today/);
  return { email, password: "Passw0rd!test", name };
}
