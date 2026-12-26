import { expect, test } from '@playwright/test'

// গুগল ফন্ট না এলেও টেস্ট চলবে
test.beforeEach(async ({ page }) => {
  await page.route('**/fonts.g*/**', (r) => r.abort())
  // লগইন করা অবস্থায় শুরু
  await page.addInitScript(() => localStorage.setItem('garitrip-session', JSON.stringify({ phone: '01712345678', role: 'driver' })))
})

test('নিজের পোস্ট: নোটিফিকেশন, "আমি যাচ্ছি" রিকোয়েস্ট, নিন, কনফার্ম হয়ে বক্স লক', async ({ page }) => {
  await page.goto('/driver/community')
  await page.getByRole('button', { name: 'যাত্রী শেয়ার করুন' }).click()
  // ফর্ম খোলা অবস্থায় ফিড ও ফিল্টার দেখা যায় না
  await expect(page.getByRole('group', { name: 'পোস্ট ফিল্টার' })).toHaveCount(0)
  await page.getByRole('button', { name: 'পোস্ট করুন' }).click()
  await expect(page.getByRole('group', { name: 'পোস্ট ফিল্টার' })).toBeVisible()

  await page.locator('a:has-text("আপনার পোস্ট")').first().click()
  await expect(page.getByText('জন ড্রাইভারকে নোটিফিকেশন গেছে')).toBeVisible()

  // অন্য ড্রাইভার "আমি যাচ্ছি" বললে রিকোয়েস্ট আসে
  await expect(page.getByRole('button', { name: 'নিন' })).toBeVisible({ timeout: 6000 })
  await page.getByRole('button', { name: 'নিন' }).click()

  // যাত্রী রাজি হলে বক্স বন্ধ, লেখার ঘর নেই
  await expect(page.getByText('বক্স বন্ধ, তথ্য ও আগের চ্যাট দেখা যাবে')).toBeVisible({ timeout: 6000 })
  await expect(page.getByText('চ্যাট বন্ধ, শুধু দেখা যাবে')).toBeVisible()
  await expect(page.locator('input[aria-label="এই পোস্টে মেসেজ"]')).toHaveCount(0)
  // আগের কথা এখনো দেখা যায়
  await expect(page.getByText('জানালেন: আমি যাচ্ছি')).toBeVisible()
})

test('অন্যের পোস্টে: ব্যানার, আমি যাচ্ছি, চ্যাট, কনফার্ম হয়ে লক', async ({ page }) => {
  await page.goto('/driver')
  const toast = page.getByRole('status').filter({ hasText: 'কার গাড়ি' })
  await expect(toast).toBeVisible({ timeout: 15_000 })
  await toast.getByRole('button').first().click()
  await expect(page).toHaveURL(/\/driver\/community\/\d+/)

  // যোগ দেওয়ার আগে চ্যাট দেখা যায় না
  await expect(page.locator('input[aria-label="এই পোস্টে মেসেজ"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'আমি যাচ্ছি' }).click()

  const input = page.locator('input[aria-label="এই পোস্টে মেসেজ"]')
  await expect(input).toBeVisible()
  await input.fill('৮টার আগে পৌঁছাব')
  await input.press('Enter')

  await expect(page.getByText('চ্যাট বন্ধ, শুধু দেখা যাবে')).toBeVisible({ timeout: 12_000 })
  await expect(input).toHaveCount(0)
})

test('তালিকায় পোস্ট কার্ডে "কার গাড়ি … ঢাকা যাচ্ছে?" ও আমি যাচ্ছি বোতাম', async ({ page }) => {
  await page.goto('/driver/community')
  await expect(page.getByRole('heading', { name: /কার গাড়ি .* ঢাকা যাচ্ছে\?/ }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /আমি যাচ্ছি/ }).first()).toBeVisible()
})
