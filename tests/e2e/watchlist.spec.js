import { test, expect } from '@playwright/test'

test.describe('Watchlist functionality', () => {
  test('View button opens item details page', async ({ page }) => {
    await page.goto('/watchlist?page=1')

    await expect(page.getByRole('heading', { name: /my watchlist/i })).toBeVisible()

    await page.getByRole('button', { name: 'View' }).first().click()

    await expect(page).toHaveURL(/\/watch\/\d+\?page=1/)
  })

  test('pagination moves from page 1 to page 2', async ({ page }) => {
    await page.goto('/watchlist?page=1')

    await expect(page.getByText(/page 1\/2/i)).toBeVisible()

    await page.getByRole('button', { name: '>' }).click()

    await expect(page).toHaveURL(/\/watchlist\?page=2/)
    await expect(page.getByText(/page 2\/2/i)).toBeVisible()
  })

  test('add button opens add form page', async ({ page }) => {
    await page.goto('/watchlist?page=1')

    await page.getByRole('button', { name: 'ADD' }).click()

    await expect(page).toHaveURL(/\/add\?page=1/)
    await expect(page.getByRole('heading', { name: /add new item/i })).toBeVisible()
  })
})