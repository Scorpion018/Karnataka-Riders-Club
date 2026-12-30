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

  test('phone and tablet headers open the menu and show club information', async ({ page }) => {
    await page.goto('/');
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      const aboutButton = page.getByRole('button', { name: 'About the club' });
      await expect(aboutButton).toBeVisible();
      await aboutButton.click();
      const dialog = page.getByRole('dialog', { name: 'Club information' });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.relative.z-10').first()).toHaveCSS('z-index', '10');
      await expect(dialog).toContainText('Since 2015');
      await expect(dialog).toContainText(`${new Date().getFullYear() - 2015}+ years riding`);
      await expect(dialog.getByRole('link', { name: 'Join Us' })).toHaveAttribute('href', '/join');
      const dialogBounds = await dialog.boundingBox();
      expect(dialogBounds?.x).toBeGreaterThanOrEqual(0);
      expect((dialogBounds?.x ?? 0) + (dialogBounds?.width ?? 0)).toBeLessThanOrEqual(width);
      await aboutButton.click();

      await page.getByRole('button', { name: 'Open menu' }).click();
      const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
      await expect(menu).toBeVisible();
      await expect(menu.getByRole('link', { name: /Join Community/ })).toBeVisible();
      await expect(menu.getByRole('link').first()).toHaveCSS('font-size', width < 640 ? '20px' : '24px');
      await page.getByRole('button', { name: 'Close menu' }).click();
      await expect(menu).toBeHidden();
    }
  });

  test('Facebook contact card uses the editable club Facebook link', async ({ page }) => {
    const settingsResponse = await page.request.get('/data/settings.json');
    const settings = (await settingsResponse.json()) as { data: { social: { facebook: string } } };
    expect(settings.data.social.facebook).toBeTruthy();
    await page.goto('/');
    const heading = page.getByRole('heading', { name: 'STAY CONNECTED' });
    await heading.scrollIntoViewIfNeeded();
    const facebookLink = page.getByRole('link', { name: /Facebook — Follow on Facebook/ });
    await expect(facebookLink).toBeVisible();
    await expect(facebookLink).toHaveAttribute('href', settings.data.social.facebook);
  });

  test('contact cards stay compact on phones and pair Facebook with YouTube on desktop', async ({ page }) => {
    await page.goto('/');
    const heading = page.getByRole('heading', { name: 'STAY CONNECTED' });
    const whatsapp = page.getByRole('link', { name: /WhatsApp Community — Join on WhatsApp/ });
    const youtube = page.getByRole('link', { name: /YouTube Channel — Watch on YouTube/ });
    const facebook = page.getByRole('link', { name: /Facebook — Follow on Facebook/ });

    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await heading.scrollIntoViewIfNeeded();
      const [whatsappBox, youtubeBox, facebookBox] = await Promise.all([whatsapp.boundingBox(), youtube.boundingBox(), facebook.boundingBox()]);
      expect(whatsappBox?.width).toBeGreaterThan(youtubeBox?.width ?? 0);
      expect(Math.abs((youtubeBox?.y ?? 0) - (facebookBox?.y ?? 0))).toBeLessThan(10);
    }
  });

  test('phone homepage places leadership before birthday cards', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const leadershipSection = page.locator('section[aria-labelledby="leadership-heading"]');
    await expect(leadershipSection).toHaveCount(1);

    const birthdaySection = page.locator('section[aria-labelledby="birthdays-heading"]');
    if ((await birthdaySection.count()) > 0) {
      const leadershipBox = await leadershipSection.boundingBox();
      const birthdayBox = await birthdaySection.boundingBox();
      expect(leadershipBox?.y).toBeLessThan(birthdayBox?.y ?? 0);

      const birthdayCards = birthdaySection.locator('.card-hover');
      expect(await birthdayCards.count()).toBeGreaterThan(0);
    }
  });

  test('meet the members appears as a permanent banner instead of a hero slide', async ({ page }) => {
    await page.goto('/');

    const hero = page.locator('section[aria-label="Featured highlights"]');
    const banners = page.locator('section[aria-label="Featured banners"]');
    await expect(hero.getByRole('heading', { name: 'Brotherhood On Two Wheels' })).toHaveCount(0);
    await expect(banners.getByRole('heading', { name: 'Brotherhood On Two Wheels' })).toBeVisible();
    await expect(banners.getByRole('link', { name: 'Meet The Members' })).toHaveAttribute('href', '/members');
    const [heroBox, bannersBox] = await Promise.all([hero.boundingBox(), banners.boundingBox()]);
    expect(bannersBox?.y).toBeGreaterThanOrEqual((heroBox?.y ?? 0) + (heroBox?.height ?? 0));
  });

  test('accessories partners show Bike Buddies and all four contact links', async ({ page }) => {
    await page.goto('/');

    const section = page.locator('section[aria-labelledby="accessories-heading"]');
    const card = section.locator('article');
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('heading', { name: 'Bike Buddies' })).toBeVisible();
    await expect(card.getByRole('img', { name: 'Bike Buddies logo' })).toBeVisible();
    await expect(card).toContainText('Premium bike accessories');
    await expect(card.getByRole('link', { name: 'WhatsApp Bike Buddies' })).toHaveAttribute('href', 'https://wa.me/919591646569');
    await expect(card.getByRole('link', { name: /Call Bike Buddies/ })).toHaveAttribute('href', 'tel:+919591646569');
    await expect(card.getByRole('link', { name: 'Instagram for Bike Buddies' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/bikebuddiestd/?hl=en',
    );
    await expect(card.getByRole('link', { name: 'Location for Bike Buddies' })).toHaveAttribute('href', 'https://maps.app.goo.gl/RGq7YrvbEC7P8pRs7');
  });

  test('desktop accessories partner is centered in its section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The centered single-card layout applies to desktop');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const section = page.locator('section[aria-labelledby="accessories-heading"]');
    const card = section.locator('article');
    await card.scrollIntoViewIfNeeded();
    const [sectionBox, cardBox] = await Promise.all([section.boundingBox(), card.boundingBox()]);
    expect(Math.abs((sectionBox?.x ?? 0) + (sectionBox?.width ?? 0) / 2 - ((cardBox?.x ?? 0) + (cardBox?.width ?? 0) / 2))).toBeLessThan(2);
  });

  test('join benefits show two compact cards per row on phones', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/join');

    const firstHeading = page.getByRole('heading', { name: 'Group Rides Every Month' });
    const secondHeading = page.getByRole('heading', { name: 'Safety Briefings' });
    await expect(firstHeading).toBeVisible();
    await expect(secondHeading).toBeVisible();
    await firstHeading.scrollIntoViewIfNeeded();
    const [first, second] = await Promise.all([
      firstHeading.locator('xpath=..').boundingBox(),
      secondHeading.locator('xpath=..').boundingBox(),
    ]);
    expect(Math.abs((first?.y ?? 0) - (second?.y ?? 0))).toBeLessThan(5);
    expect(second?.x).toBeGreaterThan(first?.x ?? 0);
  });

  test('rules download links to the official KRC regulations PDF', async ({ page }) => {
    await page.goto('/');

    const downloadButton = page.locator('#rules').getByRole('link', { name: 'Download' });
    await expect(downloadButton).toHaveAttribute('href', '/KRC_Official_Rules_Regulations_01_to_28.pdf');
    const downloadPromise = page.waitForEvent('download');
    await downloadButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('KRC_Official_Rules_Regulations_01_to_28.pdf');
  });

  test('club stats show the supplied rider, ride and experience figures', async ({ page }) => {
    await page.goto('/');

    const stats = page.locator('section[aria-labelledby="stats-heading"]');
    await stats.scrollIntoViewIfNeeded();
    await expect(stats.getByLabel('115')).toHaveText('115');
    await expect(stats.getByLabel('43')).toHaveText('43');
    await expect(stats.getByLabel('2.5+')).toHaveText('2.5+');
    await expect(stats.getByText('Demonstration figures')).toHaveCount(0);
  });

  test('social partners show two compact cards per row on phones', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/partners');

    const first = page.getByRole('button', { name: /Sample Moto Vlogger/ });
    const second = page.getByRole('button', { name: /Sample Travel Creator/ });
    const [firstBox, secondBox] = await Promise.all([first.boundingBox(), second.boundingBox()]);
    expect(firstBox?.width).toBeLessThan(190);
    expect(Math.abs((firstBox?.y ?? 0) - (secondBox?.y ?? 0))).toBeLessThan(5);
    expect(secondBox?.x).toBeGreaterThan(firstBox?.x ?? 0);
  });

  test('footer get in touch uses the club contact details', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: '+91 94821 13748' })).toHaveAttribute('href', 'tel:+919482113748');
    await expect(footer.getByRole('link', { name: 'WhatsApp Community' })).toHaveAttribute('href', 'https://wa.me/message/PFBKB7NMVMGQO1');
    await expect(footer.getByRole('link', { name: 'karnatakaridersclub2024@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:karnatakaridersclub2024@gmail.com',
    );
    await expect(footer).toContainText('Bengaluru, Karnataka, India');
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
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/members');
    const firstCard = page.getByRole('button', { name: /Sample Rider 01/ });
    const secondCard = page.getByRole('button', { name: /Sample Rider 02/ });
    const [firstBox, secondBox] = await Promise.all([firstCard.boundingBox(), secondCard.boundingBox()]);
    expect(firstBox?.width).toBeLessThan(190);
    expect(secondBox?.x).toBeGreaterThan(firstBox?.x ?? 0);
    expect(Math.abs((firstBox?.y ?? 0) - (secondBox?.y ?? 0))).toBeLessThan(5);

    await page.getByLabel('Search members by name, city or motorcycle').fill('Sample Rider 03');
    const card = page.getByRole('button', { name: /Sample Rider 03/ }).first();
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Sample Rider 03');
    await expect(dialog.getByTestId('profile-modal-banner')).toHaveCSS('z-index', '0');
    await expect(dialog.getByTestId('profile-modal-avatar')).toHaveCSS('z-index', '10');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('phone photo gallery uses compact two-column tiles in both layouts', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/photos');

    const gallery = page.getByTestId('photo-gallery-grid');
    const firstTile = page.locator('figure').first();
    await expect(firstTile).toBeVisible();
    expect(await gallery.evaluate((element) => getComputedStyle(element).columnCount)).toBe('2');
    expect((await firstTile.boundingBox())?.width).toBeLessThan(190);

    await page.getByRole('button', { name: 'Grid layout' }).click();
    expect(await gallery.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(2);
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
