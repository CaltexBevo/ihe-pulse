import Link from "next/link";
import GrantUpdatedDate from "@/components/GrantUpdatedDate";
import PortalDayRefresh from "@/app/innovation-grants/PortalDayRefresh";
import PortalFundingTally from "@/app/innovation-grants/PortalFundingTally";
import { getPublicInnovationGrants } from "@/lib/data/innovation-grants-public";
import { INNOVATION_GRANTS_AREA_FILTERS } from "@/lib/innovation-grants-shared";
import { getHomepageGrantSummary } from "@/lib/innovation-grants-homepage";
import styles from "./HomeGrantSpotlight.module.css";

export function HomeGrantTeaser() {
  const { funding } = getHomepageGrantSummary(getPublicInnovationGrants());
  return <div role="group" className={styles.earlyGrant} aria-label="Grant Portal availability">
    <strong>Grant Portal</strong>
    <Link href="/innovation-grants/directory?status=active"><b>{funding.openOpportunityCount}</b> open opportunities</Link>
    <Link href="/innovation-grants/directory?status=closing-soon&sort=deadline" className={styles.earlyDeadline}>{funding.closingSoonCount} closing soon</Link>
  </div>;
}

export default function HomeGrantSpotlight() {
  const records = getPublicInnovationGrants();
  const summary = getHomepageGrantSummary(records);
  const { funding } = summary;
  const latest = records.find(record => record.portalAddedDate === summary.latestDate);

  return (
    <section id="funding" className={styles.fundingPanel} aria-labelledby="grant-spotlight-title">
      <PortalDayRefresh asOfDate={summary.asOfDate} refreshAt={summary.refreshAt} />
      <div className={styles.fundingLead}>
        <div>
          <p className={styles.fundingEyebrow}>Grant Portal · <GrantUpdatedDate /></p>
          <h2 id="grant-spotlight-title">Find funding <em>for your work.</em></h2>
        </div>
        <div className={styles.fundingStats}>
          <div><strong>{summary.totalCount}</strong><span>grants &amp; support programs</span></div>
          <div><strong className={styles.amount}><PortalFundingTally amount={funding.publishedProgramPoolUsd} /></strong><span>reported current program funding</span></div>
        </div>
      </div>
      <div className={styles.finder}>
        <form action="/innovation-grants/directory" method="get">
          <label>Funding area
            <select name="area" defaultValue="all">
              {INNOVATION_GRANTS_AREA_FILTERS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label>Availability
            <select name="status" defaultValue="active">
              <option value="active">All open opportunities</option>
              <option value="closing-soon">Closing soon</option>
              <option value="opening-soon">Opening soon</option>
              <option value="all">All opportunities</option>
            </select>
          </label>
          <button type="submit">Find grants</button>
        </form>
        {latest && <div className={styles.fundingRecent}>
          <p className={styles.fundingEyebrow}>Added <time dateTime={latest.portalAddedDate}>{new Date(`${latest.portalAddedDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</time></p>
          <Link href={`/innovation-grants/directory?id=${latest.id}#grant-${latest.id}`}>{latest.title}</Link>
        </div>}
      </div>
    </section>
  );
}
