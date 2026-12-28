import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const demo = pathToFileURL(resolve('ATLAS-3D-Demo.html')).href;
test.use({ offline: true });

test('renders on desktop, rotates camera, inspects stations and steps through the mission offline', async ({ page }) => {
  const pageErrors = [], remoteRequests = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('request', request => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  await page.goto(demo);
  await expect(page.getByRole('heading', { name: 'ATLAS 3D' })).toBeVisible();
  await expect(page.locator('.station')).toHaveCount(4);
  const scene = page.locator('#world');
  const snapshot = () => scene.evaluate(canvas => canvas.toDataURL());
  expect(await scene.evaluate(canvas => {
    const { width, height } = canvas;
    const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    let count = 0;
    for (let n = 3; n < rgba.length; n += 4) if (rgba[n]) count++;
    return count;
  })).toBeGreaterThan(10000);
  const initial = await snapshot();
  await page.getByRole('button', { name: 'Rodar à direita' }).click();
  expect(await snapshot()).not.toBe(initial);
  await page.getByRole('button', { name: 'Repor vista da câmara' }).click();
  expect(await snapshot()).toBe(initial);
  await scene.focus();
  await page.keyboard.press('3');
  await expect(page.locator('#details h2')).toHaveText('Nexo / Montagem');
  await expect(page.locator('.station').nth(2)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /Vésper/ }).click();
  await expect(page.locator('#details h2')).toHaveText('Vésper / Revisão');
  const next = page.getByRole('button', { name: 'Avançar etapa' });
  for (let i = 0; i < 8; i++) await next.click();
  await expect(page.locator('#phase')).toHaveText('Missão concluída');
  await expect(page.locator('#details')).toContainText('Checklist final concluída');
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Repor simulação' }).click();
  await expect(page.locator('#phase')).toHaveText('Pronto para iniciar');
  await expect(page.locator('#events')).toContainText('Nenhum evento ainda.');
  expect(pageErrors).toEqual([]);
  expect(remoteRequests).toEqual([]);
});

test('keeps controls usable on a narrow viewport and supports play / pause', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(demo);
  await expect(page.locator('#world')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await expect(page.locator('#phase')).toContainText('Etapa 1 de 8');
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.locator('#phase')).toContainText('em pausa');
  await expect(page.getByRole('button', { name: 'Retomar' })).toBeEnabled();
});
