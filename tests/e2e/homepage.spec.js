import { test, expect } from '@playwright/test'

test.describe('Homepage functionality', () => {
  test('LOGIN button navigates to login page', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'TV Tracker' })).toBeVisible()

    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('REGISTER button navigates to register page', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'REGISTER' }).click()
    await expect(page).toHaveURL(/\/register/)
  })

})