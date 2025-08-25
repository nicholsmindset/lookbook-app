import { test, expect } from '@playwright/test';

test.describe('Lookbook Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
  });

  test('should complete Instagram login and photo import flow', async ({ page }) => {
    // Test Instagram OAuth (mock in development)
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/auth/);
    
    // Mock successful auth return
    await page.goto('/import');
    await expect(page.getByText('Import from Instagram')).toBeVisible();
    
    // Test photo selection
    const photoGrid = page.locator('[data-testid="photo-grid"]');
    await expect(photoGrid).toBeVisible();
    
    // Select multiple photos
    await page.locator('[data-testid="photo-item"]').first().click();
    await page.locator('[data-testid="photo-item"]').nth(1).click();
    
    // Proceed to lookbook creation
    await page.getByRole('button', { name: /create lookbook/i }).click();
    await expect(page).toHaveURL(/\/create/);
  });

  test('should create and save a lookbook', async ({ page }) => {
    // Mock authenticated state and navigate to create
    await page.goto('/create');
    
    // Fill out lookbook details
    await page.fill('[data-testid="lookbook-title"]', 'My Test Lookbook');
    await page.fill('[data-testid="lookbook-description"]', 'A test lookbook description');
    
    // Select template
    await page.locator('[data-testid="template-card"]').first().click();
    
    // Add photos to canvas
    const canvas = page.locator('[data-testid="canvas-editor"]');
    await expect(canvas).toBeVisible();
    
    // Drag photo to canvas (simulate drag and drop)
    const photo = page.locator('[data-testid="photo-library"] [data-testid="photo-item"]').first();
    const canvasArea = page.locator('[data-testid="canvas-drop-zone"]');
    
    await photo.dragTo(canvasArea);
    
    // Save lookbook
    await page.getByRole('button', { name: /save lookbook/i }).click();
    
    // Verify success
    await expect(page.getByText('Lookbook saved successfully')).toBeVisible();
    await expect(page).toHaveURL(/\/lookbook\//);
  });

  test('should share lookbook on social media', async ({ page }) => {
    // Navigate to a lookbook
    await page.goto('/lookbook/test-lookbook-slug');
    
    // Test sharing functionality
    await page.getByRole('button', { name: /share/i }).click();
    
    const shareModal = page.locator('[data-testid="share-modal"]');
    await expect(shareModal).toBeVisible();
    
    // Test copy link
    await page.getByRole('button', { name: /copy link/i }).click();
    await expect(page.getByText('Link copied')).toBeVisible();
    
    // Test social media sharing buttons
    await expect(page.getByRole('link', { name: /share on instagram/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /share on twitter/i })).toBeVisible();
  });

  test('should handle mobile touch interactions', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile-specific test');
    
    await page.goto('/create');
    
    // Test mobile editing gestures
    const canvas = page.locator('[data-testid="canvas-editor"]');
    
    // Test pinch to zoom (simulate touch events)
    await canvas.touchscreen.tap(200, 200);
    
    // Test drag and drop on mobile
    const photo = page.locator('[data-testid="photo-item"]').first();
    const dropZone = page.locator('[data-testid="canvas-drop-zone"]');
    
    await photo.touchscreen.tap();
    await dropZone.touchscreen.tap();
    
    // Verify mobile navigation
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();
  });
});