import { test, expect } from '@playwright/test'

const host = 'http://127.0.0.1:15175'

test('请求独立配置地址并显示连接错误', async ({ page }) => {
  const seen: string[] = []
  page.on('request', (request) => seen.push(request.url()))
  await page.goto(host + '/')
  await expect(page.getByText('欢迎登录', { exact: true })).toBeVisible()
  await expect(page.getByText('演示体验', { exact: true })).toHaveCount(0)
  await page.getByPlaceholder('请输入员工账号').fill('chen')
  await page.getByPlaceholder('请输入密码').fill('Radloop8')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('.arco-alert')).toContainText('服务不可用')
  expect(seen).toContain('http://127.0.0.1:19741/api/v1/auth/login')
  expect(seen.some((url) => /mocks\/|mockServiceWorker/.test(url))).toBe(false)
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations().then((r) => r.length))).toBe(
    0,
  )
  await expect(page).toHaveURL(/login/)
})

test('丢失响应时自动和手动重试复用同一写请求幂等键', async ({ page }) => {
  const keys: string[] = []
  const headers = {
    'access-control-allow-origin': host,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': '*',
  }
  await page.route('http://127.0.0.1:19741/api/v1/auth/login', async (route) => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    keys.push(request.headers()['idempotency-key'])
    if (keys.length <= 2) return route.abort('failed')
    return route.fulfill({
      status: 401,
      headers,
      json: {
        code: 'BAD_CREDENTIALS',
        message: '测试凭证不匹配',
        requestId: 'request-401',
        fieldErrors: {},
      },
    })
  })
  await page.goto(host)
  await page.getByPlaceholder('请输入员工账号').fill('test-user')
  await page.getByPlaceholder('请输入密码').fill('test-only')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('.arco-alert')).toContainText('服务不可用')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('.arco-alert')).toContainText('测试凭证不匹配')
  expect(keys).toHaveLength(3)
  expect(keys[0]).toBeTruthy()
  expect(new Set(keys).size).toBe(1)
  await page.getByPlaceholder('请输入密码').fill('other-value')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect.poll(() => keys.length).toBe(4)
  expect(keys[3]).not.toBe(keys[0])
})

test('启动时清理遗留模拟注册，且不读取旧演示会话', async ({ page }) => {
  // Service Worker 请求不走 page.route，改在浏览器上下文拦截。
  await page.context().route('**/mockServiceWorker.js', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()))',
    }),
  )
  await page.goto(host)
  await expect(page.getByText('欢迎登录', { exact: true })).toBeVisible()
  await page.evaluate(async () => {
    sessionStorage.setItem('radloop.demo.session', 'test-demo-only')
    await navigator.serviceWorker.register('/mockServiceWorker.js')
    await navigator.serviceWorker.ready
  })
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.reload()
  await expect(page.getByText('欢迎登录', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations().then((r) => r.length))).toBe(
    0,
  )
  expect(requests.some((url) => url.endsWith('/auth/me'))).toBe(false)
})
