import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { assertValidAiDirectoryData } from '@/lib/data/ai-directory-schema';

export const getDirectoryData = cache(() => {
  const data: unknown = JSON.parse(readFileSync(join(process.cwd(), 'public/data/ai-apps.json'), 'utf8'));
  assertValidAiDirectoryData(data);
  return data;
});

export function getDirectoryLogoUrl(slug: string) {
  const filename = `${slug}.png`;
  return existsSync(join(process.cwd(), 'public', 'logos', filename)) ? `/logos/${filename}` : null;
}
