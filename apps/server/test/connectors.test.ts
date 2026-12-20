import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readConfig } from '../src/platform/config.ts';
import { localConnectors } from '../src/platform/connectors.ts';

test('local photos can be saved, read and removed', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'ceao-photos-'));
  const { photos } = localConnectors(folder);
  await photos.save('a/photo-1.jpg', new Uint8Array([1, 2, 3]));
  expect([...(await photos.read('a/photo-1.jpg'))!]).toEqual([1, 2, 3]);
  await photos.remove('a/photo-1.jpg');
  await photos.remove('a/photo-1.jpg');
  expect(await photos.read('a/photo-1.jpg')).toBeNull();
  for (const key of ['../escape.jpg', '/root.jpg', 'a/../../b', 'C:\\x.jpg', '']) {
    await expect(photos.save(key, new Uint8Array())).rejects.toThrow('Invalid photo key');
  }
  await rm(folder, { recursive: true });
});

test('local email and push are printed', async () => {
  const lines: string[] = [];
  const { mail, push } = localConnectors('unused', (line) => lines.push(line));
  await mail.send({ to: 'maya@example.com', subject: 'Hello', text: 'Your link' });
  await push.send({ device: 'phone', title: 'Something new' });
  expect(lines.join()).toMatch(/maya@example\.com[\s\S]*Your link[\s\S]*Something new/);
});

test('the live site refuses to start half set up', () => {
  expect(() => readConfig({ NODE_ENV: 'production' })).toThrow('DATABASE_URL is required');
  expect(() => readConfig({ NODE_ENV: 'production', DATABASE_URL: 'postgres://db/ceao' })).toThrow('not set up yet');
  expect(() => readConfig({ PORT: 'abc' })).toThrow();
  expect(readConfig({}).port).toBe(3000);
});
