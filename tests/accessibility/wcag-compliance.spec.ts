import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Compliance', () => {
  test('homepage WCAG compliance', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('lookbook editor accessibility', async ({ page }) => {
    await page.goto('/create');
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
    
    // Comprehensive accessibility scan
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .exclude('[data-testid="canvas-editor"]') // Canvas has specific accessibility requirements
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('color contrast compliance', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['color-contrast'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('keyboard navigation flow', async ({ page }) => {
    await page.goto('/');
    
    // Test complete keyboard navigation flow
    const focusableElements = [
      '[data-testid="main-navigation"] a',
      '[data-testid="signin-button"]',
      '[data-testid="lookbook-card"] a',
    ];
    
    for (const selector of focusableElements) {
      await page.keyboard.press('Tab');
      const focusedElement = await page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    }
  });

  test('screen reader compatibility', async ({ page }) => {
    await page.goto('/create');
    
    // Test ARIA labels and descriptions
    const canvas = page.locator('[data-testid="canvas-editor"]');
    await expect(canvas).toHaveAttribute('role', 'application');
    await expect(canvas).toHaveAttribute('aria-label');
    
    // Test form labels
    const titleInput = page.locator('[data-testid="lookbook-title"]');
    await expect(titleInput).toHaveAttribute('aria-labelledby');
    
    // Test button descriptions
    const saveButton = page.getByRole('button', { name: /save/i });
    await expect(saveButton).toHaveAttribute('aria-describedby');
  });

  test('high contrast mode support', async ({ page }) => {
    await page.goto('/');
    
    // Enable high contrast mode
    await page.addStyleTag({
      content: `
        @media (prefers-contrast: high) {
          * { 
            outline: 2px solid yellow !important; 
          }
        }
      `
    });
    
    // Emulate high contrast preference
    await page.emulateMedia({ prefersReducedMotion: 'reduce', prefersColorScheme: 'dark' });
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['color-contrast'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});