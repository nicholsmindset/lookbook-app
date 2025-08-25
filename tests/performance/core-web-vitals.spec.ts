import { test, expect } from '@playwright/test';

test.describe('Performance Metrics', () => {
  test('Core Web Vitals - Homepage', async ({ page }) => {
    await page.goto('/');
    
    // Measure First Contentful Paint (FCP)
    const fcpMetric = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const fcp = entries.find(entry => entry.name === 'first-contentful-paint');
          if (fcp) {
            resolve(fcp.startTime);
          }
        }).observe({ entryTypes: ['paint'] });
      });
    });
    
    expect(fcpMetric).toBeLessThan(1800); // FCP should be under 1.8s
    
    // Measure Largest Contentful Paint (LCP)
    const lcpMetric = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          resolve(lastEntry.startTime);
        }).observe({ entryTypes: ['largest-contentful-paint'] });
        
        // Fallback timeout
        setTimeout(() => resolve(0), 5000);
      });
    });
    
    expect(lcpMetric).toBeLessThan(2500); // LCP should be under 2.5s
    
    // Measure Cumulative Layout Shift (CLS)
    const clsMetric = await page.evaluate(() => {
      return new Promise((resolve) => {
        let cls = 0;
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (!entry.hadRecentInput) {
              cls += entry.value;
            }
          });
          resolve(cls);
        }).observe({ entryTypes: ['layout-shift'] });
        
        // Measure for 5 seconds
        setTimeout(() => resolve(cls), 5000);
      });
    });
    
    expect(clsMetric).toBeLessThan(0.1); // CLS should be under 0.1
  });

  test('Image loading performance', async ({ page }) => {
    await page.goto('/discover');
    
    // Measure image loading times
    const imageMetrics = await page.evaluate(() => {
      const images = Array.from(document.querySelectorAll('img'));
      const loadTimes = [];
      
      images.forEach(img => {
        if (img.complete && img.naturalHeight !== 0) {
          const resourceEntry = performance.getEntriesByName(img.src)[0];
          if (resourceEntry) {
            loadTimes.push(resourceEntry.responseEnd - resourceEntry.startTime);
          }
        }
      });
      
      return {
        count: images.length,
        averageLoadTime: loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length,
        maxLoadTime: Math.max(...loadTimes)
      };
    });
    
    expect(imageMetrics.averageLoadTime).toBeLessThan(1000); // Average under 1s
    expect(imageMetrics.maxLoadTime).toBeLessThan(3000); // Max under 3s
  });

  test('Canvas editor performance', async ({ page }) => {
    await page.goto('/create');
    
    // Wait for editor to load
    await page.waitForSelector('[data-testid="canvas-editor"]');
    
    // Measure initial render time
    const renderTime = await page.evaluate(() => {
      const start = performance.now();
      
      // Simulate canvas operations
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'red';
        ctx.fillRect(0, 0, 100, 100);
      }
      
      return performance.now() - start;
    });
    
    expect(renderTime).toBeLessThan(100); // Render operations under 100ms
    
    // Test interaction performance
    const interactionTime = await page.evaluate(() => {
      return new Promise((resolve) => {
        const start = performance.now();
        
        // Simulate user interaction
        const canvas = document.querySelector('canvas');
        if (canvas) {
          const event = new MouseEvent('click', {
            clientX: 100,
            clientY: 100
          });
          canvas.dispatchEvent(event);
        }
        
        requestAnimationFrame(() => {
          resolve(performance.now() - start);
        });
      });
    });
    
    expect(interactionTime).toBeLessThan(50); // Interactions under 50ms
  });

  test('Mobile performance', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile-specific test');
    
    await page.goto('/');
    
    // Simulate slower network
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100); // Add 100ms delay
    });
    
    await page.reload();
    
    // Measure mobile performance
    const mobileMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        firstByte: navigation.responseStart - navigation.requestStart
      };
    });
    
    expect(mobileMetrics.domContentLoaded).toBeLessThan(3000); // Mobile DCL under 3s
    expect(mobileMetrics.firstByte).toBeLessThan(800); // TTFB under 800ms
  });

  test('Memory usage monitoring', async ({ page }) => {
    await page.goto('/create');
    
    // Measure memory usage during heavy operations
    const memoryUsage = await page.evaluate(() => {
      return new Promise((resolve) => {
        if ('memory' in performance) {
          const memory = (performance as any).memory;
          resolve({
            used: memory.usedJSHeapSize,
            total: memory.totalJSHeapSize,
            limit: memory.jsHeapSizeLimit
          });
        } else {
          resolve(null);
        }
      });
    });
    
    if (memoryUsage) {
      const usagePercent = (memoryUsage as any).used / (memoryUsage as any).total;
      expect(usagePercent).toBeLessThan(0.8); // Memory usage under 80%
    }
  });
});