import { test, expect } from '@playwright/test';

test('PDF 업로드 요청 후 분석된 공고가 등록되어야 한다', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());

    await page.goto('http://localhost:3000/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/dashboard');

    await page.locator('text="Job Listings"').first().click();
    await page.locator('a:has-text("취업정보 추가")').first().click();

    const modal = page.locator('.modal-container');
    await expect(modal).toBeVisible();
    await modal.locator('input[type="file"]').setInputFiles('tests/dummy.pdf');

    const uploaded = page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/v1/sources/pdf' && response.request().method() === 'POST'
    );
    await modal.locator('button[type="submit"]').click();

    const response = await uploaded;
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
        status: 'success',
        data: { id: expect.any(Number), companyName: 'E2E PDF 회사' },
    });
    await expect(modal).toBeHidden();
});
