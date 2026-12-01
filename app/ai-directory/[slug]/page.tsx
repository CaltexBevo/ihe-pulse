import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/og';
import { formatAiDirectoryDate, getAiDirectoryReviewLabel } from '@/lib/data/ai-directory-schema';
import { getDirectoryData, getDirectoryLogoUrl } from '../directory-data';
import { pricingLabels, roleLabels } from '../directory-query';
import DirectoryLogo from '../DirectoryLogo';
import DirectoryReturn from '../DirectoryReturn';
import styles from '../catalog.module.css';
import detail from './detail.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return getDirectoryData().tools.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getDirectoryData().tools.find(item => item.slug === slug);
  if (!tool) return {};

  return pageMetadata({
    title: `${tool.name} | AI Directory | Innovating Higher Ed`,
    description: tool.tagline,
    path: `/ai-directory/${slug}`,
  });
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;

  return (
    <section className={detail.section}>
      <h2>{title}</h2>
      <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </section>
  );
}

export default async function AppDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = getDirectoryData();
  const tool = data.tools.find(item => item.slug === slug);
  if (!tool) notFound();

  const retired = tool.review.status === 'retire-candidate';
  const officialSources = data.sources.filter(source => tool.review.evidenceIds.includes(source.id));
  const uniqueSources = officialSources.filter((source, index, all) => all.findIndex(item => item.url === source.url) === index);
  const visitUrl = retired
    ? officialSources.find(source => source.sourceType === 'official-status')?.url ?? tool.platformUrl
    : tool.platformUrl;
  const visitLabel = retired ? 'Read service notice' : `Visit ${tool.name}`;
  const reviewDate = formatAiDirectoryDate(tool.review.reviewedAt);
  const checkedPricing = formatAiDirectoryDate(tool.pricing.checkedAt);
  const reviewLabel = getAiDirectoryReviewLabel(tool.review);
  const sourceNote = tool.review.unresolvedClaims.join(' ');
  const distinctBestUses = tool.bestFor.filter(item => !tool.values.includes(item));

  return (
    <div className={detail.page} id="tool-top" tabIndex={-1}>
      <DirectoryReturn slug={slug} focusOnArrival />
      <article>
        <header className={detail.header}>
          <div className={detail.titleRow}>
            <DirectoryLogo name={tool.name} src={getDirectoryLogoUrl(tool.slug)} />
            <div>
              <p className={styles.kicker}>{tool.category}</p>
              <h1 id="tool-title" tabIndex={-1}>{tool.name}</h1>
            </div>
          </div>
          <p className={detail.tagline}>{tool.tagline}</p>
          <div className={detail.actions}>
            <a className={styles.primary} href={visitUrl} target="_blank" rel="noopener noreferrer">{visitLabel}<span className={styles.srOnly}> (opens in a new tab)</span></a>
            <a href="#tool-sources" className={styles.returnLink}>Sources and review</a>
            {tool.badge && <span className={detail.badge}>{tool.badge}</span>}
            {tool.staffPick && <span className={styles.pick}>Staff Pick</span>}
          </div>
        </header>

        <div className={detail.body}>
          <aside className={detail.facts} aria-label="Tool facts">
            <dl>
              {!retired && (
                <div>
                  <dt>Pricing</dt>
                  <dd>{pricingLabels[tool.pricing.model]}{tool.pricing.startingPrice && <> · From {tool.pricing.startingPrice}</>}</dd>
                </div>
              )}
              <div>
                <dt>Source review</dt>
                <dd>{reviewLabel}{reviewDate && tool.review.status !== 'current' && <> · {reviewDate}</>}</dd>
              </div>
              <div>
                <dt>Content updated</dt>
                <dd><time dateTime={tool.review.contentUpdatedAt}>{formatAiDirectoryDate(tool.review.contentUpdatedAt)}</time></dd>
              </div>
              <div>
                <dt>Designed For</dt>
                <dd>{tool.roles.map(role => roleLabels[role]).join(', ')}</dd>
              </div>
            </dl>
            {sourceNote && <p className={detail.reviewNote}>{sourceNote}</p>}
            <a className={styles.returnLink} href="#tool-pricing">Pricing Breakdown</a>
          </aside>

          <div className={detail.essentials}>
            <section className={detail.section}>
              <h2>{retired ? 'Service Status' : 'What It Does'}</h2>
              <p>{tool.description}</p>
            </section>
            <DetailList title="Why It Matters for Higher Ed" items={tool.values} />
            {!retired && <DetailList title="Best For" items={distinctBestUses} />}
          </div>

          <div className={detail.more}>
            <DetailList title="What It Does Well" items={tool.strengths} />
            <DetailList title="Limitations to Check" items={tool.limitations} />
            <DetailList title="Key Features" items={tool.keyFeatures} />
            {tool.pros.length > 0 && tool.cons.length > 0 && (
              <>
                <DetailList title="Pros" items={tool.pros} />
                <DetailList title="Cons" items={tool.cons} />
              </>
            )}
            <section className={detail.section} id="tool-pricing" tabIndex={-1} aria-labelledby="tool-pricing-title">
              <h2 id="tool-pricing-title">Pricing Breakdown</h2>
              <p>{tool.pricing.details}</p>
              <p className={detail.finePrint}>Access information checked {checkedPricing}. {retired ? 'Read the official notice for the service timeline.' : 'Confirm the current plan before subscribing.'}</p>
            </section>
            {tool.quickstart && (
              <section className={detail.section}>
                <h2>Getting Started</h2>
                <p>{tool.quickstart}</p>
              </section>
            )}
            <DetailList title="Integrations" items={tool.integrations} />
            <section className={detail.section} id="tool-sources" tabIndex={-1} aria-labelledby="tool-sources-title">
              <h2 id="tool-sources-title">Sources and review</h2>
              <p>{reviewDate && <>Official information checked {reviewDate}. </>}Practical uses are editorial suggestions based on documented capabilities. This is not a hands-on product test or an institutional endorsement.</p>
              {tool.staffPick && <p><strong>Staff Pick</strong> is an editorial selection. The label is not a product-testing or verification badge.</p>}
              {uniqueSources.length > 0 && (
                <ul>
                  {uniqueSources.map(source => (
                    <li key={source.id}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<span className={styles.srOnly}> (opens in a new tab)</span></a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>

        <footer className={detail.footer}>
          <DirectoryReturn slug={slug} />
          <a className={styles.primary} href={visitUrl} target="_blank" rel="noopener noreferrer">{visitLabel}<span className={styles.srOnly}> (opens in a new tab)</span></a>
        </footer>
      </article>
    </div>
  );
}
