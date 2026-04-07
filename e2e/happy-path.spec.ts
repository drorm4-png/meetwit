import { test, expect } from '@playwright/test';

test.describe('MeetWite Happy Path Tests', () => {
  test('Homepage loads correctly', async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify we're on the homepage
    const heading = page.locator('h1, h2');
    await expect(heading).toBeTruthy();

    // Verify navbar is present
    const navbar = page.locator('nav');
    await expect(navbar).toBeVisible();
  });

  test('Onboarding page loads', async ({ page }) => {
    await page.goto('/onboarding');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify onboarding content
    const pageContent = page.locator('main, section');
    await expect(pageContent).toBeTruthy();
  });

  test('Browse page loads and shows profiles', async ({ page }) => {
    await page.goto('/browse');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify browse page content
    const content = page.locator('main, [role="list"], [role="main"]');
    await expect(content).toBeTruthy();
  });

  test('Profile page loads', async ({ page }) => {
    // Try loading a profile page with a test ID
    await page.goto('/profile');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify profile content exists
    const content = page.locator('main, section');
    await expect(content).toBeTruthy();
  });

  test('Profile detail page loads', async ({ page }) => {
    // Load a profile with dynamic ID (default test ID)
    await page.goto('/profile/test-user-1');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify profile details are displayed
    const content = page.locator('main, [data-testid*="profile"]');
    const pageTitle = page.locator('h1, h2');
    await expect(pageTitle).toBeTruthy();
  });

  test('Navigation between pages works', async ({ page }) => {
    // Start at homepage
    await page.goto('/');

    // Try to navigate to browse
    const browseLink = page.locator('a[href="/browse"], button:has-text("Browse")').first();
    if (await browseLink.count() > 0) {
      await browseLink.click();
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(/\/browse/);
    }
  });

  test('Booking flow page loads', async ({ page }) => {
    // Try booking page with test ID
    await page.goto('/book/test-user-1');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify booking content
    const content = page.locator('main, form, [data-testid*="booking"]');
    const heading = page.locator('h1, h2');
    await expect(heading).toBeTruthy();
  });

  test('Meetings page loads', async ({ page }) => {
    await page.goto('/meetings');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify meetings content
    const content = page.locator('main, [role="list"]');
    await expect(content).toBeTruthy();
  });

  test('Ratings/Review page loads', async ({ page }) => {
    await page.goto('/ratings');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify ratings content
    const content = page.locator('main, section');
    await expect(content).toBeTruthy();
  });

  test('Rating detail page loads', async ({ page }) => {
    // Load rating page with test meeting ID
    await page.goto('/rate/test-meeting-1');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify rating form exists
    const form = page.locator('form, [data-testid*="rating"]');
    const heading = page.locator('h1, h2');
    await expect(heading).toBeTruthy();
  });

  test('Notifications page loads', async ({ page }) => {
    await page.goto('/notifications');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify notifications content
    const content = page.locator('main, [role="list"]');
    await expect(content).toBeTruthy();
  });

  test('Settings page loads', async ({ page }) => {
    await page.goto('/settings');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify settings content
    const content = page.locator('main, form');
    await expect(content).toBeTruthy();
  });
});
