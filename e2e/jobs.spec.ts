import { test, expect } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:80";

test.describe("Job Management Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForSelector('[data-testid="job-name-input"]');
  });

  test("creates a new job and shows it with PENDING status", async ({ page }) => {
    const jobName = `Test Job ${Date.now()}`;

    await page.fill('[data-testid="job-name-input"]', jobName);
    await page.click('[data-testid="create-job-btn"]');

    // Job should appear in the table
    const table = page.locator('[data-testid="jobs-table"]');
    await expect(table).toContainText(jobName);
    await expect(table).toContainText("Pending");
  });

  test("shows validation error when name is empty", async ({ page }) => {
    await page.click('[data-testid="create-job-btn"]');
    await expect(page.locator("text=Job name cannot be empty")).toBeVisible();
  });

  test("updates a job status", async ({ page }) => {
    // Create a job first
    const jobName = `Status Update Job ${Date.now()}`;
    await page.fill('[data-testid="job-name-input"]', jobName);
    await page.click('[data-testid="create-job-btn"]');

    const table = page.locator('[data-testid="jobs-table"]');
    await expect(table).toContainText(jobName);

    // Find the job row and the status select for it
    const row = page.locator("tr").filter({ hasText: jobName });
    const select = row.locator("select");
    await select.selectOption("RUNNING");

    // Status badge should now show Running
    await expect(row).toContainText("Running");
  });

  test("deletes a job", async ({ page }) => {
    const jobName = `Delete Me ${Date.now()}`;
    await page.fill('[data-testid="job-name-input"]', jobName);
    await page.click('[data-testid="create-job-btn"]');

    const table = page.locator('[data-testid="jobs-table"]');
    await expect(table).toContainText(jobName);

    // Delete the job
    const row = page.locator("tr").filter({ hasText: jobName });
    page.on("dialog", (dialog) => dialog.accept());
    await row.locator('[data-testid^="delete-btn-"]').click();

    await expect(table).not.toContainText(jobName);
  });

  test("views status history for a job", async ({ page }) => {
    const jobName = `History Job ${Date.now()}`;
    await page.fill('[data-testid="job-name-input"]', jobName);
    await page.click('[data-testid="create-job-btn"]');

    const row = page.locator("tr").filter({ hasText: jobName });
    await row.locator('[data-testid^="history-btn-"]').click();

    // Modal should open showing history
    await expect(page.locator("text=Status History")).toBeVisible();

    // Close modal
    await page.keyboard.press("Escape");
    // Or click backdrop — press Escape doesn't work, click the X button
    const closeBtn = page.locator("button", { hasText: "×" });
    if (await closeBtn.isVisible()) await closeBtn.click();
  });

  test("filters jobs by status", async ({ page }) => {
    // Create a COMPLETED job
    const jobName = `Completed Job ${Date.now()}`;
    await page.fill('[data-testid="job-name-input"]', jobName);
    await page.click('[data-testid="create-job-btn"]');

    const row = page.locator("tr").filter({ hasText: jobName });
    await row.locator("select").selectOption("COMPLETED");
    await expect(row).toContainText("Completed");

    // Filter by COMPLETED
    await page.selectOption('[data-testid="status-filter"]', "COMPLETED");
    await expect(page.locator('[data-testid="jobs-table"]')).toContainText(jobName);

    // Filter by RUNNING — our job should not appear
    await page.selectOption('[data-testid="status-filter"]', "RUNNING");
    await expect(page.locator("body")).not.toContainText(jobName);
  });
});
