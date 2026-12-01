'use client';

import { usePathname } from 'next/navigation';

/** Keep the two deferred sections on their existing design, including detail routes. */
export default function SiteLightBackground() {
  const pathname = usePathname();
  const section = pathname.split('/')[1];
  const wavelength = section !== 'ai-directory' && section !== 'prompts';

  return <span hidden aria-hidden="true" data-site-light-background data-wavelength={wavelength || undefined} />;
}
