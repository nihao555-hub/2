import { test, expect, type Page } from "@playwright/test";

/** Default locale is zh; footer legal links stay English copy in zh bundle. */
async function expectFooterVisible(page: Page) {
  const footer = page.locator("footer");
  await expect(footer).toHaveCount(1);
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "Terms & Conditions" })).toBeVisible();
  await expect(footer.getByRole("heading", { level: 2, name: /O-LINK|会员/ })).toBeVisible();
}

test.describe("全局壳层", () => {
  test("首页呈现 Header + Footer + 主内容", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header")).toBeVisible();
    await expect(page.getByRole("link", { name: "O-LINK" })).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await expectFooterVisible(page);
  });

  test("客服 FAB 存在且可聚焦", async ({ page }) => {
    await page.goto("/");
    const fab = page.getByRole("button", { name: /客服|chat|Open chat|เปิดแชท/i });
    await expect(fab).toBeVisible();
    await fab.focus();
    await expect(fab).toBeFocused();
  });
});

test.describe("主要路由与页脚", () => {
  test("/services 页脚与 CTA 区可见", async ({ page }) => {
    await page.goto("/services");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectFooterVisible(page);
  });

  test("/team", async ({ page }) => {
    await page.goto("/team");
    await expect(page.locator("main")).toBeVisible();
    await expectFooterVisible(page);
  });

  test("/cases", async ({ page }) => {
    await page.goto("/cases");
    await expect(page.locator("main")).toBeVisible();
    await expectFooterVisible(page);
  });

  test("/enterprises", async ({ page }) => {
    await page.goto("/enterprises");
    await expect(page.locator("main")).toBeVisible();
    await expectFooterVisible(page);
  });

  test("/privacy 与 /terms", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { level: 1, name: /隐私|Privacy/i })).toBeVisible();
    await expectFooterVisible(page);

    await page.goto("/terms");
    await expect(page.getByRole("heading", { level: 1, name: /条款|Terms|ข้อกำหนด/i })).toBeVisible();
    await expectFooterVisible(page);
  });
});

test.describe("联系页（无站级 Footer）", () => {
  test("/contact 不渲染站级 footer，表单存在", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("footer")).toHaveCount(0);
    await expect(page.locator("main form")).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  });

  test("带 stage 查询仍可访问", async ({ page }) => {
    await page.goto("/contact?stage=infant");
    await expect(page.locator("main form")).toBeVisible();
    await expect(page.locator("footer")).toHaveCount(0);
  });
});

test.describe("LINE 授权页", () => {
  test("/line/connect 展示授权说明", async ({ page }) => {
    await page.goto("/line/connect");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("main")).toContainText(/LINE|授权|Authorize|อนุญาต/i);
  });
});

test.describe("导航与 404", () => {
  test("从首页进入业务板块", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "移动端主导藏于抽屉菜单，另测路由直达即可");
    await page.goto("/");
    await page.getByRole("link", { name: "业务板块" }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expectFooterVisible(page);
  });

  test("未知路径落入 NotFound 且仍有页脚", async ({ page }) => {
    await page.goto("/this-route-should-not-exist-olink");
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expectFooterVisible(page);
  });
});

test.describe("Services → Contact 流水", () => {
  test("获取方案链路到会员加入", async ({ page }) => {
    await page.goto("/services");
    await page.getByRole("link", { name: "获取方案" }).first().click();
    await expect(page).toHaveURL(/\/contact\?stage=/);
    await expect(page.locator("footer")).toHaveCount(0);
  });
});
