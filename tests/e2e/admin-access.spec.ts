import { expect, test } from "@playwright/test";

test("anonymous users cannot open the admin dashboard", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin-auth/);
  await expect(page.getByRole("heading", { name: "Administrator access" })).toBeVisible();
});

test("anonymous requests cannot read or reorder media", async ({ request }) => {
  const list = await request.get("/api/admin/media");
  expect(list.status()).toBe(403);
  const reorder = await request.post("/api/admin/media/reorder", { data: {} });
  expect(reorder.status()).toBe(403);
});
