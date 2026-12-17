const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = name => page.getByRole('button', { name, exact: true });
    await page.goto('http://127.0.0.1:3000/');
    await button('Create account').click();
    await page.getByLabel('Display name').fill('Test Owner');
    await page.getByLabel('Email address').fill('owner@example.org');
    await page.getByLabel('Password').fill(crypto.randomUUID());
    await button('Create account').click();
    await page.getByLabel('Organisation name').fill('Test Cooperative');
    await button('Create organisation').click();
    await page.getByLabel('Switch organisation').locator('option', { hasText: 'Test Cooperative' }).waitFor({ state: 'attached' });
    await page.reload();
    await page.getByLabel('Switch organisation').locator('option', { hasText: 'Test Cooperative' }).waitFor({ state: 'attached' });
    await button('Sign out').click();
    await button('Sign in').waitFor();
    assert.deepEqual(errors, []);
    console.log('Registration, organisation persistence and logout passed');
  } finally {
    await browser.close();
  }
})();
