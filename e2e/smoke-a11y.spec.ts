import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const CORE_ROUTES = [
  '/',
  '/team/',
  '/recruitment/',
  '/faq/',
  '/gallery/',
  '/gallery/25blb/',
  '/support/',
];

for (const route of CORE_ROUTES) {
  test(`smoke + WCAG 2.1 AA a11y: ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status(), `${route} should return HTTP 200`).toBe(200);

    // Every visible image must decode cleanly (scroll to trigger lazy images)
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 150));
      window.scrollTo(0, 0);
    });

    const brokenImages = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const broken: string[] = [];
      for (const img of imgs) {
        img.scrollIntoView({ behavior: "instant" });
        if (!img.complete) {
          await new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
            setTimeout(resolve, 4000);
          });
        }
        // Skip empty hidden dialog img until opened
        if (!img.getAttribute('src')) continue;
        if (img.naturalWidth === 0) {
          broken.push(img.src);
        }
      }
      return broken;
    });

    expect(brokenImages, `Broken images on ${route}`).toEqual([]);
    expect(errors, `Runtime/console errors on ${route}`).toEqual([]);

    // Run axe-core WCAG 2.1 A/AA audit
    const a11yResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const seriousOrCritical = a11yResults.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(
      seriousOrCritical,
      `WCAG 2.1 AA serious/critical violations on ${route}:\n${JSON.stringify(seriousOrCritical, null, 2)}`,
    ).toEqual([]);
  });
}

test('legacy routes redirect cleanly (/about/ -> /team/, /join/ -> /recruitment/)', async ({
  page,
}) => {
  await page.goto('/about/', { waitUntil: 'domcontentloaded' });
  await page.waitForURL('**/team/');
  await expect(page.getByRole('heading', { level: 1, name: /our team/i })).toBeVisible();

  await page.goto('/join/', { waitUntil: 'domcontentloaded' });
  await page.waitForURL('**/recruitment/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('gallery lightbox opens, navigates, and closes with keyboard', async ({ page }) => {
  await page.goto('/gallery/25blb/', { waitUntil: 'networkidle' });

  const firstTrigger = page.locator('[data-lightbox-index="0"]');
  await firstTrigger.click();

  const dialog = page.locator('#gallery-lightbox');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#lightbox-counter')).toContainText('1 /');

  await page.locator('#lightbox-next').click();
  await expect(page.locator('#lightbox-counter')).toContainText('2 /');

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});

test('mobile navigation menu opens and closes cleanly', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only navigation drawer test');

  await page.goto('/', { waitUntil: 'networkidle' });
  const toggle = page.locator('#mobile-menu-toggle');
  const panel = page.locator('#mobile-menu-panel');

  await expect(toggle).toBeVisible();
  await expect(panel).toBeHidden();

  await toggle.click();
  await expect(panel).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});
