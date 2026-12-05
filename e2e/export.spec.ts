import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { expect, test } from '@playwright/test';
import JSZip from 'jszip';
import { serveDir } from './serveDir';

async function unzipTo(zipPath: string, dir: string): Promise<void> {
  const zip = await JSZip.loadAsync(await readFile(zipPath));
  for (const entry of Object.values(zip.files)) {
    if (entry.dir) continue;
    const target = join(dir, entry.name);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, await entry.async('nodebuffer'));
  }
}

test('edit, download, and serve the exported site', async ({ page, browser }) => {
  await page.goto('/');
  // A first visit has nothing saved, so no warning should appear.
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Other' }).click();
  await page.getByText('Starfield', { exact: true }).click();
  await page.getByLabel('Full name').fill('Test Person E2E');

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my site' }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('test-person-e2e-portfolio.zip');

  const dir = await mkdtemp(join(tmpdir(), 'portfolio-kit-e2e-'));
  const zipPath = join(dir, 'site.zip');
  await download.saveAs(zipPath);
  // Served under a sub-path, like https://user.github.io/my-site/, to prove all paths are relative.
  const hostRoot = join(dir, 'host');
  await unzipTo(zipPath, join(hostRoot, 'my-site'));

  const server = await serveDir(hostRoot);
  const visitor = await browser.newPage();
  const errors: string[] = [];
  visitor.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  visitor.on('pageerror', (error) => errors.push(error.message));
  try {
    await visitor.goto(`${server.url}my-site/`);
    await expect(visitor.getByRole('heading', { level: 1, name: 'Test Person E2E' })).toBeVisible();
    await expect(visitor).toHaveTitle(/Test Person E2E/);
    await expect(visitor.locator('canvas, [data-testid="hero-fallback"]').first()).toBeAttached();
    // On a fresh editor, picking a look in another group loads that group's sample (Other's).
    await expect(
      visitor.getByRole('heading', { level: 2, name: 'Experience', exact: true }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await visitor.close();
    await server.close();
    await rm(dir, { recursive: true, force: true });
  }
});
