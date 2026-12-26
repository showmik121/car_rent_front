import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => { await page.route('**/fonts.g*/**', (r) => r.abort()) })

test('লগইন ছাড়া খুললে আগে লগইন পেজ আসে', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'স্বাগতম' })).toBeVisible()
  await page.goto('/driver/community')
  await expect(page).toHaveURL(/\/login$/)
})

test('ভুল নম্বর দিলে ত্রুটি, কোড যায় না', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('মোবাইল নম্বর').fill('0171234')
  await page.getByRole('button', { name: 'কোড পাঠান' }).click()
  await expect(page.getByRole('alert')).toContainText('১১ অঙ্কের')
  await expect(page.getByRole('heading', { name: 'কোড দিন' })).toHaveCount(0)
})

test('যাত্রী: নম্বর, কোড, হোম পেজ; লগআউটে আবার লগইন', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('মোবাইল নম্বর').fill('01712345678')
  await page.getByRole('button', { name: 'কোড পাঠান' }).click()
  await expect(page.getByRole('heading', { name: 'কোড দিন' })).toBeVisible()

  // ভুল কোড
  await page.getByLabel('৪ সংখ্যার কোড').fill('9999')
  await expect(page.getByRole('alert')).toContainText('কোড মেলেনি')

  // ঠিক কোড
  await page.getByLabel('৪ সংখ্যার কোড').fill('1234')
  await expect(page).toHaveURL(/\/$/, { timeout: 5000 })
  await expect(page.getByRole('heading', { name: /স্বাগতম/ })).toBeVisible()

  // রিলোডেও লগইন থাকে
  await page.reload()
  await expect(page).toHaveURL(/\/$/)

  await page.getByRole('link', { name: 'প্রোফাইল' }).first().click()
  await expect(page).toHaveURL(/\/profile$/)
  await expect(page.getByText('০১৭১২-৩৪৫৬৭৮').first()).toBeVisible()
  await page.getByRole('button', { name: 'লগআউট' }).click()
  await expect(page).toHaveURL(/\/login$/)
})

test('ড্রাইভার হিসেবে লগইন করলে ড্যাশবোর্ডে যায়', async ({ page }) => {
  await page.goto('/login')
  await page.getByText('ড্রাইভার', { exact: true }).click()
  await page.getByLabel('মোবাইল নম্বর').fill('01812345678')
  await page.getByText('WhatsApp', { exact: true }).click()
  await page.getByRole('button', { name: 'কোড পাঠান' }).click()
  await expect(page.getByText('WhatsApp-এ ৪ সংখ্যার কোড')).toBeVisible()
  await page.getByLabel('৪ সংখ্যার কোড').fill('1234')
  await expect(page).toHaveURL(/\/driver$/, { timeout: 5000 })
})

test('যাত্রী ড্রাইভারের পেজে ঢুকতে পারে না', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('garitrip-session', JSON.stringify({ phone: '01712345678', role: 'passenger' })))
  await page.goto('/driver/community')
  await expect(page).toHaveURL(/localhost:\d+\/$/)
  await expect(page.getByRole('link', { name: 'ড্রাইভার হিসেবে দেখুন' })).toHaveCount(0)
})

test('ড্রাইভার যাত্রীর পেজে ঢুকতে পারে না, প্রোফাইল থেকে লগআউট করে', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('garitrip-session', JSON.stringify({ phone: '01712345678', role: 'driver' })))
  await page.goto('/trip')
  await expect(page).toHaveURL(/\/driver$/)
  await page.goto('/driver/profile')
  await page.getByRole('button', { name: 'লগআউট' }).click()
  await expect(page).toHaveURL(/\/login$/)
})
