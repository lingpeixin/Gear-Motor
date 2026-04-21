// @ts-check
const path = require('path');
const { pathToFileURL } = require('url');
const { test, expect } = require('@playwright/test');

const INDEX_URL = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

test.describe('关节模组 index.html', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(INDEX_URL, { waitUntil: 'domcontentloaded' });
  });

  test('页面标题与主标题可见', async ({ page }) => {
    await expect(page).toHaveTitle(/关节模组/);
    await expect(page.locator('.page-name')).toContainText('关节模组计算相关');
    await expect(page.getByRole('heading', { name: '输入模块' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '输出模块' })).toBeVisible();
  });

  test('电机模块存在且可展开齿轮与输出区', async ({ page }) => {
    await expect(page.locator('#panelMotor')).toBeVisible();
    await expect(page.locator('#panelGear')).toBeVisible();
    await expect(page.locator('#out-performance-body')).toBeVisible();
    await expect(page.locator('#out-strength-body')).toBeVisible();
  });

  test('齿轮传动：级数选择与标签切换后输出区有计算表格', async ({ page }) => {
    const gearPanel = page.locator('#panelGear');
    await gearPanel.scrollIntoViewIfNeeded();

    // 第一关节齿轮链内的传动级数下拉（id 形如 gear-b0-stage-count）
    const stageCount = page.locator('#gear-b0-stage-count');
    await expect(stageCount).toBeVisible({ timeout: 15_000 });
    await stageCount.selectOption('4');

    // 默认 3 个关节自由度会有 3 套「第 n 级」按钮，必须限定在关节 1 的齿轮块内
    const gearChain1 = page.locator('#gearBranches .gear-chain').first();
    await expect(gearChain1.getByRole('button', { name: '第 4 级' })).toBeVisible();
    await gearChain1.getByRole('button', { name: '第 2 级' }).click();

    // 圆柱齿轮类型下应有 z1 输入
    const z1 = page.locator('#gear-b0-s2-z1');
    await expect(z1).toBeVisible();
    await z1.fill('20');
    await page.locator('#gear-b0-s2-z2').fill('60');
    // 圆柱级：名义中心距 a = m_n(z1+z2)/(2cosβ)；默认 m_n=0.5、β=0 → 0.5×80/2 = 20 mm
    await expect(page.locator('#gear-b0-s2-a-auto')).toHaveValue('20');

    // 防抖刷新输出
    await expect
      .poll(
        async () => {
          const perf = page.locator('#out-performance-body');
          const t = await perf.innerText();
          return t.includes('关节自由度 1') && t.includes('i');
        },
        { timeout: 8000 }
      )
      .toBeTruthy();

    const perfText = await page.locator('#out-performance-body').innerText();
    expect(perfText).toMatch(/传动比|i/);
  });

  test('电机扭矩填写后性能表出现数值', async ({ page }) => {
    const n0 = page.locator('#motor-branch-0-n0-speed');
    await n0.scrollIntoViewIfNeeded();
    await expect(n0).toBeVisible({ timeout: 15_000 });
    await page.locator('#motor-branch-0-eta-speed').fill('3000');
    await page.locator('#motor-branch-0-eta-torque').fill('0.02');

    await expect
      .poll(
        async () => {
          const t = await page.locator('#out-performance-body').innerText();
          return /\d/.test(t) && (t.includes('r/min') || t.includes('N·m'));
        },
        { timeout: 8000 }
      )
      .toBeTruthy();
  });
});
