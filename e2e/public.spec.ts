import { expect, test } from '@playwright/test';

test.describe('public website', () => {
  test('homepage shows every section in order', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('hero-carousel')).toBeVisible();
    const headings = ['THE PEOPLE BEHIND THE RIDE', 'STAY CONNECTED', 'WHY RIDE WITH US?', 'THE CLUB IN NUMBERS', 'MOMENTS FROM THE ROAD', 'WATCH THE RIDE', 'BRAND COLLABORATIONS', 'ACCESSORIES PARTNERS'];
    let lastY = 0;
    for (const text of headings) {
      const heading = page.getByRole('heading', { name: text, exact: false }).first();
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
      const box = await heading.boundingBox();
      const y = (box?.y ?? 0) + (await page.evaluate(() => window.scrollY));
      expect(y, `${text} should come after the previous section`).toBeGreaterThan(lastY);
      lastY = y;
    }
    await expect(page.locator('#rules')).toBeAttached();
  });

  test('hero carousel navigates between slides', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Arrow buttons are tested on desktop');
    await page.goto('/');
    // Hovering pauses autoplay so only the clicks change the slide.
    await page.getByTestId('hero-carousel').hover();
    const counter = page.getByRole('tablist', { name: 'Choose slide' });
    const current = async () => Number((await counter.textContent())?.trim().slice(0, 2));
    const total = await page.getByRole('tab', { name: /Go to slide/ }).count();
    const start = await current();
    await page.getByTestId('hero-next').click();
    await expect.poll(current).toBe((start % total) + 1);
    await page.getByTestId('hero-prev').click();
    await expect.poll(current).toBe(start);
    await page.getByRole('tab', { name: `Go to slide ${total}` }).click();
    await expect.poll(current).toBe(total);
  });

  test('theme toggle switches dark and light mode and persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);
    await page.getByTestId('theme-toggle').filter({ visible: true }).first().click();
    await expect(html).not.toHaveClass(/dark/);
    await page.reload();
    await expect(html).not.toHaveClass(/dark/);
    await page.getByTestId('theme-toggle').filter({ visible: true }).first().click();
    await expect(html).toHaveClass(/dark/);
  });

  test('YouTube section uses a privacy-enhanced embed', async ({ page }) => {
    await page.goto('/');
    const facade = page.getByTestId('youtube-facade').first();
    await facade.scrollIntoViewIfNeeded();
    await facade.click();
    const iframe = page.locator('iframe[src*="youtube-nocookie.com/embed/aqz-KE-bpKQ"]');
    await expect(iframe).toBeAttached();
  });

  test('rides page filters upcoming and completed rides', async ({ page }) => {
    await page.goto('/rides');
    await expect(page.getByRole('heading', { name: 'Rides & Journeys' })).toBeVisible();
    await page.getByRole('tab', { name: /upcoming/i }).click();
    await expect(page.getByText('Nandi Hills Sunrise Run').first()).toBeVisible();
    await expect(page.getByText('Hampi Heritage Ride')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Previous Rides' })).toHaveCount(0);
    await page.getByRole('tab', { name: /completed/i }).click();
    await expect(page.getByText('Hampi Heritage Ride').first()).toBeVisible();
    await expect(page.getByText('Nandi Hills Sunrise Run')).toHaveCount(0);
  });

  test('members page searches and opens a profile popup', async ({ page }) => {
    await page.goto('/members');
    await page.getByLabel('Search members by name, city or motorcycle').fill('Sample Rider 03');
    const card = page.getByRole('button', { name: /Sample Rider 03/ }).first();
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Sample Rider 03');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('goodies link out to the external store', async ({ page }) => {
    await page.goto('/goodies');
    const buy = page.getByTestId('buy-button').first();
    await expect(buy).toHaveAttribute('href', /^https:\/\//);
    await expect(buy).toHaveAttribute('target', '_blank');
  });

  test('the website ships no admin panel or admin API', async ({ page }) => {
    await page.goto('/admin/members');
    await expect(page.getByText(/not found|wrong turn/i).first()).toBeVisible();
    const res = await page.request.get('/api/admin/collections/members');
    expect(res.headers()['content-type'] ?? '').not.toContain('json');
  });

  test('unknown pages show a friendly 404', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByText(/not found|wrong turn/i).first()).toBeVisible();
  });
});
