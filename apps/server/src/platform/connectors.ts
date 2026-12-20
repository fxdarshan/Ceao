// Everything outside Ceao sits behind one of these, so it can be replaced.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export interface PhotoStore {
  save(key: string, data: Uint8Array): Promise<void>;
  /** Null when there is no such photo. */
  read(key: string): Promise<Uint8Array | null>;
  /** Deleting twice is fine. */
  remove(key: string): Promise<void>;
}
export interface Mailer { send(mail: { to: string; subject: string; text: string }): Promise<void> }
export interface Pusher { send(push: { device: string; title: string }): Promise<void> }
export interface Connectors { photos: PhotoStore; mail: Mailer; push: Pusher }

/** For this computer only: photos go to a folder, and messages are printed. */
export function localConnectors(folder: string, print: (line: string) => void = console.log): Connectors {
  const pathFor = (key: string) => {
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*(\.[a-z0-9]+)?$/.test(key)) throw new Error('Invalid photo key');
    return join(folder, key);
  };
  return {
    photos: {
      async save(key, data) {
        const path = pathFor(key);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, data);
      },
      async read(key) {
        const path = pathFor(key);
        try {
          return await readFile(path);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
          throw error;
        }
      },
      remove: async (key) => rm(pathFor(key), { force: true }),
    },
    mail: { send: async ({ to, subject, text }) => print(`\n[email to ${to}] ${subject}\n${text}\n`) },
    push: { send: async ({ device, title }) => print(`[push to ${device}] ${title}`) },
  };
}
