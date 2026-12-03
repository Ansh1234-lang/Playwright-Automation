import { expect, type Page } from '@playwright/test';

export async function acceptCookiesIfPresent(page: Page): Promise<void> {
  const acceptAllButton = page.getByRole('button', {
    name: /^Accept all$/i,
  });
  if (await acceptAllButton.isVisible()) {
    await acceptAllButton.click();
    await expect(acceptAllButton).toBeHidden();
  }
}
