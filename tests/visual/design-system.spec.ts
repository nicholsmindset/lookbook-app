import { test, expect } from '@playwright/test';

test.describe('Visual Regression Tests', () => {
  test('homepage design consistency', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveScreenshot('homepage.png');
  });

  test('lookbook grid layout', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-testid="lookbook-grid"]')).toHaveScreenshot('lookbook-grid.png');
  });

  test('canvas editor interface', async ({ page }) => {
    await page.goto('/create');
    await page.waitForSelector('[data-testid="canvas-editor"]');
    await expect(page.locator('[data-testid="editor-container"]')).toHaveScreenshot('canvas-editor.png');
  });

  test('mobile responsive design', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone size
    await page.goto('/');
    await expect(page).toHaveScreenshot('mobile-homepage.png');
    
    await page.goto('/create');
    await expect(page).toHaveScreenshot('mobile-editor.png');
  });

  test('dark mode consistency', async ({ page }) => {
    // Enable dark mode
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('theme', 'dark');
      document.documentElement.classList.add('dark');
    });
    await page.reload();
    
    await expect(page).toHaveScreenshot('homepage-dark.png');
  });

  test('component library consistency', async ({ page }) => {
    // Create a test page with all components
    await page.goto('/storybook'); // Assuming Storybook is set up
    
    // Test button variants
    await page.locator('[data-story="button--primary"]').click();
    await expect(page.locator('.sb-show-main')).toHaveScreenshot('button-primary.png');
    
    await page.locator('[data-story="button--secondary"]').click();
    await expect(page.locator('.sb-show-main')).toHaveScreenshot('button-secondary.png');
  });
});

test.describe('Cross-browser Visual Consistency', () => {
  ['chromium', 'firefox', 'webkit'].forEach(browserName => {
    test(`${browserName} homepage consistency`, async ({ page, browserName: currentBrowser }) => {
      test.skip(currentBrowser !== browserName, `Testing ${browserName} only`);
      
      await page.goto('/');
      await expect(page).toHaveScreenshot(`${browserName}-homepage.png`);
    });
  });
});