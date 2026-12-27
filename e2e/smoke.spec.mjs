import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('alejandrocuba.com smoke, SEO & accessibility', () => {
  test('renders home with valid SEO, single h1, copyright year, and zero console errors', async ({
    page
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    // Exactly one h1
    await expect(page.locator('h1')).toHaveCount(1);

    // Essential SEO & social meta tags
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://alejandrocuba.com/'
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);

    // Valid Person JSON-LD
    const ldJsonText = await page.locator('script[type="application/ld+json"]').textContent();
    const ldJson = JSON.parse(ldJsonText || '{}');
    expect(ldJson['@type']).toBe('Person');
    expect(ldJson.name).toBe('Alejandro Cuba Ruiz');

    // Automated copyright year & Angularidades website link
    const currentYear = String(new Date().getFullYear());
    await expect(page.locator('.footer-copyright')).toContainText(currentYear);
    await expect(page.locator('a[href="https://angularidades.com"]')).toHaveCount(1);

    // 404.html exists in dist for Firebase Hosting
    expect(fs.existsSync(path.resolve('dist/404.html'))).toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('passes WCAG 2.2 AA axe-core audit with zero critical or serious violations', async ({
    page
  }) => {
    await page.goto('/');
    // Wait for loading class removal so computed styles settle
    await page.waitForFunction(() => !document.body.classList.contains('is-loading'));

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const seriousOrCritical = results.violations.filter((v) =>
      ['critical', 'serious'].includes(v.impact || '')
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('supports keyboard navigation, CWV focusable tooltips, and YouTube facade', async ({
    page
  }) => {
    await page.goto('/');

    // Skip link targets #main-content
    await expect(page.locator('a.skip-link')).toHaveAttribute('href', '#main-content');

    // Smooth anchor click transfers focus to target section
    await page.locator('a.nav-link[href="#contact"]').click();
    await expect(page.locator('#contact')).toBeFocused();

    // CWV abbr elements are keyboard-focusable
    const firstCwv = page.locator('.cwv-abbr').first();
    await expect(firstCwv).toHaveAttribute('tabindex', '0');

    // YouTube facade swaps button for nocookie embed iframe
    const facadeBtn = page.locator('.video-facade-btn');
    await facadeBtn.click();
    const iframe = page.locator('.video-preview-wrapper iframe');
    await expect(iframe).toHaveCount(1);
    await expect(iframe).toHaveAttribute('src', /https:\/\/www\.youtube-nocookie\.com\/embed\//);

    // Footer disclosure opens and scrolls its content into view
    const footerSummary = page.locator('.footer-metrics-summary');
    await footerSummary.click();
    await expect(page.locator('.footer-metrics-disclosure')).toHaveAttribute('open', '');
    await expect(page.locator('.tech-github-btn')).toBeInViewport();
  });
});
