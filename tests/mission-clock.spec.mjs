import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const demo = pathToFileURL(resolve('ATLAS-3D-Demo.html')).href;
test.use({ offline: true });

test.beforeEach(async ({ page }) => {
  // Control the browser clock so timer assertions do not depend on host speed.
  await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') });
  await page.goto(demo);
  await page.clock.pauseAt(new Date('2025-01-01T01:00:00Z'));
});

test('pausing and switching to manual stepping cancel automatic advancement', async ({ page }) => {
  const phase = page.locator('#phase');
  const play = page.locator('#play');
  await play.click();
  await expect(phase).toHaveText('Etapa 1 de 8 · a decorrer');
  await page.clock.runFor(1600);
  await expect(phase).toHaveText('Etapa 2 de 8 · a decorrer');

  await play.click();
  await expect(phase).toHaveText('Etapa 2 de 8 · em pausa');
  await page.clock.runFor(8000);
  await expect(phase).toHaveText('Etapa 2 de 8 · em pausa');

  await play.click();
  await expect(phase).toHaveText('Etapa 3 de 8 · a decorrer');
  await page.locator('#step').click();
  await expect(phase).toHaveText('Etapa 4 de 8 · em pausa');
  await page.clock.runFor(8000);
  await expect(phase).toHaveText('Etapa 4 de 8 · em pausa');
  await expect(page.locator('.station .state')).toHaveText([
    'Concluído', 'Concluído', 'Na fila', 'Na fila',
  ]);
});

test('reset during playback clears the mission and allows a clean restart', async ({ page }) => {
  const phase = page.locator('#phase');
  const play = page.locator('#play');
  await play.click();
  await page.clock.runFor(3200);
  await expect(phase).toHaveText('Etapa 3 de 8 · a decorrer');
  await page.locator('.station').nth(3).click();

  await page.locator('#reset').click();
  await expect(phase).toHaveText('Pronto para iniciar');
  await expect(page.locator('.station .state')).toHaveText([
    'Na fila', 'Na fila', 'Na fila', 'Na fila',
  ]);
  await expect(page.locator('#details h2')).toHaveText('Lume / Pesquisa');
  await expect(page.locator('#events')).toHaveText('Nenhum evento ainda.');
  await page.clock.runFor(16000);
  await expect(phase).toHaveText('Pronto para iniciar');

  await expect(play).toHaveText('Iniciar');
  await play.click();
  await expect(phase).toHaveText('Etapa 1 de 8 · a decorrer');
  await page.clock.runFor(1600);
  await expect(phase).toHaveText('Etapa 2 de 8 · a decorrer');
});

test('automatic playback stops at the last stage without phantom events', async ({ page }) => {
  const phase = page.locator('#phase');
  await page.locator('#play').click();
  await page.clock.runFor(7 * 1600);
  await expect(phase).toHaveText('Missão concluída');
  await expect(page.locator('#play')).toBeDisabled();
  await expect(page.locator('#step')).toBeDisabled();
  await expect(page.locator('.station .state')).toHaveText([
    'Concluído', 'Concluído', 'Concluído', 'Concluído',
  ]);
  const events = await page.locator('#events li').allTextContents();
  expect(events.at(-1)).toContain('Postal revisto. Missão concluída.');
  await page.clock.runFor(16000);
  await expect(phase).toHaveText('Missão concluída');
  expect(await page.locator('#events li').allTextContents()).toEqual(events);
});
