import { test, expect } from '@playwright/test';

test('Debug User Creation Flow', async ({ page }) => {
    test.setTimeout(60000);

    // 1. Log in as admin
    console.log('Navigating to login page...');
    await page.goto('http://localhost:3000/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', '1234');
    await page.click('button[type="submit"]');

    // Wait for Dashboard redirection
    console.log('Waiting for admin dashboard...');
    await page.waitForURL('**/admin/dashboard');

    // 2. Go to user management add page
    console.log('Navigating to user add page...');
    await page.goto('http://localhost:3000/users-management/add');

    // 3. Fill user details
    console.log('Filling out user form with empty optional fields...');
    await page.fill('input[placeholder="이름 입력"]', '테스트유저');
    
    // We will generate a unique email to avoid conflicts with existing database records
    const uniqueEmail = `testuser_empty_${Date.now()}@example.com`;
    await page.fill('input[placeholder="example@domain.com"]', uniqueEmail);
    await page.fill('input[placeholder="••••••••"]', 'testpass1234');
    // Leaving optional fields blank
    await page.fill('input[placeholder="010-XXXX-XXXX"]', '');
    await page.fill('input[placeholder="https://example.com/avatar.jpg"]', '');

    const registered = page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/v1/auth/register' && response.request().method() === 'POST'
    );
    await page.click('.submit-btn');

    const response = await registered;
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
        status: 'success',
        data: { id: expect.any(Number), email: uniqueEmail },
    });
    await expect(page).toHaveURL('/users-management');
});
