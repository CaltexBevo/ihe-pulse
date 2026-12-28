import Link from 'next/link';
import { pageMetadata } from '@/lib/og';

export const metadata = pageMetadata({
  title: 'Accessibility | Innovating Higher Ed',
  description: 'Accessibility information and how to report a barrier on Innovating Higher Ed.',
  path: '/accessibility',
});

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-[820px] px-[var(--px)] py-12 text-[var(--text)]">
      <h1 className="mb-4 text-3xl font-bold">Accessibility</h1>
      <p className="mb-8 text-[var(--text-secondary)]">Last reviewed: December 19, 2026</p>
      <div className="space-y-8 leading-relaxed">
        <section>
          <h2 className="mb-3 text-xl font-bold">Using the site</h2>
          <p>Press Tab when a page opens to reach “Skip to main content.” Press Enter to move past the navigation.</p>
          <p className="mt-3">To read the weekly broadcast, follow “Broadcast transcript” on the homepage or edition page when available. Open “Read the full broadcast transcript” to reveal the text.</p>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">Report an accessibility barrier</h2>
          <p>Email <a className="underline text-[var(--cyan)]" href="mailto:info@innovatinghighered.com?subject=Website%20accessibility">info@innovatinghighered.com</a>. Include the page address, what you were trying to do, and what prevented you from doing it. If useful, include your browser and assistive technology. You do not need to share a diagnosis or other sensitive personal information.</p>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">Our accessibility goal</h2>
          <p>We are working toward the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA. Our evaluation is ongoing.</p>
        </section>
        <Link className="inline-block underline text-[var(--cyan)]" href="/">Return to the homepage</Link>
      </div>
    </div>
  );
}
