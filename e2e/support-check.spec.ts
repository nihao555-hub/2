import { test, expect } from "@playwright/test";

test.describe("客服系统自检", () => {
  test("/support-check 展示状态、演示二维码与留言表单", async ({ page }) => {
    await page.goto("/support-check");

    await expect(page.getByRole("heading", { level: 1, name: "客服系统自检" })).toBeVisible();
    await expect(page.getByTestId("support-check-fab")).toContainText("已挂载");
    await expect(page.getByTestId("support-check-storage")).toBeVisible();
    await expect(page.getByTestId("support-check-line")).toBeVisible();

    const demo = page.getByTestId("support-check-demo-qr");
    await expect(demo).toContainText(/@olink/i);
    await expect(demo.locator("svg")).toBeVisible();
    await expect(demo.getByRole("link", { name: /打开 LINE 加好友/i })).toHaveAttribute(
      "href",
      /line\.me\/R\/ti\/p/,
    );

    const form = page.getByTestId("support-check-lead-form");
    await form.getByRole("button", { name: "提交给顾问" }).click();
    await expect(page.getByTestId("support-check-result")).toHaveText("缺少称呼");

    await page.locator("#support-check-name").fill("自检访客");
    await page.locator("#support-check-phone").fill("123");
    await form.getByRole("button", { name: "提交给顾问" }).click();
    await expect(page.getByTestId("support-check-result")).toHaveText("手机号无效");

    await page.locator("#support-check-phone").fill("13800138000");
    await form.getByRole("button", { name: "提交给顾问" }).click();
    await expect(page.getByTestId("support-check-result")).toContainText(/已提交并入库|界面提交成功/);
    await expect(page.getByText("已收到，我们会尽快与您联系")).toBeVisible();
  });

  test("自检页可打开右下角客服浮窗并提交留言", async ({ page }) => {
    await page.goto("/support-check");
    await page.getByTestId("support-check-open-fab").click();

    const panel = page.locator("#chat-lead-name");
    await expect(panel).toBeVisible();
    await expect(page.getByRole("button", { name: /收起客服/ })).toBeVisible();

    await page.locator("#chat-lead-name").fill("浮窗访客");
    await page.locator("#chat-lead-phone").fill("13900139000");
    await page.getByRole("button", { name: "提交给顾问" }).last().click();

    await expect(page.getByText("已收到，我们会尽快与您联系")).toBeVisible();
    await expect(page.getByText(/我的称呼：浮窗访客/)).toBeVisible();
  });
});
