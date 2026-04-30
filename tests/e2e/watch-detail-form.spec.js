import { test, expect } from '@playwright/test'

test.describe('Watch detail and form functionality', () => {
  test('Back button returns from details page to watchlist', async ({ page }) => {
    await page.goto('/watch/1?page=1')

    await expect(page.getByRole('heading', { name: /dexter/i })).toBeVisible()

    await page.getByRole('button', { name: 'Back' }).click()

    await expect(page).toHaveURL(/\/watchlist\?page=1/)
  })

  test('Edit button opens edit form and Cancel returns to detail page', async ({ page }) => {
    await page.goto('/watch/1?page=1')

    await page.getByRole('button', { name: 'Edit' }).click()

    await expect(page).toHaveURL(/\/edit\/1\?page=1&returnTo=/)
    await expect(page.getByRole('heading', { name: /edit item/i })).toBeVisible()

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL(/\/watch\/1\?page=1/)
  })

  test('Delete button shows confirmation and Cancel closes it', async ({ page }) => {
    await page.goto('/watch/2?page=1')

    await page.getByRole('button', { name: 'Delete' }).click()

    await expect(
      page.getByText(/are you sure you want to delete this item/i)
    ).toBeVisible()

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(
      page.getByText(/are you sure you want to delete this item/i)
    ).not.toBeVisible()
  })

  test('Delete confirmation removes item and returns to watchlist', async ({ page }) => {
    await page.goto('/watch/2?page=1')

    await page.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Yes, Delete' }).click()

    await expect(page).toHaveURL(/\/watchlist\?page=1/)
    await expect(page.getByText('Sherlock')).not.toBeVisible()
  })

})