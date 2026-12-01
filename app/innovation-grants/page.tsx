import type { InnovationGrantAsOf } from "@/lib/innovation-grants-shared";
import Link from "next/link";
import Image from "next/image";
import EmailSignup from "@/components/EmailSignup";
import GrantUpdatedDate from "@/components/GrantUpdatedDate";
import GrantFinder from "./GrantFinder";
import PortalFundingTally from "./PortalFundingTally";
import PortalDayRefresh from "./PortalDayRefresh";
import {
  INNOVATION_GRANTS_AREA_FILTERS,
  INNOVATION_GRANTS_FULL_SEARCH_DATE,
  INNOVATION_GRANTS_VERIFIED_ON,
  getInnovationGrantDaysUntilDeadline,
  getInnovationGrantLifecycle,
  getInnovationGrantPacificAsOfDate,
  getInnovationGrantPacificCalendarDate,
  isInnovationGrantNewThisWeek,
  sortInnovationGrantOpportunities,
  type InnovationGrantArea,
  type InnovationGrantOpportunity,
} from "@/lib/innovation-grants-shared";
import { getPublicInnovationGrants } from "@/lib/data/innovation-grants-public";
import { getHomepageGrantSummary } from "@/lib/innovation-grants-homepage";
import { pageMetadata } from "@/lib/og";
import styles from "./portal.module.css";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { share } = await searchParams;
  // Only an exact, allowlisted campaign selects frozen artwork.
  const campaign = share === "grants-20261112"
    ? {
        imagePath: "/images/grants/grants-share-20261112.png",
        imageAlt: "A glowing blue portal frames the grant finder beside “Funding? Indeed there’s a portal for that.” The portal tracks 94 programs with 38 open, including eight closing soon. Three opportunities were added in the latest search. Reported current program funding is $84,799,990.",
      }
    : share === "grants-20260929"
      ? {
          imagePath: "/images/grants/grants-share-20260929.png",
          imageAlt: "Grant Portal from Innovating Higher Ed. Grant funding snapshot as of September 29, 2026.",
        }
      : undefined;
  const summary = getHomepageGrantSummary(getPublicInnovationGrants());
  const metadata = pageMetadata({
    title: "Grant Portal | Innovating Higher Ed",
    description:
      "Find current higher-education innovation grant opportunities by who can apply, what they fund, and when they close.",
    path: "/innovation-grants",
    imagePath: campaign?.imagePath ??
      `/innovation-grants/opengraph-image?v=hero-total-v2-${summary.asOfDate}-${summary.funding.publishedProgramPoolUsd}`,
    imageAlt: campaign?.imageAlt ??
      "Your innovation. Our grant portal. Reported current program funding from Innovating Higher Ed.",
    imageWidth: campaign ? 1672 : 1200,
    imageHeight: campaign ? 941 : 630,
    twitterCard: "summary_large_image",
  });

  if (share === "grants-20261112" && campaign && metadata.twitter) {
    metadata.twitter.images = [{
      url: campaign.imagePath,
      alt: campaign.imageAlt,
    }];
  }
  return metadata;
}

export const dynamic = "force-dynamic";

const folderDescriptions: Record<InnovationGrantArea, string> = {
  "ai-emerging-technology": "AI literacy, responsible adoption, and new learning tools.",
  "teaching-learning": "Course redesign, active learning, and pedagogy.",
  "student-success": "Retention, belonging, and support that reaches students.",
  "workforce-pathways": "Credentials, partnerships, and classroom-to-career routes.",
  "community-college-innovation": "Two-year college pathways, teaching, and institutional capacity.",
  "digital-transformation-infrastructure": "Technology and systems that support learning.",
  "research-evidence-building": "Evidence to understand and improve education.",
  "faculty-development": "Educator learning, teaching capacity, and professional growth.",
};

function areaLabel(area: string): string {
  return INNOVATION_GRANTS_AREA_FILTERS.find((filter) => filter.id === area)?.label ?? area;
}

function dateLabel(value: string): string {
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function deadlineCountdown(opportunity: InnovationGrantOpportunity, asOf: InnovationGrantAsOf): string {
  const lifecycle = getInnovationGrantLifecycle(opportunity, asOf);
  if (lifecycle === "opening-soon") return "Opening soon";
  if (lifecycle === "recurring-watchlist") return "Planning only";
  const days = getInnovationGrantDaysUntilDeadline(opportunity, asOf);
  if (days === undefined) return "See official deadline";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  if (days > 1) return `${days} days left`;
  return "Deadline passed";
}

function OpportunityLine({
  opportunity,
  asOf,
  urgent,
}: {
  opportunity: InnovationGrantOpportunity;
  asOf: InnovationGrantAsOf;
  urgent?: boolean;
}) {
  const firstArea = opportunity.innovationAreas[0];
  const lifecycle = getInnovationGrantLifecycle(opportunity, asOf);
  return (
    <Link
      className="row"
      href={`/innovation-grants/directory?id=${opportunity.id}#grant-${opportunity.id}`}
    >
      <span className="copy">
        <span className="tag">{areaLabel(firstArea)}</span>
        <h3>{opportunity.title}</h3>
        <span className="meta">{opportunity.source}</span>
      </span>
      <span className="end">
        <span className={`chip ${urgent || lifecycle === "closing-soon" ? "due" : "new"}`}>
          {urgent ? deadlineCountdown(opportunity, asOf) : `Added ${dateLabel(opportunity.portalAddedDate)}`}
        </span>
      </span>
    </Link>
  );
}

export default function InnovationGrantsPage() {
  const now = new Date();
  const asOf = getInnovationGrantPacificAsOfDate(now);
  const asOfDate = getInnovationGrantPacificCalendarDate(now);
  const opportunities = getPublicInnovationGrants();
  const summary = getHomepageGrantSummary(opportunities, now);
  const snapshot = summary.funding;
  const cohortLabel = summary.latestDate ? new Date(`${summary.latestDate}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  }) : null;
  const { breakdown } = summary;
  const statusLabel = [
    breakdown.open && `${breakdown.open} open`,
    breakdown.watchlist && `${breakdown.watchlist} watchlist`,
    breakdown.openingSoon && `${breakdown.openingSoon} opening soon`,
    breakdown.closed && `${breakdown.closed} closed`,
  ].filter(Boolean).join(" + ");
  const active = opportunities.filter((opportunity) => {
    const lifecycle = getInnovationGrantLifecycle(opportunity, asOf);
    return lifecycle === "open-now" || lifecycle === "closing-soon" || lifecycle === "opening-soon";
  });
  const recent = sortInnovationGrantOpportunities(
    active.filter((opportunity) => isInnovationGrantNewThisWeek(opportunity, asOf)),
    "recently-added",
    asOf,
  ).slice(0, 3);
  const closingSoon = sortInnovationGrantOpportunities(
    active.filter((opportunity) => getInnovationGrantLifecycle(opportunity, asOf) === "closing-soon"),
    "deadline",
    asOf,
  ).slice(0, 3);
  const featured = sortInnovationGrantOpportunities(
    active.filter((opportunity) => getInnovationGrantLifecycle(opportunity, asOf) === "open-now"),
    "recommended",
    asOf,
  )[0] ?? closingSoon[0];
  return (
    <>
    <div className={`${styles.portal} ${styles.home}`}>
        <PortalDayRefresh asOfDate={asOfDate} refreshAt={summary.refreshAt} />
        <header className="grant-masthead">
          <h1>Grant <em>Portal</em></h1>
          <Link href="/innovation-grants/directory">Find grant opportunities</Link>
        </header>

        <div className="hero">
          <section className="statement" aria-labelledby="portal-statement">
            <h2 id="portal-statement">Your innovation. <em>Our grant portal.</em></h2>
            <p>Start with the <a href="#portal-finder">filters below</a> to explore higher-education grant opportunities by who can apply, what they fund, and when they close. Each listing points you to the official funder for details.</p>
          </section>

          <section className="finder" id="portal-finder" tabIndex={-1} aria-labelledby="finder-heading">
            <h2 id="finder-heading">Tell us what you&apos;re <em>working on</em></h2>
            <p className="sub">Choose the broadest fit that feels right. You can refine every field in the full directory.</p>
            <GrantFinder />
            <p className="fine">Matches are potential matches. Confirm eligibility, deadlines, and application access with the official funder.</p>
          </section>

          <div className={styles.grantShowcase}>
            <Image
              className={styles.grantArtwork}
              src="/images/wavelength/grant-review.webp"
              alt="A blue magnifier highlights eligibility on a grant opportunity sheet with an application deadline."
              width={1400}
              height={933}
              sizes="(max-width: 720px) 93vw, (max-width: 1080px) 54vw, 34vw"
            />
            {featured && (
              <section className={styles.grantExample} aria-labelledby="featured-grant-heading">
                <h2 id="featured-grant-heading">Open opportunity</h2>
                <Link href={`/innovation-grants/directory?id=${featured.id}#grant-${featured.id}`}>
                  {featured.title}
                </Link>
                <p>{featured.source}</p>
                <dl>
                  <dt>Deadline</dt>
                  <dd>{featured.deadline}</dd>
                </dl>
              </section>
            )}
          </div>
        </div>

        <div className="inventory">
          <div className="metrics" id="metrics" aria-label="Current grant directory totals">
            <div className="funding">
              <PortalFundingTally amount={snapshot.publishedProgramPoolUsd} />
              <small>reported current program funding</small>
            </div>
            <div className="program-total">
              <b>{summary.totalCount}</b>
              <small>grants &amp; support programs</small>
              <small className="metric-detail">{snapshot.openOpportunityCount} currently open</small>
            </div>
            <div className="latest-additions">
              <b>{summary.latestCount}</b>
              <small>{cohortLabel ? <>added <time dateTime={summary.latestDate!}>{cohortLabel}</time></> : "No dated additions yet"}</small>
              {statusLabel && <small className="metric-detail">{statusLabel}</small>}
            </div>
            <div>
              <b>{snapshot.closingSoonCount}</b>
              <small>closing soon</small>
            </div>
          </div>
          <p className="funding-note" id="fundingNote">
            Across {snapshot.publishedProgramPoolCount} program pools, including {snapshot.approximatePoolCount} approximate totals. Not a promise of remaining funds. Awards are competitive.
          </p>
          <p className="checkpoint" id="checkpoint">
            <GrantUpdatedDate /> · Latest inventory check {INNOVATION_GRANTS_VERIFIED_ON} · Full discovery search {INNOVATION_GRANTS_FULL_SEARCH_DATE}. Status calculated for {dateLabel(asOfDate)} (Pacific). Individual records retain their own dates.
          </p>
        </div>

        <div className="rails">
          <section className="rail">
            <div className="rail-heading"><h2>New this week</h2><Link href="/innovation-grants/directory?freshness=new-this-week&sort=recently-added">See all</Link></div>
            <div id="recentRail">
              {recent.length > 0 ? recent.map((opportunity) => <OpportunityLine key={opportunity.id} opportunity={opportunity} asOf={asOf} />) : <p className="fine">No new active opportunities were added in the last seven days. Browse all opportunities for the current inventory.</p>}
            </div>
          </section>
          <section className="rail">
            <div className="rail-heading"><h2>Closing soon</h2><Link href="/innovation-grants/directory?status=closing-soon&sort=deadline">See all</Link></div>
            <div id="closingRail">
              {closingSoon.length > 0 ? closingSoon.map((opportunity) => <OpportunityLine key={opportunity.id} opportunity={opportunity} asOf={asOf} urgent />) : <p className="fine">No currently listed opportunities are closing within fourteen calendar days.</p>}
            </div>
          </section>
        </div>

        <section className="section" aria-labelledby="areas-heading">
          <div className="sec-head">
            <h2 id="areas-heading">What are you trying to change?</h2>
            <p>Active and opening opportunities. Areas can overlap.</p>
          </div>
          <div className="tiles" id="categoryTiles">
            {(["teaching-learning", "ai-emerging-technology", "student-success", "workforce-pathways", "community-college-innovation", "digital-transformation-infrastructure", "research-evidence-building", "faculty-development"] as InnovationGrantArea[]).map((area) => {
              const filter = INNOVATION_GRANTS_AREA_FILTERS.find((candidate) => candidate.id === area);
              if (!filter) return null;
              const count = active.filter((opportunity) => opportunity.innovationAreas.includes(area)).length;
              return (
                <Link
                  key={area}
                  className="tile"
                  href={`/innovation-grants/directory?area=${area}`}
                  aria-label={`${filter.label}: ${count} opportunities`}
                >
                  <span className="n">{count} opportunities</span>
                  <h3>{filter.label}</h3>
                  <p>{folderDescriptions[area]}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="trust" id="how-we-verify">
          <div className="trust-in">
            <details>
              <summary>How we verify</summary>
              <p>Every public record starts with an official source and shows a last-verified date. Individual records retain their actual verification dates. Always read the official source before applying.</p>
              <p>The funding total includes reported current program-level cash amounts, not money guaranteed to remain available. Per-award-only caps, in-kind credits, and mixed-purpose budgets are excluded. Awards are competitive and not guaranteed.</p>
              <p>Temporary access problems and unresolved source discrepancies are flagged in listing details, without advancing the last full-verification date. Some records remain withheld until their release checks are resolved. Planning-watchlist and closed opportunities are separated from active opportunities. Evidence-only research checks are retained outside the public directory.</p>
              <p id="trustDates">Latest inventory check {INNOVATION_GRANTS_VERIFIED_ON} · Full discovery search {INNOVATION_GRANTS_FULL_SEARCH_DATE} · Status calculated for {dateLabel(asOfDate)} (Pacific).</p>
            </details>
          </div>
        </section>
    </div>
    <div className={styles.signupPlacement}>
      <EmailSignup id="email-signup" variant="portal" placement="grant-portal" />
    </div>
    </>
  );
}
