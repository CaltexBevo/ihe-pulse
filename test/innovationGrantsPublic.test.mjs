import assert from "node:assert/strict";


import test from "node:test";
import { readFileSync } from "node:fs";
import { register } from "node:module";

register("./innovationGrantsTestLoader.mjs", import.meta.url);

const {
  getPublicInnovationGrants: getReleasedPublicInnovationGrants,
  INNOVATION_GRANTS_LAUNCH_HELD_IDS,
} = await import("../lib/data/innovation-grants-public.ts");
const { getInnovationGrantLifecycle, getInnovationGrantFundingSnapshot, getInnovationGrantPacificAsOfDate, sortInnovationGrantOpportunities } = await import("../lib/innovation-grants-shared.ts");
const {
  DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
  filterInnovationGrantOpportunities,
  classifyInnovationGrantCostShare,
} = await import("../lib/innovation-grants-directory.ts");
const { innovationGrants: releasedInnovationGrants, INNOVATION_GRANTS_VERIFIED_ON, INNOVATION_GRANTS_FULL_SEARCH_DATE } = await import("../lib/data/innovation-grants.ts");
const { getInnovationGrantPerAwardCeilingUsd } = await import("../lib/grantAlertMatching.ts");

// Preserve the data as released on December 1 for earlier snapshot tests.
const december1RecordFields = {
  69: { deadline: "Concept paper due Dec. 1, 2026", lastVerified: "Nov 6, 2026" },
  71: { lastVerified: "Nov 6, 2026", applicationClosedOn: undefined, applicationAccess: "Submit a full proposal through Research.gov or Grants.gov under the current NSF 23-584 solicitation. The official Research.gov sign-in entry is available; authenticated submission was not tested." },
  72: { lastVerified: "Nov 6, 2026" },
  76: { applicationAccess: "Submit the official MHEC online application with the required commissioner endorsement and in-state collaboration. Nov. 19 partial recheck reached the applicant-information step; later required sections were not traversed. The prior full-verification date is retained." },
  80: { applicationAccess: "Public Grants.gov application package checked Oct. 10, 2026: Apply is available; authenticated submission not tested. Submit the Phase III application through official Grants.gov opportunity 362029. Include the signed research-collaboration agreement and required student leadership-development component. The public application route was checked; authenticated submission was not tested.", applicationUrl: "https://simpler.grants.gov/opportunity/093302d1-5ade-4c5b-a90a-ab6e43bcc72b", lastVerified: "Nov 6, 2026" },
  84: { applicationAccess: "Apply through Grants.gov opportunity 362034, package PKG00292479. SAM, Grants.gov, and eRA registrations may take six weeks. Public application package checked Oct. 10; authenticated submission not tested.", awardAmount: "$15,000-$75,000 over one or two years", deadlineTimeZone: "AKST (officially stated; not converted for daylight saving time)", publishedProgramPoolApproximate: undefined, publishedProgramPoolUsd: undefined },
  91: { lastVerified: "Nov 6, 2026" },
  93: { applicationAccess: "Official rolling request-for-proposals Google Form is accessible. Sign-in is required for submission and uploads; authenticated submission was not tested." },
  97: { lastVerified: "Dec 1, 2026" },
  98: { applicationAccess: "Public application form with institution, course, and administrator fields is accessible. A Splunk account and valid physical mailing address are required. No application was submitted." },
  100: { lastVerified: "Dec 1, 2026" },
  101: { lastVerified: "Nov 6, 2026" },
  103: { applicationAccess: "Nov. 18 partial recheck: the www Grants.gov route displays the correct opportunity after the prior non-www link failed certificate validation. Package continuation was not reverified today. Nov. 6 check: official NIFA notice and actual Grants.gov PACKAGE table verified: PKG00291858, January20–December31. Shared applicant login fully rendered. No Apply/workspace/authentication/submission. Track-specific LOI and match conditions remain required.", applicationUrl: "https://www.grants.gov/search-results-detail/361169", lastVerified: "Nov 6, 2026" },
  108: { lastVerified: "Nov 6, 2026" },
  114: { deadline: "Oct. 16, 2026 for full consideration; time and time zone not stated", finalDeadlineDate: undefined, lastVerified: "Nov 6, 2026" },
  124: { applicationAccess: "Official Microsoft Forms link reaches an account-selection gate; authenticated form contents were not inspected", lastVerified: "Oct 12, 2026", applicationClosedOn: undefined },
  126: { lastVerified: "Nov 6, 2026" },
  128: { lastVerified: "Nov 6, 2026" },
  132: { applicationAccess: "The public application displays the Graduate Pedagogy Development Grant - AY 26-27 option in its required Grant Cycle field and is available through Submit. No application was submitted.", lastVerified: "Nov 12, 2026" },
  138: { awardAmount: "Up to $1,000 per faculty member per academic year", lastVerified: "Nov 6, 2026", publishedProgramPoolUsd: undefined },
  144: { lastVerified: "Dec 1, 2026" },
  145: { lastVerified: "Dec 1, 2026" },
  146: { lastVerified: "Dec 1, 2026" },
  147: { applicationAccess: "Full proposals may be submitted through Research.gov or Grants.gov. Separately submitted collaborative proposals must use Research.gov. The proposal entry reached NSF Sign In on Nov. 11, but did not finish loading in the Nov. 12 check; confirm current access before preparing a submission. No authenticated proposal workspace was inspected.", lastVerified: "Nov 11, 2026" },
  148: { lastVerified: "Nov 14, 2026" },
  151: { lastVerified: "Dec 1, 2026", priorityDeadlineDate: "2026-12-07" },
  152: { lastVerified: "Dec 1, 2026", priorityDeadlineDate: "2026-12-07" },
  153: { lastVerified: "Dec 1, 2026" },
  154: { lastVerified: "Dec 1, 2026" },
  155: { lastVerified: "Dec 1, 2026" },
  156: { lastVerified: "Dec 1, 2026" },
  157: { lastVerified: "Dec 1, 2026" },
  158: { lastVerified: "Dec 1, 2026" },
  159: { lastVerified: "Dec 1, 2026" },
  160: { lastVerified: "Dec 1, 2026" },
  161: { lastVerified: "Dec 1, 2026" },
  162: { lastVerified: "Dec 1, 2026" },
};
const beforeDecember2 = (record) => ({ ...record, ...december1RecordFields[record.id] });
const currentInnovationGrants = releasedInnovationGrants.filter((record) => record.id < 163).map(beforeDecember2);
const getDecember1PublicInnovationGrants = () =>
  getReleasedPublicInnovationGrants().filter((record) => record.id < 163).map(beforeDecember2);

// Historical assertions retain the deadline and pool known before later source corrections.
// Current records are tested separately below; first-public dates are never projected.
const NOV7_ADVANCED_IDS = [76,83,100,130,132,134,135];
function beforeNov7(record) {
  return {
    ...record,
    ...(record.id === 143 ? { applicationAccess: "The official Microsoft Forms link opens a George Mason branded institutional sign-in gateway. Public proposal instructions and the budget workbook were inspected; authenticated form contents were not accessed." } : {}),
    ...(record.id === 133 ? { applicationUrl: undefined, lastVerified: "Nov 6, 2026", openDate: "2026-11-15", applicationStatus: "opening-soon", applicationAccess: "The official page announces the portal will open Nov. 15, 2026.", deadline: "Applications open Nov. 15 and are due Dec. 15, 2026 at 5 p.m. Eastern Time" } : {}),
    ...([...NOV7_ADVANCED_IDS,97,119,125].includes(record.id) ? { lastVerified: "Nov 6, 2026" } : {}),
    ...(record.id === 141 ? { applicationAccess: "The public listing leads to a login gateway; authenticated application contents were not inspected." } : {}),
    ...(record.id === 127 ? { finalDeadlineDate: "2026-11-13" } : {}),
    ...(record.id === 136 ? { finalDeadlineDate: "2026-11-15" } : {}),
    ...(record.id === 125 ? { finalDeadlineDate: "2026-11-02" } : {}),
    ...(record.id === 106 ? { publishedProgramPoolUsd: 55849990 } : {}),
    ...(record.id === 79 ? { applicationAccess: "Public Grants.gov application package checked Oct. 10, 2026: Apply is available; authenticated submission not tested. Submit through the official Grants.gov opportunity after confirming NIFA NLGCA certification" } : {}),
  };
}
const innovationGrants = currentInnovationGrants.filter((record) => record.id < 144).map(beforeNov7);
const getPublicInnovationGrants = () => getDecember1PublicInnovationGrants().filter((record) => record.id < 144).map(beforeNov7);

test("November 18 repairs the USDA route without overstating application freshness", () => {
  const records = getDecember1PublicInnovationGrants();
  const usda = records.find(r => r.id === 103);
  assert.equal(usda.applicationUrl, "https://www.grants.gov/search-results-detail/361169");
  assert.equal(usda.lastVerified, "Nov 6, 2026");
  assert.match(usda.applicationAccess, /Package continuation was not reverified today/);
  assert.equal(usda.finalDeadlineDate, "2026-12-31");
  const mason = records.find(r => r.id === 143);
  assert.match(mason.applicationAccess, /form is closed/);
  assert.equal(mason.lastVerified, "Nov 6, 2026");
  assert.equal(getInnovationGrantLifecycle(mason, new Date("2026-11-18T18:00:00Z")), "closed");
  assert.match(records.find(r => r.id === 133).applicationAccess, /RFP pages 11–13/);
  assert.equal(records.find(r => r.id === 153).portalAddedDate, "2026-11-17");
});

test("November 17 recovery archives mandatory entry deadlines and adds the scoped ASU call", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 154);
  const now = getInnovationGrantPacificAsOfDate(new Date("2026-11-17T14:00:00Z"));
  for (const id of [83,127]) assert.equal(getInnovationGrantLifecycle(records.find(r => r.id === id), now), "closed");
  const asu = records.find(r => r.id === 153);
  assert.equal(asu.portalAddedDate, "2026-11-17");
  assert.equal(asu.locationEligibility.scope, "institution-only");
  assert.equal(asu.finalDeadlineDate, "2027-02-28");
  assert.equal(asu.finalDeadlineAt, undefined);
  assert.match(asu.deadlineTimeZone, /Not stated/);
  assert.match(asu.eligibility, /Full-time.*faculty or staff/);
  assert.equal(asu.publishedProgramPoolUsd, undefined);
  assert.equal(getInnovationGrantLifecycle(asu, now), "open-now");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(records.length, 98);
  assert.equal(snapshot.openOpportunityCount, 37);
  assert.equal(snapshot.publishedProgramPoolUsd, 84449990);
});

test("November 11 archives elapsed calls while retaining qualified application dates", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 150);
  const now = new Date("2026-11-11T18:00:00Z");
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.deepEqual(currentInnovationGrants.filter((r) => r.lastVerified === "Dec 1, 2026").map((r) => r.id).sort((a,b)=>a-b), [97,100,144,145,146,151,152,153,154,155,156,157,158,159,160,161,162]);
  const uno = records.find((r) => r.id === 125);
  assert.equal(uno.finalDeadlineDate, "2026-11-09");
  assert.equal(uno.finalDeadlineAt, undefined);
  assert.equal(uno.lastVerified, "Nov 12, 2026");
  assert.match(uno.applicationAccess, /Nov\. 9 deadline has passed; no further extension.*Nov\. 10/);
  assert.match(uno.applicationAccess, /Nov\. 11.*institutional or guest sign-in.*authenticated contents were not inspected/);
  assert.match(uno.sourceNotes, /[Aa]ward notifications.*Nov\. 30/);
  assert.equal(getInnovationGrantLifecycle(uno, new Date("2026-11-09T18:00:00Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(uno, now), "closed");
  assert.equal(getInnovationGrantLifecycle(uno, new Date("2026-11-10T18:00:00Z")), "closed");
  const jfew = records.find((r) => r.id === 134);
  assert.equal(jfew.finalDeadlineDate, "2026-11-06");
  assert.equal(jfew.portalAddedDate, "2026-10-23");
  assert.equal(jfew.publishedProgramPoolUsd, 220000);
  assert.equal(getInnovationGrantLifecycle(jfew, now), "closed");
  for (const id of [127,141,142,143]) {
    const record = records.find((r) => r.id === id);
    assert.equal(record.lastVerified, "Nov 6, 2026");
    assert.match(record.sourceNotes, /Nov\. 7 partial recheck.*prior full-verification date is retained/);
  }
  assert.equal(records.length, 94);
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 39);
  assert.equal(snapshot.publishedProgramPoolUsd, 84799990);
});

test("November 11 additions preserve target dates, matching and international eligibility without inferred USD pools", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 150);
  const additions = records.filter((record) => [147,148,149].includes(record.id));
  assert.equal(additions.length, 3);
  for (const record of additions) {
    assert.equal(record.portalAddedDate, "2026-11-11");
    assert.equal(record.lastVerified, record.id === 147 ? "Nov 11, 2026" : record.id === 148 ? "Nov 14, 2026" : "Nov 13, 2026");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  const [nsf, ies, turin] = additions;
  assert.equal(nsf.applicationStatus, "open-now");
  assert.equal(nsf.finalDeadlineDate, undefined);
  assert.equal(nsf.finalDeadlineAt, undefined);
  assert.match(nsf.deadline, /year-round.*April 3, 2027/);
  assert.notEqual(getInnovationGrantLifecycle(nsf, new Date("2027-04-04T18:00:00Z")), "closed");
  assert.match(nsf.eligibility, /community colleges/);
  assert.match(nsf.costShareRequirement, /prohibited/);
  assert.match(nsf.qualifiers.join(" "), /not.*scholarship/);
  assert.equal(ies.locationEligibility.scope, "nationwide");
  assert.match(ies.whatItFunds, /preservice teacher education/);
  assert.match(ies.costShareRequirement, /5%.*Year 1/);
  assert.equal(classifyInnovationGrantCostShare(ies), "required");
  assert.deepEqual(filterInnovationGrantOpportunities([ies], {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
    costShare: "required",
  }, new Date("2026-11-11T18:00:00Z")).map((record) => record.id), [148]);
  assert.equal(ies.finalDeadlineAt, "2026-12-12T04:59:59Z");
  assert.notEqual(getInnovationGrantLifecycle(ies, getInnovationGrantPacificAsOfDate(new Date("2026-12-12T04:59:58Z"))), "closed");
  assert.equal(getInnovationGrantLifecycle(ies, getInnovationGrantPacificAsOfDate(new Date("2026-12-12T04:59:59Z"))), "closed");
  assert.match(ies.qualifiers.join(" "), /optional.*not a prerequisite/);
  assert.equal(turin.locationEligibility.scope, "institution-only");
  assert.match(turin.eligibility, /Turin student.*Turin technical\/administrative or nonpermanent/);
  assert.match(turin.eligibility, /lead must be Turin-affiliated/);
  assert.match(turin.eligibility, /graduates.*two years/);
  assert.match(turin.awardAmount, /€12,000.*€48,000/);
  assert.equal(turin.finalDeadlineDate, "2026-11-13");
  assert.equal(turin.finalDeadlineAt, undefined);
  assert.match(turin.deadlineTimeZone, /Not stated/);
  assert.ok(!records.some((record) => record.id === 150));
  const now = new Date("2026-11-11T18:00:00Z");
  const before = getInnovationGrantFundingSnapshot(records.filter((record) => record.id < 147), now);
  const after = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(after.openOpportunityCount - before.openOpportunityCount, 3);
  assert.equal(after.publishedProgramPoolUsd, before.publishedProgramPoolUsd);
  for (const id of [79,142]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), now), "closed");
  const tulane = records.find((record) => record.id === 132);
  assert.equal(tulane.lastVerified, "Nov 12, 2026");
  assert.match(tulane.applicationAccess, /AY 26-27.*Submit/);
  assert.doesNotMatch(tulane.applicationAccess, /No grants/);
});

test("November 10 RNI pool excludes administration without clearing the deadline qualification", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 150);
  const rni = records.find((record) => record.id === 106);
  assert.equal(rni.publishedProgramPoolUsd, 55849990 - 3000000);
  assert.match(rni.awardAmount, /\$55,849,990.*\$3 million.*calculated \$52,849,990/);
  assert.match(rni.sourceNotes, /slide 12.*set-aside within.*not a separately published net figure/);
  assert.equal(rni.lastVerified, "Nov 6, 2026");
  assert.equal(rni.portalAddedDate, "2026-09-22");
  assert.match(rni.deadlineTimeZone, /PDT.*confirm/i);
  const now = new Date("2026-11-10T18:00:00Z");
  const current = getInnovationGrantFundingSnapshot(records, now);
  const gross = getInnovationGrantFundingSnapshot(records.map((record) => record.id === 106
    ? { ...record, publishedProgramPoolUsd: 55849990 } : record), now);
  assert.equal(gross.publishedProgramPoolUsd - current.publishedProgramPoolUsd, 3000000);
  assert.equal(gross.openOpportunityCount, current.openOpportunityCount);
  const si = records.find((record) => record.id === 142);
  assert.equal(getInnovationGrantLifecycle(si, now), "closing-soon");
  assert.equal(si.finalDeadlineAt, undefined);
});

test("November 9 WMU additions preserve applicant boundaries and exclude award caps from the pool", () => {
  const records = getDecember1PublicInnovationGrants().filter((record) => record.id < 147);
  const additions = records.filter((record) => [144,145,146].includes(record.id));
  assert.equal(additions.length, 3);
  assert.equal(new Set(additions.map((record) => record.applicationUrl)).size, 3);
  for (const record of additions) {
    assert.equal(record.portalAddedDate, "2026-11-09");
    assert.equal(record.lastVerified, "Dec 1, 2026");
    assert.equal(record.finalDeadlineDate, "2027-02-08");
    assert.equal(record.finalDeadlineAt, undefined);
    assert.match(record.deadlineTimeZone, /Not stated/);
    assert.equal(record.publishedProgramPoolUsd, undefined);
    assert.equal(record.locationEligibility.scope, "institution-only");
    assert.match(record.costShareRequirement, /No mandatory matching contribution stated/);
    assert.match(record.eligibility, /supervisor support/);
    assert.equal(getInnovationGrantLifecycle(record, new Date("2027-02-09T18:00:00Z")), "closed");
  }
  const [project, pio, travel] = additions;
  assert.match(project.eligibility, /Full-time WMU bargaining-unit faculty.*tenured, tenure-track and term/);
  assert.match(project.awardAmount, /\$5,000 per project/);
  assert.match(pio.eligibility, /professional instructor \(PIO\) bargaining-unit members/);
  assert.match(pio.awardAmount, /\$1,000 per award/);
  assert.match(pio.sourceNotes, /\$6,000 each year.*not an isolated current-call pool/);
  assert.match(travel.eligibility, /Full-time WMU bargaining-unit faculty.*professional learning must inform teaching/);
  assert.match(travel.awardAmount, /\$2,000 or the approved activity cost, whichever is lower/);
  assert.match(travel.qualifiers.join(" "), /Presenting scholarly work alone is insufficient/);
  const now = new Date("2026-11-09T18:00:00Z");
  const before = getInnovationGrantFundingSnapshot(records.filter((record) => record.id < 144), now);
  const after = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(after.openOpportunityCount - before.openOpportunityCount, 3);
  assert.equal(after.publishedProgramPoolUsd, before.publishedProgramPoolUsd);
});

const OCT16_VERIFIED_IDS = [44,69,76,77,78,83,93,94,97,98,100,101,107,110,112,113,114,118,120,122,125,126,127,129];

test("November 6 adds restricted calls without inferred pools and archives the elapsed microgrant", () => {
  const records = getPublicInnovationGrants();
  const now = new Date("2026-11-06T14:00:00Z");
  assert.equal(records.length, 88);
  const micro = records.find((r) => r.id === 140);
  assert.equal(getInnovationGrantLifecycle(micro, now), "closed");
  assert.equal(micro.lastVerified, "Nov 4, 2026");
  assert.equal(getInnovationGrantLifecycle(records.find((r) => r.id === 134), now), "closing-soon");
  for (const id of [142,143]) {
    const record = records.find((r) => r.id === id);
    assert.equal(record.portalAddedDate, "2026-11-06");
    assert.equal(record.publishedProgramPoolUsd, undefined);
    assert.equal(record.finalDeadlineAt, undefined);
    assert.match(record.applicationAccess, /sign-in gateway/);
  }
  assert.match(records.find((r) => r.id === 142).eligibility, /current active/);
  assert.equal(records.find((r) => r.id === 143).locationEligibility.scope, "institution-only");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 36);
  assert.equal(snapshot.publishedProgramPoolUsd, 93719990);
});

test("November 5 archives elapsed federal calls without closing an ambiguous deadline-day microgrant", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 141);
  const now = new Date("2026-11-05T14:00:00Z");
  for (const id of [44, 87]) {
    const record = records.find((item) => item.id === id);
    assert.equal(getInnovationGrantLifecycle(record, now), "closed");
    assert.equal(record.finalDeadlineDate, "2026-11-04");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  const micro = records.find((item) => item.id === 140);
  assert.equal(getInnovationGrantLifecycle(micro, now), "closing-soon");
  assert.equal(micro.lastVerified, "Nov 4, 2026");
  assert.match(micro.qualifiers.join(" "), /index no longer lists.*Confirm current availability/);
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 35);
  assert.equal(snapshot.publishedProgramPoolUsd, 93769990);
});

test("November 3 archives three elapsed calls and separates the Texas teaching milestone from its application deadline", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 141);
  const now = new Date("2026-11-03T14:00:00Z");
  for (const id of [118, 125, 137]) {
    const record = records.find((item) => item.id === id);
    assert.equal(getInnovationGrantLifecycle(record, now), "closed");
    assert.equal(record.finalDeadlineDate, "2026-11-02");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  const texas = records.find((item) => item.id === 130);
  assert.equal(texas.finalDeadlineAt, "2026-11-20T23:00:00Z");
  assert.match(texas.qualifiers.join(" "), /at least twice.*Dec\. 16, 2027/);
  assert.equal(records.length, 86);
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 37);
  assert.equal(snapshot.closingSoonCount, 10);
  assert.equal(snapshot.publishedProgramPoolUsd, 93769990);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("November 2 adds distinct Penn State calls with explicit pools and institution restrictions", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 141);
  const now = new Date("2026-11-02T14:00:00Z");
  assert.equal(records.length, 86);
  const small = records.find((r) => r.id === 140);
  const large = records.find((r) => r.id === 141);
  for (const call of [small, large]) {
    assert.equal(call.locationEligibility.scope, "institution-only");
    assert.equal(call.portalAddedDate, "2026-11-02");
    assert.equal(call.lastVerified, call.id === 140 ? "Nov 4, 2026" : "Nov 6, 2026");
    assert.equal(call.finalDeadlineAt, undefined);
    assert.match(call.applicationAccess, /login gateway/);
  }
  assert.equal(small.finalDeadlineDate, "2026-11-05");
  assert.equal(large.finalDeadlineDate, "2026-11-13");
  assert.equal(small.publishedProgramPoolUsd, 50000);
  assert.equal(large.publishedProgramPoolUsd, 350000);
  assert.match(large.eligibility, /at least three/);
  assert.match(large.eligibility, /promoted/);
  assert.ok(!records.some((r) => r.id === 139));
  for (const id of [118,125,137]) assert.equal(getInnovationGrantLifecycle(records.find((r) => r.id === id), now), "closing-soon");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 40);
  assert.equal(snapshot.closingSoonCount, 13);
  assert.equal(snapshot.publishedProgramPoolUsd, 93769990);
  assert.equal(snapshot.publishedProgramPoolCount, 7);
});

test("November 1 archives EDGE after its final date without inferring a program pool", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 138);
  const now = new Date("2026-11-01T14:00:00Z");
  const edge = records.find((r) => r.id === 117);
  assert.ok(edge);
  assert.equal(getInnovationGrantLifecycle(edge, now), "closed");
  assert.equal(records.length, 84);
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(snapshot.openOpportunityCount, 38);
  assert.equal(snapshot.closingSoonCount, 10);
  assert.equal(snapshot.publishedProgramPoolUsd, 93369990);
  assert.equal(snapshot.publishedProgramPoolCount, 5);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("October 31 retains elapsed calls and distinguishes mandatory intent from final proposals", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 138);
  const now = new Date("2026-10-31T13:00:00Z");
  for (const id of [111, 116, 122, 129, 131]) {
    const record = records.find((r) => r.id === id);
    assert.ok(record, `Archived record ${id} remains public`);
    assert.equal(getInnovationGrantLifecycle(record, now), "closed");
  }
  assert.match(records.find((r) => r.id === 122).deadline, /Nov(?:ember)?\.? 6/);
  assert.equal(getInnovationGrantLifecycle(records.find((r) => r.id === 117), now), "closing-soon");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(records.length, 84);
  assert.equal(snapshot.openOpportunityCount, 39);
  assert.equal(snapshot.closingSoonCount, 10);
  assert.equal(snapshot.publishedProgramPoolUsd, 93369990);
  assert.equal(snapshot.publishedProgramPoolCount, 5);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});
const OCT17_VERIFIED_IDS = [44,69,71,72,76,77,83,87,91,93,94,97,98,100,101,103,106,107,108,110,111,112,113,114,115,116,117,118,120,122,125,126,127,128,129];
const OCT18_VERIFIED_IDS = [44,69,71,72,76,77,80,83,87,91,93,94,97,98,100,101,103,106,107,108,111,112,113,114,116,117,118,120,122,125,126,127,128,129];

test("October 23 discovery adds JFEW, archives Song-Brown and preserves qualified dates", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 135);
  const asOf = new Date("2026-10-23T13:00:00Z");
  assert.equal(records.length, 80);
  assert.deepEqual(innovationGrants.filter((record) => record.id < 135 && record.lastVerified === "Nov 6, 2026").map((record) => record.id), [44,69,71,72,76,77,80,83,87,91,93,94,97,98,100,101,103,106,108,111,113,114,116,117,118,119,125,126,127,128,129,130,132,133,134]);
  for (const id of [131]) {
    assert.equal(records.find((record) => record.id === id).lastVerified, "Oct 22, 2026");
    assert.match(records.find((record) => record.id === id).sourceNotes, /errata is accessible again.*full-verification date is retained/);
  }
  const rn = records.find((record) => record.id === 90);
  assert.equal(getInnovationGrantLifecycle(rn, asOf), "closed");
  assert.match(rn.sourceNotes, /cycle CLOSED.*September 2027/);
  for (const id of [113,121]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), asOf), "closing-soon");
  const jfew = records.find((record) => record.id === 134);
  assert.equal(jfew.portalAddedDate, "2026-10-23");
  assert.equal(jfew.finalDeadlineDate, "2026-11-06");
  assert.equal(jfew.finalDeadlineAt, undefined);
  assert.equal(jfew.locationEligibility.scope, "nationwide");
  assert.equal(jfew.publishedProgramPoolUsd, 220000);
  assert.equal(jfew.publishedProgramPoolApproximate, true);
  assert.match(jfew.eligibility, /501\(c\)\(3\).*outside New York/);
  assert.match(jfew.whatItFunds, /gender dimension/);
  assert.match(jfew.applicationAccess, /Only invited.*January 2027/);
  assert.match(jfew.sourceNotes, /April 2027.*June 2027/);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 94052490, publishedProgramPoolCount: 7, approximatePoolCount: 4,
    openOpportunityCount: 42, openNowCount: 29, closingSoonCount: 13, openingSoonCount: 1,
    currentCallsWithoutPublishedPool: 35,
  });
});

test("October 22 daily check retains discovery and unresolved dates without closing Song-Brown early", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 134);
  const asOf = new Date("2026-10-22T13:00:00Z");
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.deepEqual(innovationGrants.filter((record) => record.id < 134 && ["Oct 22, 2026", "Nov 6, 2026"].includes(record.lastVerified)).map((record) => record.id), [44,69,71,72,76,77,80,83,87,91,93,94,97,98,100,101,103,106,108,111,113,114,116,117,118,119,125,126,127,128,129,130,131,132,133]);
  for (const [id, date] of [[59,"Sep 20, 2026"],[79,"Sep 9, 2026"],[84,"Oct 10, 2026"],[90,"Sep 20, 2026"],[95,"Oct 8, 2026"],[96,"Sep 17, 2026"],[121,"Oct 10, 2026"],[122,"Oct 21, 2026"],[124,"Oct 12, 2026"]]) {
    assert.equal(records.find((record) => record.id === id).lastVerified, date);
  }
  assert.match(records.find((record) => record.id === 122).applicationAccess, /did not finish loading.*Oct\. 22.*confirm access/);
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 90), asOf), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 133), asOf), "opening-soon");
  assert.equal(records.length, 79);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 96557490, publishedProgramPoolCount: 7, approximatePoolCount: 3,
    openOpportunityCount: 42, openNowCount: 29, closingSoonCount: 13, openingSoonCount: 1,
    currentCallsWithoutPublishedPool: 35,
  });
  assert.equal(records.filter((record) => record.portalAddedDate === "2026-10-22").length, 0);
});

test("October 21 discovery adds two verified calls, preserves qualifications and archives elapsed deadlines", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 134);
  const asOf = new Date("2026-10-21T16:00:00Z");
  assert.equal(records.length, 79);
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.deepEqual(innovationGrants.filter((record) => record.id < 134 && ["Oct 21, 2026", "Oct 22, 2026", "Nov 6, 2026"].includes(record.lastVerified)).map((record) => record.id), [...OCT18_VERIFIED_IDS,119,130,131,132,133].sort((a,b) => a-b));
  for (const id of [107,120]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), asOf), "closed");
  assert.match(records.find((record) => record.id === 120).applicationAccess, /deadline has passed.*no verified extension/);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 33);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "recurring-watchlist").length, 3);
  const tulane = records.find((record) => record.id === 132);
  assert.equal(tulane.locationEligibility.scope, "institution-only");
  assert.match(tulane.eligibility, /Full-time Tulane graduate students.*teach after graduation/);
  assert.match(tulane.awardAmount, /1,500.*CELT-paid.*not reimbursement/);
  assert.equal(tulane.finalDeadlineDate, undefined);
  assert.equal(getInnovationGrantLifecycle(tulane, asOf), "open-now");
  const eci = records.find((record) => record.id === 133);
  assert.equal(eci.locationEligibility.scope, "nationwide");
  assert.equal(eci.applicationUrl, undefined);
  assert.equal(eci.openDate, "2026-11-15");
  assert.equal(eci.finalDeadlineAt, "2026-12-15T22:00:00Z");
  assert.equal(getInnovationGrantLifecycle(eci, asOf), "opening-soon");
  assert.equal(getInnovationGrantLifecycle(eci, new Date("2026-11-15T18:00:00Z")), "open-now");
  for (const record of [tulane,eci]) {
    assert.equal(record.portalAddedDate, "2026-10-21");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 96557490, publishedProgramPoolCount: 7, approximatePoolCount: 3,
    openOpportunityCount: 42, openNowCount: 29, closingSoonCount: 13, openingSoonCount: 1,
    currentCallsWithoutPublishedPool: 35,
  });
});

test("October 20 daily verification archives Iowa and preserves same-day deadlines and discovery", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 132);
  const asOf = new Date("2026-10-20T13:00:00Z");
  assert.equal(records.length, 77);
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  const iowa = records.find((record) => record.id === 112);
  assert.equal(getInnovationGrantLifecycle(iowa, asOf), "closed");
  assert.match(iowa.applicationAccess, /opportunity is closed/);
  for (const id of [107, 120]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), asOf), "closing-soon");
  assert.deepEqual(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 31);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 96557490, publishedProgramPoolCount: 7, approximatePoolCount: 3,
    openOpportunityCount: 43, openNowCount: 30, closingSoonCount: 13, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 36,
  });
  for (const [id, date] of [[59,"Sep 20, 2026"],[79,"Sep 9, 2026"],[84,"Oct 10, 2026"],[90,"Sep 20, 2026"],[95,"Oct 8, 2026"],[96,"Sep 17, 2026"],[121,"Oct 10, 2026"],[124,"Oct 12, 2026"]]) {
    assert.equal(records.find((record) => record.id === id).lastVerified, date);
  }
});

function verifiedBeforeOct19(record) {
  if (record.id === 119) { assert.equal(record.lastVerified, "Nov 6, 2026"); return "Oct 10, 2026"; }
  if (!OCT18_VERIFIED_IDS.includes(record.id)) return record.lastVerified;
  assert.equal(record.lastVerified, [107,112,120,122].includes(record.id) ? "Oct 21, 2026" : "Nov 6, 2026");
  return "Oct 18, 2026";
}

function verifiedBeforeOct18(record) {
  if (!OCT18_VERIFIED_IDS.includes(record.id)) return verifiedBeforeOct19(record);
  assert.equal(verifiedBeforeOct19(record), "Oct 18, 2026");
  return record.id === 80 ? "Oct 10, 2026" : "Oct 17, 2026";
}

test("October 19 discovery adds two scoped calls and recovers the Bridge RFP", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 132);
  const asOf = new Date("2026-10-19T12:00:00Z");
  assert.equal(records.length, 77);
  assert.deepEqual(innovationGrants.filter((record) => record.id < 132 && ["Oct 20, 2026", "Oct 21, 2026", "Oct 22, 2026", "Nov 6, 2026"].includes(record.lastVerified)).map((record) => record.id), [...OCT18_VERIFIED_IDS,119,130,131].sort((a,b) => a-b));
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  const texas = records.find((record) => record.id === 130);
  const ccap = records.find((record) => record.id === 131);
  const bridge = records.find((record) => record.id === 119);
  assert.deepEqual(texas.locationEligibility.jurisdictions, ["TX"]);
  assert.equal(texas.publishedProgramPoolUsd, 1000000);
  assert.match(texas.awardAmount, /Estimated.*15,000.*285,000/);
  assert.match(texas.eligibility, /Workforce.*another Texas public institution/);
  assert.deepEqual(ccap.locationEligibility.jurisdictions, ["CA"]);
  assert.match(ccap.eligibility, /colleges participate as partners, not lead applicants/);
  assert.match(ccap.awardAmount, /100,000 per.*site.*50,000.*once per LEA/);
  assert.equal(ccap.publishedProgramPoolUsd, undefined);
  assert.match(bridge.deadlineTimeZone, /Not stated/);
  assert.match(bridge.sourceNotes, /Final-10-1-1.docx/);
  assert.equal(bridge.publishedProgramPoolUsd, undefined);
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 112), asOf), "closing-soon");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 100057490, publishedProgramPoolCount: 8, approximatePoolCount: 3,
    openOpportunityCount: 44, openNowCount: 30, closingSoonCount: 14, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 36,
  });
});

test("October 18 daily verification preserves qualified dates and historical lifecycle totals", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 130).map((record) => record.id === 125 ? { ...record, finalDeadlineDate: "2026-10-30" } : record);
  assert.equal(records.length, 75);
  assert.deepEqual(innovationGrants.filter((record) => verifiedBeforeOct19(record) === "Oct 18, 2026").map((record) => record.id), OCT18_VERIFIED_IDS);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.equal(verifiedBeforeOct19(records.find((record) => record.id === 122)), "Oct 18, 2026");
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 59), new Date("2026-10-18T19:00:00Z")), "closed");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, new Date("2026-10-18T19:00:00Z")), {
    publishedProgramPoolUsd: 99057490, publishedProgramPoolCount: 7, approximatePoolCount: 2,
    openOpportunityCount: 42, openNowCount: 30, closingSoonCount: 12, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 35,
  });
});

// Historical release assertions use the recorded date before this daily check.
// The current release test below independently locks the exact advanced ID set.
function verifiedBeforeOct17(record) {
  if (!OCT17_VERIFIED_IDS.includes(record.id)) return verifiedBeforeOct18(record);
  assert.equal(verifiedBeforeOct18(record), "Oct 17, 2026");
  return record.id === 128 ? "Oct 15, 2026" : OCT16_VERIFIED_IDS.includes(record.id) ? "Oct 16, 2026" : "Oct 10, 2026";
}

test("October 17 daily check preserves discovery and qualified dates while archiving expired calls", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 130).map((record) => record.id === 125 ? { ...record, finalDeadlineDate: "2026-10-30" } : record);
  const asOf = new Date("2026-10-17T12:00:00Z");
  assert.equal(records.length, 75);
  assert.deepEqual(innovationGrants.filter((record) => verifiedBeforeOct18(record) === "Oct 17, 2026").map((record) => record.id), OCT17_VERIFIED_IDS);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  for (const id of [59, 67, 110, 115]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), asOf), "closed");
  const hppp = records.find((record) => record.id === 59);
  assert.equal(hppp.lastVerified, "Sep 20, 2026");
  assert.equal(hppp.finalDeadlineDate, "2026-10-16");
  assert.match(hppp.sourceNotes, /cycle is CLOSED.*Oct\. 19 at 8 a\.m\..*not a confirmed extension/);
  assert.equal(hppp.publishedProgramPoolUsd, undefined);
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 114), asOf), "open-now", "full-consideration date is not a final cutoff");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 99057490, publishedProgramPoolCount: 7, approximatePoolCount: 2,
    openOpportunityCount: 42, openNowCount: 30, closingSoonCount: 12, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 35,
  });
});

const AS_OF = new Date("2026-09-15T00:00:00.000Z");

test("October 16 adds only verified Glendale cash, extends CU, and archives HEC without deletion", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 130);
  const asOf = new Date("2026-10-16T12:00:00Z");
  assert.equal(records.length, 75);
  const glendale = records.find((record) => record.id === 129);
  assert.equal(glendale.portalAddedDate, "2026-10-16");
  assert.equal(glendale.locationEligibility.scope, "institution-only");
  assert.equal(glendale.publishedProgramPoolUsd, 7500);
  assert.equal(glendale.finalDeadlineDate, "2026-10-30");
  assert.match(glendale.deadlineTimeZone, /Not stated/);
  assert.equal(records.find((record) => record.id === 113).finalDeadlineDate, "2026-10-23");
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 78), asOf), "closed");
  assert.deepEqual(innovationGrants.filter((record) => verifiedBeforeOct17(record) === "Oct 16, 2026").map((record) => record.id), OCT16_VERIFIED_IDS);
  assert.equal(records.find((record) => record.id === 121).lastVerified, "Oct 10, 2026");
  assert.equal(records.find((record) => record.id === 124).lastVerified, "Oct 12, 2026");
  const snapshot = getInnovationGrantFundingSnapshot(records, asOf);
  assert.equal(snapshot.publishedProgramPoolUsd, 110107490);
  assert.equal(snapshot.publishedProgramPoolCount, 9);
  assert.equal(snapshot.approximatePoolCount, 3);
  assert.equal(snapshot.openOpportunityCount, 46);
});

test("October 15 preserves the expired TCUP cycle and adds only the verified new annual window", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 129);
  const asOf = new Date("2026-10-15T12:00:00Z");
  const prior = records.find((record) => record.id === 61);
  const current = records.find((record) => record.id === 128);
  assert.equal(records.length, 74);
  assert.equal(prior.finalDeadlineDate, "2026-10-14");
  assert.equal(prior.lastVerified, "Oct 10, 2026");
  assert.equal(getInnovationGrantLifecycle(prior, asOf), "closed");
  assert.equal(getInnovationGrantLifecycle(current, asOf), "open-now");
  assert.equal(current.portalAddedDate, "2026-10-15");
  assert.equal(verifiedBeforeOct17(current), "Oct 15, 2026");
  assert.equal(current.announcedDateIso, "2021-06-29");
  assert.equal(current.finalDeadlineDate, "2027-10-14");
  assert.equal(current.publishedProgramPoolUsd, undefined);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 115799990, publishedProgramPoolCount: 9, approximatePoolCount: 4,
    openOpportunityCount: 46, openNowCount: 34, closingSoonCount: 12, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 37,
  });
});

test("October 14 cohort preserves deadline-day TCUP and archived RIT and Tri-C without fabricating record dates", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 128);
  const asOf = new Date("2026-10-14T12:00:00Z");
  assert.equal(records.length, 73);
  for (const id of [105, 123]) {
    assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), asOf), "closed");
  }
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 24);
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 61), asOf), "closing-soon");
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.ok(records.filter((record) => record.id < 125).every((record) => verifiedBeforeOct17(record) !== "Oct 14, 2026"));
  const additions = records.filter((record) => record.id >= 125);
  assert.deepEqual(additions.map((record) => record.id), [125, 126, 127]);
  assert.ok(additions.every((record) => verifiedBeforeOct17(record) === "Oct 16, 2026" && record.portalAddedDate === "2026-10-14"));
  assert.ok(additions.every((record) => record.publishedProgramPoolUsd === undefined));
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope), ["institution-only", "nationwide", "institution-only"]);
  assert.deepEqual(additions.map((record) => record.finalDeadlineDate), ["2026-11-02", "2027-07-27", "2026-11-13"]);
  assert.equal(additions.find((record) => record.id === 126).announcedDateIso, "2026-04-15");
  assert.equal(sortInnovationGrantOpportunities(additions, "newest", asOf)[0].id, 126, "known announcement sorts ahead of unstated dates");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 115799990, publishedProgramPoolCount: 9, approximatePoolCount: 4,
    openOpportunityCount: 46, openNowCount: 33, closingSoonCount: 13, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 37,
  });
});

test("October 12 discovery adds restricted campus calls without refreshing partially checked records or inflating cash", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 125);
  const additions = records.filter((record) => record.portalAddedDate === "2026-10-12");
  assert.deepEqual(additions.map((record) => record.id), [123, 124]);
  assert.ok(additions.every((record) => verifiedBeforeOct17(record) === "Oct 12, 2026" && record.locationEligibility.scope === "institution-only"));
  assert.ok(additions.every((record) => record.publishedProgramPoolUsd === undefined));
  assert.equal(records.length, 70);
  assert.equal(innovationGrants.filter((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))).length, 37);
  assert.equal(additions[0].finalDeadlineDate, "2026-10-12");
  assert.match(additions[0].deadline, /11:59.*Eastern/);
  assert.equal(getInnovationGrantLifecycle(additions[0], new Date("2026-10-13T12:00:00Z")), "closed");
  assert.equal(additions[1].finalDeadlineDate, undefined);
  assert.match(additions[1].deadline, /Rolling.*contingent on available funds/);
  assert.match(additions[1].applicationAccess, /account-selection gate.*not inspected/);
  const snapshot = getInnovationGrantFundingSnapshot(records, new Date("2026-10-12T12:00:00Z"));
  assert.equal(snapshot.publishedProgramPoolUsd, 115799990);
  assert.equal(snapshot.publishedProgramPoolCount, 9);
  assert.equal(snapshot.openOpportunityCount, 45);
  assert.equal(snapshot.closingSoonCount, 15);
  assert.equal(snapshot.currentCallsWithoutPublishedPool, 36);
});

test("October 10 daily verification preserves discovery, partial dates and funding boundaries", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 123);
  const asOf = new Date("2026-10-10T12:00:00Z");
  const active = records.filter((record) => ["open-now", "closing-soon"].includes(getInnovationGrantLifecycle(record, asOf)));
  const partialDates = new Map([[59, "Sep 20, 2026"], [67, "Oct 2, 2026"], [79, "Sep 9, 2026"], [90, "Sep 20, 2026"], [95, "Oct 8, 2026"], [96, "Sep 17, 2026"]]);
  assert.equal(records.length, 68);
  assert.equal(active.length, 43);
  assert.equal(active.filter((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))).length, 37);
  for (const record of active) {
    assert.equal(verifiedBeforeOct17(record), partialDates.get(record.id) ?? (OCT16_VERIFIED_IDS.includes(record.id) ? "Oct 16, 2026" : "Oct 10, 2026"));
    assert.notEqual(record.portalAddedDate, "2026-10-10");
  }
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 115799990, publishedProgramPoolCount: 9, approximatePoolCount: 4,
    openOpportunityCount: 43, openNowCount: 29, closingSoonCount: 14, openingSoonCount: 0,
    currentCallsWithoutPublishedPool: 34,
  });
});

test("October 6 recovers five October 5 discoveries using actual first-public dates", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 121);
  const additions = records.filter((record) => record.portalAddedDate === "2026-10-06");
  assert.deepEqual(additions.map((record) => record.id), [116, 117, 118, 119, 120]);
  assert.ok(additions.every((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))));
  assert.ok(additions.every((record) => record.publishedProgramPoolUsd === undefined));
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope), ["institution-only", "nationwide", "institution-only", "state-or-territory", "regional"]);
  assert.equal(records.length, 66);
  assert.equal(innovationGrants.filter((record) => record.id < 121).length, 82);
  const today = new Date("2026-10-08T12:00:00Z");
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, today), {
    publishedProgramPoolUsd: 115799990, publishedProgramPoolCount: 9,
    approximatePoolCount: 4, openOpportunityCount: 41, openNowCount: 29,
    closingSoonCount: 12, openingSoonCount: 0, currentCallsWithoutPublishedPool: 32,
  });
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 22);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "recurring-watchlist").length, 3);
  for (const id of [38, 53, 65, 89]) assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), today), "closed");
  assert.match(additions[0].awardAmount, /Economic.*50,000.*Academic and Staff.*5,000/);
  assert.match(additions[1].eligibility, /four-year.*three-to-five/);
  assert.match(additions[1].deadline, /11:59 p.m./);
  assert.match(additions[2].eligibility, /IU Indianapolis instructors/);
  assert.equal(new Set(records.map((record) => record.id)).size, records.length);
});

test("October 3 broad refresh adds five verified opportunities without inflating pools or changing provenance", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const additions = records.filter((record) => record.portalAddedDate === "2026-10-03");
  assert.deepEqual(additions.map((record) => record.id), [111, 112, 113, 114, 115]);
  assert.ok(additions.every((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))));
  assert.equal(records.length, 61);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, new Date("2026-10-03T19:00:00Z")), {
    publishedProgramPoolUsd: 127299990, publishedProgramPoolCount: 12,
    approximatePoolCount: 6, openOpportunityCount: 40, openNowCount: 27,
    closingSoonCount: 13, openingSoonCount: 0, currentCallsWithoutPublishedPool: 28,
  });
  assert.deepEqual(additions.filter((record) => record.publishedProgramPoolUsd).map((record) => record.id), [111, 112]);
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope), ["state-or-territory", "state-or-territory", "institution-only", "institution-only", "institution-only"]);
  assert.match(additions.find((record) => record.id === 112).deadlineTimeZone, /CST.*confirm/);
  assert.match(additions.find((record) => record.id === 113).eligibility, /AI literacy courses.*ineligible/);
  assert.equal(additions.find((record) => record.id === 113).deadline, "Extended to Oct. 23, 2026 at midnight MDT");
  assert.equal(additions.find((record) => record.id === 113).deadlineTimeZone, "Mountain Daylight Time");
  assert.ok(!records.some((record) => [109, 116].includes(record.id)));
  const currentIds = records.map((record) => record.id);
  assert.equal(new Set(currentIds).size, currentIds.length);
  assert.ok(records.filter((record) => record.id < 111).every((record) => record.portalAddedDate < "2026-10-03"));
  const northwestern = additions.find((record) => record.id === 114);
  assert.equal(northwestern.finalDeadlineDate, undefined);
  assert.equal(northwestern.priorityDeadlineDate, "2026-10-16");
  assert.equal(getInnovationGrantLifecycle(northwestern, new Date("2026-10-16T12:00:00Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(northwestern, new Date("2026-10-17T12:00:00Z")), "open-now");
});

test("verification copy discloses retained review flags rather than claiming every uncertain path is hidden", () => {
  for (const path of ["../app/innovation-grants/page.tsx", "../app/innovation-grants/directory/InnovationGrantsDirectory.tsx"]) {
    const source = readFileSync(new URL(path, import.meta.url), "utf8");
    assert.ok(source.includes("Temporary access problems and unresolved source discrepancies are flagged in listing details, without advancing the last full-verification date. Some records remain withheld until their release checks are resolved."));
    assert.ok(!source.includes("Unresolved source conflicts and unavailable application paths are held for review and do not appear in this launch."));
  }
});

test("current inventory evaluated at the September 17 cutoff archives expired funding", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 101);
  const today = new Date("2026-09-17T00:00:00.000Z");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  assert.equal(snapshot.publishedProgramPoolUsd, 49_982_403);
  assert.equal(snapshot.publishedProgramPoolCount, 12);
  assert.equal(snapshot.approximatePoolCount, 7);
  assert.equal(snapshot.openOpportunityCount, 36);
  assert.equal(snapshot.closingSoonCount, 9);
  assert.equal(snapshot.openingSoonCount, 0);
  assert.equal(records.length, 47);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 8);
  const nj = records.find((record) => record.id === 68);
  assert.equal(getInnovationGrantLifecycle(nj, new Date("2026-09-16T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(nj, today), "closed");
  assert.equal(nj.deadlineTimeZone, "Eastern Time");
  assert.match(nj.sourceNotes, /official grants index explicitly supplies Eastern Time/);
  assert.match(records.find((record) => record.id === 67).sourceNotes, /current Q&A Log_10\.2/);
  assert.match(records.find((record) => record.id === 67).eligibility, /20 U\.S\.C\. §1001/);
  const coi = records.find((record) => record.id === 77);
  assert.match(coi.eligibility, /free ECI community registration/);
  assert.match(coi.applicationAccess, /does not allow generative or assistive AI/);
  assert.match(coi.deadline, /September 2026 through June 2028/);
});

test("October 4 restores NSF access and records DOE migration without overstating verification", () => {
  for (const id of [44, 61, 71, 72, 91, 101]) {
    const record = innovationGrants.find((item) => item.id === id);
    assert.ok(["Oct 10, 2026", "Oct 16, 2026"].includes(verifiedBeforeOct17(record)));
    assert.match(record.applicationAccess, id === 61 ? /annual window has closed/ : /official Research.gov sign-in entry is available/);
    assert.doesNotMatch(record.applicationAccess, /temporarily unavailable/);
    assert.notEqual(getInnovationGrantLifecycle(record, new Date("2026-10-03T12:00:00Z")), "closed");
  }
  const doe = innovationGrants.find((item) => item.id === 67);
  assert.equal(doe.lastVerified, "Oct 2, 2026");
  assert.equal(doe.applicationUrl, "https://exchange.energy.gov/");
  assert.match(doe.applicationAccess, /basic and enhanced identity-proofing options/);
  assert.doesNotMatch(doe.applicationAccess, /is experiencing issues/);
  assert.doesNotMatch(doe.applicationAccess, /scheduled maintenance/);
  assert.match(doe.applicationAccess, /letter of intent by Oct. 1/);
});

test("October 10 verification advances only fully checked records and retains unresolved source dates", () => {
  const researchFund = innovationGrants.find((record) => record.id === 93);
  assert.match(researchFund.eligibility, /research institutes, companies, and policy research organizations/);
  assert.match(researchFund.eligibility, /individual researchers and projects subsidizing commercial product development are excluded/);
  assert.doesNotMatch(researchFund.eligibility, /for-profit entities are not eligible/);
  const google = innovationGrants.find((record) => record.id === 95);
  assert.equal(google.awardAmount, "Up to $100 faculty and $50 student cloud credits; official sources disagree on other teaching-staff allocations; not cash");
  for (const id of [105, 106]) {
    assert.doesNotMatch(innovationGrants.find((record) => record.id === id).sourceNotes, /Loading|prior full-verification date/);
  }
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  const verifiedIds = [44, 61, 69, 71, 72, 76, 77, 78, 80, 83, 84, 87, 91];
  assert.deepEqual(innovationGrants.filter((record) => record.id < 92 && (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))).map((record) => record.id), verifiedIds);
  assert.equal(innovationGrants.filter((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))).length, 37);
  assert.deepEqual([59, 79, 90, 96].map((id) => [id, innovationGrants.find((record) => record.id === id).lastVerified]), [
    [59, "Sep 20, 2026"], [79, "Sep 9, 2026"], [90, "Sep 20, 2026"], [96, "Sep 17, 2026"],
  ]);
  for (const id of [78, 80, 84, 87]) {
    assert.match(innovationGrants.find((record) => record.id === id).applicationAccess, /checked Oct\. 10/);
  }
  const nlgca = innovationGrants.find((record) => record.id === 79);
  assert.match(nlgca.applicationAccess, /checked Oct\. 10/);
  assert.equal(innovationGrants.find((record) => record.id === 54).lastVerified, "Sep 25, 2026");
  assert.equal(innovationGrants.find((record) => record.id === 79).lastVerified, "Sep 9, 2026");
  const epa = innovationGrants.find((record) => record.id === 66);
  assert.equal(epa.lastVerified, "Sep 8, 2026");
  assert.ok(epa.publishedProgramPoolUsd > 0);
  assert.ok(!JSON.stringify(getPublicInnovationGrants()).includes(epa.title));
  const publicRecords = getPublicInnovationGrants();
  for (const [id, pool] of [[54, 4_850_000], [65, 8_000_000]]) {
    const record = publicRecords.find((opportunity) => opportunity.id === id);
    assert.equal(record.publishedProgramPoolUsd, pool);
    assert.equal(record.publishedProgramPoolApproximate, true);
  }
  const counts = publicRecords.filter((record) => record.id < 92).reduce((result, record) => {
    const status = getInnovationGrantLifecycle(record, AS_OF);
    result[status] = (result[status] ?? 0) + 1;
    return result;
  }, {});
  assert.deepEqual(counts, { "closing-soon": 6, "open-now": 23, closed: 7, "recurring-watchlist": 2 });
});

test("September 12 closes Gates and Arnold while TCRGP advances to its next phase", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const nextDay = new Date("2026-09-12T00:00:00.000Z");
  for (const id of [42, 86]) {
    const record = records.find((opportunity) => opportunity.id === id);
    assert.equal(getInnovationGrantLifecycle(record, new Date("2026-09-11T00:00:00.000Z")), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, nextDay), "closed");
  }
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 80), nextDay), "open-now");
});

test("public projection contains the current cleared non-corporate subset", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 92);
  const ids = records.map((record) => record.id);

  assert.equal(innovationGrants.filter((record) => record.id < 92).length, 54);
  assert.equal(records.length, 38);
  assert.deepEqual(ids, [38, 42, 43, 44, 51, 52, 53, 54, 55, 59, 61, 62, 63, 64, 65, 67, 68, 69, 71, 72, 73, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91]);
  assert.ok(records.every((record) => record.scopeDisposition === "included"));
  assert.deepEqual([...INNOVATION_GRANTS_LAUNCH_HELD_IDS].filter((id) => id < 101), [48, 56, 57, 58, 60, 66, 70, 74]);
  assert.ok(INNOVATION_GRANTS_LAUNCH_HELD_IDS.every((id) => !ids.includes(id)));
  assert.ok([61, 78, 79, 80].every((id) => ids.includes(id)));
  assert.ok(records.every((record) => record.locationEligibility));
});

test("public California filtering includes national and California opportunities while failing closed", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const matches = filterInnovationGrantOpportunities(
    records,
    {
      ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
      status: "all",
      location: "CA",
    },
    AS_OF,
  );
  const ids = matches.map((record) => record.id);

  assert.ok(ids.includes(42));
  assert.ok(ids.includes(59));
  assert.ok(ids.includes(90));
  assert.ok(!ids.some((id) => [38, 43, 52, 54, 55, 68, 76, 82, 85, 89].includes(id)));
  assert.ok(matches.every((record) => record.locationEligibility.scope !== "institution-only"));
  assert.ok(matches.every((record) => record.locationEligibility.scope !== "unresolved"));
});

test("new discovery records preserve pool scope, dates, and rolling submission semantics", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const crsm = records.find((record) => record.id === 89);
  const rn = records.find((record) => record.id === 90);
  const cer = records.find((record) => record.id === 91);
  assert.equal(new Set(innovationGrants.filter((record) => record.id < 92).map((record) => record.id)).size, 54);
  assert.deepEqual(innovationGrants.filter((record) => record.portalAddedDate === "2026-09-14").map((record) => record.id), [89, 90, 91]);
  assert.equal(crsm.publishedProgramPoolUsd, 2_000_000);
  assert.equal(crsm.publishedProgramPoolApproximate, true);
  assert.equal(crsm.priorityDeadlineDate, undefined);
  assert.equal(rn.publishedProgramPoolUsd, 2_725_000);
  assert.equal(rn.priorityDeadlineDate, "2026-10-08");
  assert.equal(rn.finalDeadlineDate, "2026-10-22");
  assert.equal(cer.publishedProgramPoolUsd, undefined);
  assert.equal(cer.finalDeadlineDate, undefined);
  assert.equal(getInnovationGrantLifecycle(cer, AS_OF), "open-now");
});

test("ACS recovery and ECMC hold preserve the researched canonical evidence", () => {
  const acs = getPublicInnovationGrants().find((record) => record.id === 53);
  const ecmc = innovationGrants.find((record) => record.id === 60);
  assert.equal(acs.finalDeadlineDate, "2026-10-07");
  assert.equal(acs.applicationUrl, "https://www.grantinterface.com/Home/Logon?urlkey=acs");
  assert.equal(acs.portalAddedDate, "2026-08-30");
  assert.equal(ecmc.lastVerified, "Sep 11, 2026");
  assert.match(ecmc.applicationAccess, /disabled/);
  assert.ok(!JSON.stringify(getPublicInnovationGrants()).includes(ecmc.title));
});

test("current non-corporate inventory evaluated at the September 15 cutoff preserves pool scope", () => {
  const snapshot = getInnovationGrantFundingSnapshot(getPublicInnovationGrants().filter((record) => record.id < 92), AS_OF);
  assert.equal(snapshot.publishedProgramPoolUsd, 46_782_403);
  assert.equal(snapshot.publishedProgramPoolCount, 12);
  assert.equal(snapshot.approximatePoolCount, 6);
  assert.equal(snapshot.openOpportunityCount, 29);
  assert.equal(snapshot.closingSoonCount, 6);
  assert.equal(snapshot.openingSoonCount, 0);
  assert.equal(snapshot.currentCallsWithoutPublishedPool, 17);
});

test("focused corporate additions preserve whole-inventory freshness and inclusive location semantics", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const additions = records.filter((record) => record.id >= 92 && record.id < 101);
  const today = new Date("2026-09-15T00:00:00.000Z");
  assert.equal(innovationGrants.filter((record) => record.id < 111).length, 72);
  assert.equal(new Set(innovationGrants.filter((record) => record.id < 111).map((record) => record.id)).size, 72);
  assert.equal(records.filter((record) => record.id < 101).length, 47);
  assert.deepEqual(additions.map((record) => record.id), [92, 93, 94, 95, 96, 97, 98, 99, 100]);
  assert.ok(additions.every((record) => record.portalAddedDate === "2026-09-15"));
  assert.ok(additions.every((record) => verifiedBeforeOct17(record) === (record.id === 96 ? "Sep 17, 2026" : record.id === 92 ? "Sep 22, 2026" : record.id === 99 ? "Sep 28, 2026" : record.id === 95 ? "Oct 8, 2026" : OCT16_VERIFIED_IDS.includes(record.id) ? "Oct 16, 2026" : "Oct 10, 2026")));
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  const californiaIds = filterInnovationGrantOpportunities(records, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location: "CA", status: "all",
  }, today).map((record) => record.id);
  assert.ok([92, 93, 94, 95, 96, 97, 98, 100].every((id) => californiaIds.includes(id)));
  assert.ok(!californiaIds.includes(99));
  assert.equal(getInnovationGrantLifecycle(additions.find((record) => record.id === 99), today), "recurring-watchlist");
  assert.equal(getInnovationGrantLifecycle(additions.find((record) => record.id === 92), new Date("2026-09-22T00:00:00.000Z")), "closed");
  assert.ok(!JSON.stringify(records).includes("Teen Development Research Grant"));
});

test("corporate cash tally excludes credits, requested caps, broad commitments, and watchlists", () => {
  const today = new Date("2026-09-15T00:00:00.000Z");
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const additions = records.filter((record) => record.id >= 92 && record.id < 101);
  const inKind = additions.filter((record) => record.fundingType === "in-kind");
  assert.equal(inKind.length, 7);
  assert.ok(inKind.every((record) => record.publishedProgramPoolUsd === undefined));
  assert.ok(inKind.filter((record) => record.id !== 99).every((record) => /not cash/.test(record.awardAmount) && /not cash/.test(record.eligibilityBadge)));
  assert.equal(additions.find((record) => record.id === 93).publishedProgramPoolUsd, undefined);
  const corporate = getInnovationGrantFundingSnapshot(additions, today);
  assert.equal(corporate.publishedProgramPoolUsd, 5_000_000);
  assert.equal(corporate.approximatePoolCount, 1);
  assert.equal(corporate.openOpportunityCount, 8);
  const snapshot = getInnovationGrantFundingSnapshot(records.filter((record) => record.id < 101), today);
  assert.equal(snapshot.publishedProgramPoolUsd, 51_782_403);
  assert.equal(snapshot.publishedProgramPoolCount, 13);
  assert.equal(snapshot.approximatePoolCount, 7);
  assert.equal(snapshot.openOpportunityCount, 37);
  assert.equal(snapshot.closingSoonCount, 7);
  assert.equal(snapshot.openingSoonCount, 0);
  // A mistakenly populated in-kind pool must still fail closed for cash.
  assert.equal(getInnovationGrantFundingSnapshot([{ ...inKind[0], publishedProgramPoolUsd: 100_000_000 }], today).publishedProgramPoolUsd, 0);
});

test("recovered records retain evidence and exclude scope-mixed pools", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 116);
  const tcup = records.find((opportunity) => opportunity.id === 61);
  const hec = records.find((opportunity) => opportunity.id === 78);
  const nlgca = records.find((opportunity) => opportunity.id === 79);
  const tcrgp = records.find((opportunity) => opportunity.id === 80);

  assert.ok(tcup && hec && nlgca && tcrgp);
  assert.equal(tcup.publishedProgramPoolUsd, undefined);
  assert.equal(tcrgp.publishedProgramPoolUsd, undefined);
  assert.equal(hec.publishedProgramPoolUsd, 5_700_000);
  assert.equal(hec.publishedProgramPoolApproximate, true);
  assert.equal(nlgca.publishedProgramPoolUsd, 5_700_000);
  assert.equal(nlgca.publishedProgramPoolApproximate, true);
  assert.match(tcup.lastVerified, /Oct 10, 2026/);
  assert.match(tcup.deadline, /submitting-organization local time/);
  assert.match(tcup.applicationAccess, /Research\.gov/);
  assert.doesNotMatch(tcup.awardAmount, /10\.3 million/);
  assert.match(hec.eligibility, /four-year or graduate-level/);
  assert.match(hec.eligibility, /research foundations maintained/);
  assert.match(nlgca.awardAmount, /up to \$30,000/);
  assert.match(nlgca.awardAmount, /minimum differs/);
  assert.match(nlgca.awardAmount, /up to \$150,000/);
  assert.match(nlgca.awardAmount, /up to \$300,000/);
  assert.match(nlgca.awardAmount, /up to \$750,000/);
  assert.doesNotMatch(tcrgp.awardAmount, /11\.574 million/);
  assert.match(tcrgp.deadline, /Phase II closed/);
  assert.match(tcrgp.deadline, /Phase III submission deadline/);
  assert.equal(tcrgp.priorityDeadlineDate, "2026-09-11");
  assert.equal(tcrgp.finalDeadlineDate, "2026-12-31");
});

test("lifecycle rolls off Sep. 9 and advances TCRGP by phase", () => {
  const record = getPublicInnovationGrants().find((opportunity) => opportunity.id === 51);
  assert.ok(record);
  assert.equal(getInnovationGrantLifecycle(record, new Date("2026-09-08T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(record, new Date("2026-09-09T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(record, new Date("2026-09-15T00:00:00.000Z")), "closed");

  const redArchive = getPublicInnovationGrants().find((opportunity) => opportunity.id === 63);
  const tipArchive = getPublicInnovationGrants().find((opportunity) => opportunity.id === 85);
  const tcrgp = getPublicInnovationGrants().find((opportunity) => opportunity.id === 80);
  assert.ok(redArchive && tipArchive && tcrgp);
  assert.equal(getInnovationGrantLifecycle(redArchive, AS_OF), "closed");
  assert.equal(getInnovationGrantLifecycle(tipArchive, AS_OF), "closed");
  assert.equal(getInnovationGrantLifecycle(tcrgp, new Date("2026-09-10T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(tcrgp, new Date("2026-09-11T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(tcrgp, new Date("2026-09-12T00:00:00.000Z")), "open-now");
  assert.equal(getInnovationGrantLifecycle(tcrgp, new Date("2026-12-30T00:00:00.000Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(tcrgp, new Date("2027-01-01T00:00:00.000Z")), "closed");
});
test("BJA archived record preserves the first-step restriction and closed application notice", () => {
  const record = getPublicInnovationGrants().find((opportunity) => opportunity.id === 81);
  assert.equal(record.applicationUrl, "https://justgrants.usdoj.gov");
  assert.match(record.eligibility, /must have completed the Sept\. 14 Grants\.gov first step/);
  assert.equal(record.eligibilityBadge, "Prior first-step submission required");
  assert.match(record.applicationAccess, /BJA marks this opportunity Closed/);
  assert.equal(record.finalDeadlineDate, "2026-09-21");
  assert.equal(getInnovationGrantLifecycle(record, AS_OF), "closing-soon");
});

test("Wake Forest uses the verified mandatory LOI entry without a misleading later cutoff", () => {
  const record = getPublicInnovationGrants().find((opportunity) => opportunity.id === 83);
  assert.ok(["Oct 10, 2026", "Oct 16, 2026"].includes(verifiedBeforeOct17(record)));
  assert.equal(record.applicationStatus, "open-now");
  assert.equal(record.applicationUrl, "https://2027-ii-loi.zapier.app/");
  assert.equal(record.priorityDeadlineDate, undefined);
  assert.match(record.applicationAccess, /cannot save drafts/);
  assert.match(record.deadline, /Mandatory letter of intent/);
  assert.equal(record.publishedProgramPoolUsd, undefined);
});

test("promoted track and cycle deadlines close new entry without changing provenance", () => {
  for (const [id, added, cutoff] of [[72, "2026-08-30", "2027-01-21"], [83, "2026-08-31", "2026-11-17"], [84, "2026-09-22", "2027-05-04"]]) {
    const record = getPublicInnovationGrants().find((item) => item.id === id);
    assert.equal(record.portalAddedDate, added);
    assert.equal(record.publishedProgramPoolUsd, undefined);
    assert.equal(getInnovationGrantLifecycle(record, new Date("2026-09-21T00:00:00Z")), "open-now");
    assert.equal(getInnovationGrantLifecycle(record, new Date(cutoff + "T00:00:00Z")), "closed");
  }
  const alaska = getPublicInnovationGrants().find((item) => item.id === 84);
  assert.deepEqual(alaska.locationEligibility, { scope: "state-or-territory", jurisdictions: ["AK"] });
  assert.match(alaska.deadline, /7:59 p.m. AKST/);
  assert.match(alaska.applicationAccess, /PKG00292479/);
});

test("September 22 lifecycle snapshot preserves historical pool and deadline calculations", () => {
  const today = new Date("2026-09-22T00:00:00.000Z");
  const records = getPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-09-22");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  assert.equal(snapshot.publishedProgramPoolUsd, 101_574_990);
  assert.equal(snapshot.openOpportunityCount, 40);
  assert.equal(snapshot.closingSoonCount, 10);
  assert.equal(snapshot.publishedProgramPoolCount, 11);
  assert.equal(snapshot.approximatePoolCount, 7);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 11);
  for (const id of [65, 78, 80, 87]) {
    const record = records.find((item) => item.id === id);
    assert.ok(!record.qualifiers.includes("Application access needs recheck"));
    assert.notEqual(getInnovationGrantLifecycle(record, today), "closed");
  }
  const bjaEducation = records.find((record) => record.id === 88);
  assert.equal(bjaEducation.applicationUrl, "https://justgrants.usdoj.gov");
  assert.match(bjaEducation.bestFit, /Archived opportunity for college-corrections teams/);
  assert.equal(bjaEducation.eligibilityBadge, "Prior Grants.gov step required");
  assert.match(bjaEducation.applicationAccess, /BJA marks this opportunity Closed/);
  assert.match(bjaEducation.applicationAccess, /deadline passed Oct\. 1/);
  const credits = records.find((record) => record.id === 96);
  for (const [id, date] of [[59, "Sep 20, 2026"], [90, "Sep 20, 2026"], [79, "Sep 9, 2026"], [96, "Sep 17, 2026"]]) {
    assert.equal(records.find((record) => record.id === id).lastVerified, date);
  }
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "recurring-watchlist").length, 3);
  assert.ok(records.find((record) => record.id === 79).qualifiers.includes("Planning/workshop minimum conflict: under review"));
  assert.ok(records.find((record) => record.id === 90).qualifiers.includes("New-program application scope needs review"));
  assert.equal(credits.lastVerified, "Sep 17, 2026");
  assert.match(credits.sourceNotes, /Sep\. 26, 2026 partial recheck/);
  const doe = records.find((record) => record.id === 67);
  assert.doesNotMatch(doe.eligibility, /under DOE review/);
  assert.match(doe.sourceNotes, /ab52de18-f3fe-48fc-8782-9631b0116ec2/);
  assert.match(doe.eligibility, /principal investigator must be an employee of the prime applicant/);
  const ev = records.find((record) => record.id === 55);
  assert.equal(ev.publishedProgramPoolApproximate, true);
  assert.match(ev.awardAmount, /estimated program funding/);
});

test("September 23 daily snapshot preserves pools and archive while two more calls enter closing soon", () => {
  const today = new Date("2026-09-23T00:00:00Z");
  const records = getPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-09-23");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  assert.equal(records.length, 54);
  assert.equal(snapshot.openOpportunityCount, 40);
  assert.equal(snapshot.closingSoonCount, 12);
  assert.equal(snapshot.publishedProgramPoolUsd, 101_574_990);
  assert.equal(snapshot.publishedProgramPoolCount, 11);
  assert.equal(snapshot.approximatePoolCount, 7);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 11);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("September 25 rolls the passed NSAW call into Closed/Past and removes its pool from active funding", () => {
  const today = new Date("2026-09-25T18:00:00Z");
  const records = getPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-09-25");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  const nsaw = records.find((record) => record.id === 54);
  assert.ok(nsaw);
  assert.equal(getInnovationGrantLifecycle(nsaw, today), "closed");
  assert.equal(nsaw.portalAddedDate, "2026-08-30");
  assert.match(nsaw.applicationAccess, /deadline has passed/);
  assert.equal(records.length, 54);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 12);
  assert.equal(snapshot.publishedProgramPoolUsd, 96_724_990);
  assert.equal(snapshot.publishedProgramPoolCount, 10);
  assert.equal(snapshot.approximatePoolCount, 6);
  assert.equal(snapshot.openOpportunityCount, 39);
  assert.equal(snapshot.closingSoonCount, 12);
});

test("September 26 rolls Rev Up EV into Closed/Past and removes its estimated pool from active funding", () => {
  const today = new Date("2026-09-26T18:00:00Z");
  const records = getPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-09-26");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  const ev = records.find((record) => record.id === 55);
  assert.ok(ev);
  assert.equal(ev.lastVerified, "Sep 26, 2026");
  assert.equal(ev.portalAddedDate, "2026-08-30");
  assert.equal(getInnovationGrantLifecycle(ev, today), "closed");
  assert.match(ev.applicationAccess, /deadline has passed/);
  assert.match(ev.applicationAccess, /remains published and reachable/);
  assert.equal(records.length, 54);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 13);
  assert.equal(snapshot.publishedProgramPoolUsd, 94_224_990);
  assert.equal(snapshot.publishedProgramPoolCount, 9);
  assert.equal(snapshot.approximatePoolCount, 5);
  assert.equal(snapshot.openOpportunityCount, 38);
  assert.equal(snapshot.closingSoonCount, 11);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("Monday additions use actual publication dates, restricted geography, and only current-call cash pools", () => {
  const additions = getPublicInnovationGrants().filter((record) => record.id >= 101 && record.id < 108);
  assert.deepEqual(additions.map((record) => record.id), [101, 102, 103, 104, 105, 106, 107]);
  assert.ok(additions.every((record) => record.portalAddedDate === "2026-09-22"));
  assert.ok(additions.every((record) => verifiedBeforeOct17(record) === (record.id === 102 ? "Oct 2, 2026" : record.id === 104 ? "Oct 1, 2026" : OCT16_VERIFIED_IDS.includes(record.id) ? "Oct 16, 2026" : "Oct 10, 2026")));
  assert.equal(additions.find((record) => record.id === 104).lastVerified, "Oct 1, 2026");
  assert.ok(additions.filter((record) => [105, 106].includes(record.id)).every((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))));
  assert.ok(additions.every((record) => record.locationEligibility));
  assert.deepEqual(additions.filter((record) => record.publishedProgramPoolUsd).map((record) => [record.id, record.publishedProgramPoolUsd, record.publishedProgramPoolApproximate]), [[104, 2_000_000, true], [106, 55_849_990, false]]);
  const california = filterInnovationGrantOpportunities(additions, { ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location: "CA", status: "all" }, new Date("2026-09-22T00:00:00Z"));
  assert.deepEqual(california.map((record) => record.id).sort(), [101, 102, 103, 106]);
  const nsf = additions.find((record) => record.id === 101);
  assert.equal(nsf.finalDeadlineDate, "2026-12-15");
  assert.equal(getInnovationGrantLifecycle(nsf, new Date("2026-12-16T00:00:00Z")), "closed");
  const workshop = additions.find((record) => record.id === 103);
  assert.equal(workshop.announcedDateIso, "2026-01-20");
  assert.match(workshop.deadline, /255 days.*210 days.*5 p.m. Eastern Time/);
  assert.match(additions.find((record) => record.id === 104).deadlineTimeZone, /EST.*confirm/);
  assert.match(additions.find((record) => record.id === 106).deadlineTimeZone, /PDT.*confirm/i);
  assert.equal(additions.find((record) => record.id === 105).deadlineTimeZone, "Not stated in the official source");
  assert.equal(additions.find((record) => record.id === 107).locationEligibility.scope, "unresolved");
});

test("September 28 Monday additions include only fully verified, publicly actionable opportunities", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 111);
  const additions = records.filter((record) => [108, 110].includes(record.id));
  const today = new Date("2026-09-28T12:00:00Z");
  const snapshot = getInnovationGrantFundingSnapshot(records, today);

  assert.deepEqual(additions.map((record) => record.id), [108, 110]);
  assert.ok(additions.every((record) => record.portalAddedDate === "2026-09-28"));
  assert.ok(additions.every((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))));
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope), ["nationwide", "state-or-territory"]);
  assert.equal(getInnovationGrantLifecycle(additions.find((record) => record.id === 108), today), "open-now");
  assert.equal(getInnovationGrantLifecycle(additions.find((record) => record.id === 110), today), "open-now");
  assert.equal(records.length, 56);
  assert.equal(snapshot.openOpportunityCount, 40);
  assert.equal(snapshot.closingSoonCount, 12);
  assert.equal(snapshot.publishedProgramPoolUsd, 125_124_990);
  assert.equal(snapshot.publishedProgramPoolCount, 11);
  assert.equal(snapshot.approximatePoolCount, 7);

  const hsi = additions.find((record) => record.id === 108);
  const sure = additions.find((record) => record.id === 110);
  assert.equal(hsi.finalDeadlineDate, "2026-12-03");
  assert.match(hsi.deadline, /5 p\.m\. Eastern Time/);
  assert.equal(sure.finalDeadlineDate, "2026-10-16");
  assert.equal(sure.publishedProgramPoolUsd, 300_000);
  assert.match(sure.applicationAccess, /Request an invitation/);
  assert.equal(records.find((record) => record.id === 109), undefined);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("October 2 archives four final deadlines but retains DOE for timely LOI applicants", () => {
  const today = new Date("2026-10-02T12:00:00Z");
  const records = getPublicInnovationGrants().filter((record) => record.id < 111);
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  for (const id of [62, 64, 88, 102]) {
    const record = records.find((item) => item.id === id);
    assert.equal(record.finalDeadlineDate, "2026-10-01");
    assert.equal(getInnovationGrantLifecycle(record, today), "closed");
    assert.match(record.applicationAccess, /passed|Closed/);
    assert.equal(verifiedBeforeOct17(record), "Oct 2, 2026");
  }
  const doe = records.find((record) => record.id === 67);
  assert.equal(getInnovationGrantLifecycle(doe, today), "closing-soon");
  assert.equal(doe.finalDeadlineDate, "2026-10-16");
  assert.match(doe.deadline, /only for timely LOI applicants/);
  assert.match(doe.applicationAccess, /Only applicants who submitted the required letter of intent by Oct\. 1/);
  assert.match(doe.sourceNotes, /Q&A Log_10\.2/);
  assert.equal(records.find((record) => record.id === 84).lastVerified, "Oct 10, 2026");
  assert.equal(records.length, 56);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 18);
  assert.deepEqual(snapshot, {
    publishedProgramPoolUsd: 123_124_990, publishedProgramPoolCount: 10,
    approximatePoolCount: 6, openOpportunityCount: 35, openNowCount: 24,
    closingSoonCount: 11, openingSoonCount: 0, currentCallsWithoutPublishedPool: 25,
  });
});

test("October 1 archives CUNY after its deadline while retaining same-day calls", () => {
  const today = new Date("2026-10-01T12:00:00Z");
  const records = getPublicInnovationGrants().filter((record) => record.id < 111);
  const cuny = records.find((record) => record.id === 104);
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  assert.equal(getInnovationGrantLifecycle(cuny, today), "closed");
  assert.equal(cuny.portalAddedDate, "2026-09-22");
  assert.equal(cuny.publishedProgramPoolUsd, 2_000_000);
  assert.match(cuny.applicationAccess, /deadline has passed.*no extension/);
  assert.equal(records.length, 56);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 14);
  assert.equal(snapshot.openOpportunityCount, 39);
  assert.equal(snapshot.closingSoonCount, 13);
  assert.equal(snapshot.publishedProgramPoolUsd, 123_124_990);
  assert.equal(snapshot.publishedProgramPoolCount, 10);
  assert.equal(snapshot.approximatePoolCount, 6);
  for (const id of [62, 64, 88, 102]) {
    assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === id), today), "closing-soon");
  }
  assert.equal(getInnovationGrantLifecycle(records.find((record) => record.id === 78), today), "closing-soon");
});

test("three September 21 deadlines archive without deleting records or refreshing added dates", () => {
  const records = getPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-09-22");
  const before = new Date("2026-09-21T00:00:00Z");
  const after = new Date("2026-09-22T00:00:00Z");
  for (const [id, added] of [[43, "2026-08-29"], [81, "2026-08-31"], [92, "2026-09-15"]]) {
    const record = records.find((item) => item.id === id);
    assert.ok(record);
    assert.equal(record.portalAddedDate, added);
    assert.equal(getInnovationGrantLifecycle(record, before), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, after), "closed");
    assert.equal(verifiedBeforeOct17(record), "Sep 22, 2026");
  }
  assert.equal(getInnovationGrantFundingSnapshot(records, before).publishedProgramPoolUsd -
    getInnovationGrantFundingSnapshot(records, after).publishedProgramPoolUsd, 6_257_403);
  assert.match(records.find((record) => record.id === 92).applicationAccess, /no longer accepting responses/);
  assert.match(records.find((record) => record.id === 89).sourceNotes, /up to 50%.*conflicting RFA 25%/);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("October 9 adds two scoped opportunities with mandatory entry deadlines and no inferred pools", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id < 123);
  const additions = records.filter((record) => record.portalAddedDate === "2026-10-09");
  assert.deepEqual(additions.map((record) => record.id), [121, 122]);
  assert.ok(additions.every((record) => (verifiedBeforeOct17(record) === "Oct 10, 2026" || (record.id < 123 && verifiedBeforeOct17(record) === "Oct 16, 2026"))));
  assert.ok(additions.every((record) => record.locationEligibility.scope === "institution-only"));
  assert.ok(additions.every((record) => record.publishedProgramPoolUsd === undefined));
  assert.equal(records.length, 68);
  assert.equal(innovationGrants.filter((record) => record.id < 123).length, 84);
  assert.equal(additions[0].finalDeadlineDate, "2026-10-23");
  assert.match(additions[0].applicationAccess, /Sign-in is required/);
  assert.equal(additions[1].finalDeadlineDate, "2026-10-30");
  assert.match(additions[1].eligibility, /excluding members of the Pott College Grants Committee/);
  assert.match(additions[1].deadline, /Mandatory intent Oct. 30.*Nov. 6.*4:30/);
  assert.equal(getInnovationGrantLifecycle(additions[1], new Date("2026-10-31T12:00:00Z")), "closed");
  assert.equal(innovationGrants.find((record) => record.id === 95).lastVerified, "Oct 8, 2026");
  assert.match(innovationGrants.find((record) => record.id === 95).awardAmount, /sources disagree/);
  const snapshot = getInnovationGrantFundingSnapshot(records, new Date("2026-10-09T12:00:00Z"));
  assert.equal(snapshot.publishedProgramPoolUsd, 115799990);
  assert.equal(snapshot.openOpportunityCount, 43);
});

test("October 26 refresh adds Amazon without inflating pools and archives October 23 deadlines", () => {
  const records = getPublicInnovationGrants().filter((r) => r.id <= 135);
  const now = new Date("2026-10-26T19:00:00Z");
  assert.equal(records.length, 81);
  const amazon = records.find((r) => r.id === 135);
  assert.equal(amazon.portalAddedDate, "2026-10-26");
  assert.equal(amazon.lastVerified, "Nov 6, 2026");
  assert.equal(amazon.finalDeadlineAt, "2026-11-12T07:59:00Z");
  assert.match(amazon.awardAmount, /on average/);
  assert.equal(amazon.publishedProgramPoolUsd, undefined);
  assert.match(amazon.whatItFunds, /education.*AI-literacy/);
  assert.equal(amazon.locationEligibility.scope, "nationwide");
  assert.equal(getInnovationGrantLifecycle(amazon, now), "open-now");
  for (const id of [113,121]) {
    const record = records.find((r) => r.id === id);
    assert.equal(getInnovationGrantLifecycle(record, now), "closed");
    assert.match(record.applicationAccess, /deadline has passed/);
  }
  assert.equal(records.find((r) => r.id === 121).lastVerified, "Oct 10, 2026");
  assert.equal(records.find((r) => r.id === 130).lastVerified, "Nov 6, 2026");
  assert.doesNotMatch(records.find((r) => r.id === 130).sourceNotes, /page was blocked/);
  assert.equal(records.filter((r) => getInnovationGrantLifecycle(r, now) === "closed").length, 36);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, now), {
    publishedProgramPoolUsd: 94052490, publishedProgramPoolCount: 7, approximatePoolCount: 4,
    openOpportunityCount: 41, openNowCount: 30, closingSoonCount: 11, openingSoonCount: 1,
    currentCallsWithoutPublishedPool: 34,
  });
});

test("AWS individual exclusion remains explicit after daily verification", () => {
  const records = getPublicInnovationGrants().filter((r) => r.id <= 135);
  const aws = records.find((record) => record.id === 97);
  assert.match(aws.eligibility, /Individuals and individual learning use cases.*not eligible/);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.equal(INNOVATION_GRANTS_VERIFIED_ON, "Dec 26, 2026");
  assert.equal(records.length, 81);
  assert.equal(getInnovationGrantFundingSnapshot(records, new Date("2026-10-27T15:00:00Z")).publishedProgramPoolUsd, 94052490);
});

test("October 28 discovery adds restricted CCCCO support without deriving a cash pool", () => {
  const records = getPublicInnovationGrants().filter((r) => r.id <= 136);
  const call = records.find((r) => r.id === 136);
  assert.equal(records.length, 82);
  assert.equal(call.portalAddedDate, "2026-10-28");
  assert.equal(call.lastVerified, "Nov 6, 2026");
  assert.equal(call.finalDeadlineDate, "2026-11-15");
  assert.equal(call.finalDeadlineAt, undefined);
  assert.equal(call.publishedProgramPoolUsd, undefined);
  assert.match(call.awardAmount, /10,000 per selected California community college/);
  assert.deepEqual(call.locationEligibility, { scope: "state-or-territory", jurisdictions: ["CA"] });
  assert.match(call.eligibility, /at least three teaching faculty/);
  assert.match(call.qualifiers.join(" "), /40–60 hours.*in-person convening/);
  const snapshot = getInnovationGrantFundingSnapshot(records, new Date("2026-10-28T18:00:00Z"));
  assert.equal(snapshot.publishedProgramPoolUsd, 94052490);
  assert.equal(snapshot.openOpportunityCount, 42);
});

test("October 29 deadline extensions retain active calls and exact Pacific cutoff", () => {
  const uno = innovationGrants.find((r) => r.id === 125);
  const amazon = innovationGrants.find((r) => r.id === 135);
  assert.equal(uno.finalDeadlineDate, "2026-11-02");
  assert.equal(getInnovationGrantLifecycle(uno, new Date("2026-11-01T18:00:00Z")), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(uno, new Date("2026-11-03T18:00:00Z")), "closed");
  assert.equal(getInnovationGrantLifecycle(amazon, { instant: new Date("2026-11-12T07:58:00Z"), calendarDate: new Date("2026-11-11T12:00:00Z") }), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(amazon, new Date("2026-11-12T08:00:00Z")), "closed");
  assert.match(innovationGrants.find((r) => r.id === 44).applicationAccess, /Planning Proposals.*select Research Proposal.*Planning in the proposal title/);
});

test("October 30 institutional additions preserve restrictions and exclude inferred pools", () => {
  const records = getPublicInnovationGrants().filter((record) => record.id <= 138);
  assert.equal(records.length, 84);
  for (const id of [137, 138]) {
    const call = records.find((r) => r.id === id);
    assert.equal(call.portalAddedDate, "2026-10-30");
    assert.equal(call.lastVerified, "Nov 6, 2026");
    assert.equal(call.locationEligibility.scope, "institution-only");
    assert.equal(call.publishedProgramPoolUsd, undefined);
    assert.equal(call.finalDeadlineAt, undefined);
  }
  assert.equal(records.find((r) => r.id === 137).finalDeadlineDate, "2026-11-02");
  const denver = records.find((r) => r.id === 138);
  assert.equal(denver.finalDeadlineDate, "2027-02-02");
  assert.match(denver.deadline, /11:59 p.m.; time zone not stated/);
  assert.match(denver.costShareRequirement, /matching funds.*required/);
  assert.equal(classifyInnovationGrantCostShare(denver), "required");
  const snapshot = getInnovationGrantFundingSnapshot(records, new Date("2026-10-30T13:00:00Z"));
  assert.equal(snapshot.publishedProgramPoolUsd, 94052490);
  assert.equal(snapshot.openOpportunityCount, 44);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});


test("November 12 daily check archives Amazon without closing Mason early or changing discovery", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 150);
  const now = getInnovationGrantPacificAsOfDate(new Date("2026-11-12T14:00:00Z"));
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.equal(getInnovationGrantLifecycle(records.find(r => r.id === 135), now), "closed");
  assert.equal(getInnovationGrantLifecycle(records.find(r => r.id === 143), now), "closing-soon");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(records.length, 94);
  assert.equal(snapshot.openOpportunityCount, 38);
  assert.equal(snapshot.publishedProgramPoolUsd, 84799990);
});


test("November 13 explicit closures and early opening do not invent cutoff instants", () => {
 const records = getDecember1PublicInnovationGrants().filter(r=>r.id<153);
 const now = getInnovationGrantPacificAsOfDate(new Date("2026-11-13T14:00:00Z"));
 for (const id of [141,149]) { const r=records.find(r=>r.id===id); assert.equal(r.applicationClosedOn,"2026-11-13"); assert.equal(r.finalDeadlineAt,undefined); assert.equal(getInnovationGrantLifecycle(r,now),"closed"); assert.notEqual(getInnovationGrantLifecycle(r,new Date("2026-11-12T18:00:00Z")),"closed"); }
 assert.equal(getInnovationGrantLifecycle(records.find(r=>r.id===143),now),"closed");
 assert.equal(getInnovationGrantLifecycle(records.find(r=>r.id===133),now),"open-now");
 assert.equal(records.find(r=>r.id===136).finalDeadlineDate,"2026-11-20");
 for (const id of [127,150]) assert.equal(getInnovationGrantLifecycle(records.find(r=>r.id===id),now),"closing-soon");
 const additions=records.filter(r=>r.id>=150); assert.equal(additions.length,3);
 for(const r of additions){assert.equal(r.portalAddedDate,"2026-11-13");assert.equal(r.publishedProgramPoolUsd,undefined);}
 assert.equal(records.find(r=>r.id===119).lastVerified,"Nov 12, 2026");
 assert.match(records.find(r=>r.id===119).applicationAccess,/did not render/);
 const snapshot=getInnovationGrantFundingSnapshot(records,now);
 assert.equal(records.length,97);assert.equal(snapshot.openOpportunityCount,39);assert.equal(snapshot.publishedProgramPoolUsd,84449990);
});

 test("November 14 retains the National extension and archives elapsed Iowa without changing discovery",()=>{const records=getDecember1PublicInnovationGrants().filter(r=>r.id<153),now=getInnovationGrantPacificAsOfDate(new Date("2026-11-14T18:00:00Z"));const national=records.find(r=>r.id===127),iowa=records.find(r=>r.id===150);assert.equal(national.finalDeadlineDate,"2026-11-16");assert.equal(national.lastVerified,"Nov 6, 2026");assert.equal(getInnovationGrantLifecycle(national,now),"closing-soon");assert.equal(getInnovationGrantLifecycle(iowa,now),"closed");assert.equal(iowa.portalAddedDate,"2026-11-13");assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");const snapshot=getInnovationGrantFundingSnapshot(records,now);assert.equal(records.length,97);assert.equal(snapshot.openOpportunityCount,38);assert.equal(snapshot.publishedProgramPoolUsd,84449990);});

test("November 19 archives the elapsed Bridge Pilot while preserving source qualifications", () => {
  const records = getDecember1PublicInnovationGrants().filter(r => r.id < 154);
  const now = getInnovationGrantPacificAsOfDate(new Date("2026-11-19T18:00:00Z"));
  const bridge = records.find(r => r.id === 119);
  assert.equal(getInnovationGrantLifecycle(bridge, now), "closed");
  assert.equal(bridge.lastVerified, "Nov 12, 2026");
  assert.equal(records.find(r => r.id === 76).lastVerified, "Nov 18, 2026");
  assert.match(records.find(r => r.id === 83).applicationAccess, /LOI window is closed/);
  assert.equal(getInnovationGrantLifecycle(records.find(r => r.id === 133), now), "open-now");
  const snapshot = getInnovationGrantFundingSnapshot(records, now);
  assert.equal(records.length, 98);
  assert.equal(snapshot.openOpportunityCount, 36);
  assert.equal(snapshot.closingSoonCount, 4);
  assert.equal(snapshot.publishedProgramPoolUsd, 84449990);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

 test("November 20 adds UMB without inflating the pool or closing today calls", () => {
 const records=getDecember1PublicInnovationGrants().filter(r=>r.id<155), now=getInnovationGrantPacificAsOfDate(new Date("2026-11-20T15:00:00Z"));
 const umb=records.find(r=>r.id===154);
 assert.equal(umb.portalAddedDate,"2026-11-20"); assert.equal(umb.finalDeadlineDate,"2027-02-01");
 assert.equal(umb.locationEligibility.scope,"institution-only"); assert.equal(umb.publishedProgramPoolUsd,undefined);
 for(const id of [130,136]) assert.equal(getInnovationGrantLifecycle(records.find(r=>r.id===id),now),"closing-soon");
 const snapshot=getInnovationGrantFundingSnapshot(records,now);assert.equal(records.length,99);assert.equal(snapshot.openOpportunityCount,37);assert.equal(snapshot.publishedProgramPoolUsd,84449990);
});

test("November 21 archives elapsed calls and preserves the specific Japan credit exception", () => {
 const records=getDecember1PublicInnovationGrants().filter(r=>r.id<155), now=getInnovationGrantPacificAsOfDate(new Date("2026-11-21T14:00:00Z"));
 for(const id of [130,136]) assert.equal(getInnovationGrantLifecycle(records.find(r=>r.id===id),now),"closed");
 const ai4tl=records.find(r=>r.id===136),openai=records.find(r=>r.id===94);
 assert.match(ai4tl.applicationAccess,/no longer accepting responses/);assert.equal(ai4tl.lastVerified,"Nov 6, 2026");
 assert.match(openai.awardAmount,/Japan.*after Nov\. 13, 2026.*180 days/);assert.equal(openai.lastVerified,"Nov 6, 2026");
 const snapshot=getInnovationGrantFundingSnapshot(records,now);assert.equal(records.length,99);assert.equal(snapshot.openOpportunityCount,35);assert.equal(snapshot.closingSoonCount,2);assert.equal(snapshot.publishedProgramPoolUsd,83449990);
 assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
});

test("November 23 adds institution-only XR and HOT grants without derived cash pools",()=>{const records=getDecember1PublicInnovationGrants().filter(r=>r.id<157),now=getInnovationGrantPacificAsOfDate(new Date("2026-11-23T15:00:00Z"));const xr=records.find(r=>r.id===155),hot=records.find(r=>r.id===156);for(const r of [xr,hot]){assert.equal(r.locationEligibility.scope,"institution-only");assert.equal(r.publishedProgramPoolUsd,undefined);assert.equal(r.portalAddedDate,"2026-11-23");}assert.equal(getInnovationGrantLifecycle(xr,now),"opening-soon");assert.equal(xr.openDate,"2026-11-30");assert.equal(xr.finalDeadlineAt,undefined);assert.match(xr.qualifiers.join(" "),/only after classroom implementation/);assert.equal(getInnovationGrantLifecycle(hot,now),"open-now");assert.equal(hot.finalDeadlineDate,undefined);assert.match(hot.applicationAccess,/sign-in is required/);const snapshot=getInnovationGrantFundingSnapshot(records,now);assert.equal(records.length,101);assert.equal(snapshot.openOpportunityCount,36);assert.equal(snapshot.openingSoonCount,1);assert.equal(snapshot.publishedProgramPoolUsd,83449990);});

test("November 25 adds scoped teaching grants with an explicit estimated current-call pool", () => {
 const records=getDecember1PublicInnovationGrants().filter(r=>r.id<159), now=getInnovationGrantPacificAsOfDate(new Date("2026-11-25T18:00:00Z"));
 const shsu=records.find(r=>r.id===157), dartmouth=records.find(r=>r.id===158);
 for(const r of [shsu,dartmouth]) { assert.equal(r.locationEligibility.scope,"institution-only"); assert.equal(r.portalAddedDate,"2026-11-25"); assert.equal(r.lastVerified,"Dec 1, 2026"); }
 assert.equal(shsu.finalDeadlineDate,"2026-12-04"); assert.equal(shsu.finalDeadlineAt,undefined); assert.equal(getInnovationGrantLifecycle(shsu,now),"closing-soon");
 assert.equal(shsu.publishedProgramPoolUsd,60000); assert.equal(shsu.publishedProgramPoolApproximate,true); assert.match(shsu.qualifiers.join(" "),/expected maximum/);
 assert.equal(dartmouth.finalDeadlineDate,undefined); assert.equal(dartmouth.publishedProgramPoolUsd,undefined); assert.match(dartmouth.qualifiers.join(" "),/Reimbursement follows the event/);
 const snapshot=getInnovationGrantFundingSnapshot(records,now); assert.equal(records.length,103); assert.equal(snapshot.openOpportunityCount,38); assert.equal(snapshot.openingSoonCount,1); assert.equal(snapshot.closingSoonCount,6); assert.equal(snapshot.publishedProgramPoolUsd,83509990);
});


test("November 27 adds Coast and the announced Stanford future cycle without inferred pools", () => {
 const records = getDecember1PublicInnovationGrants().filter(r => r.id < 161);
 const now = new Date("2026-11-27T18:00:00Z");
 const coast = records.find(r => r.id === 159), stanford = records.find(r => r.id === 160);
 for (const r of [coast, stanford]) {
  assert.equal(r.portalAddedDate, "2026-11-27");
  assert.equal(r.lastVerified, "Dec 1, 2026");
  assert.equal(r.locationEligibility.scope, "institution-only");
  assert.equal(r.publishedProgramPoolUsd, undefined);
  assert.equal(r.finalDeadlineAt, undefined);
 }
 assert.equal(coast.finalDeadlineDate, "2026-12-18");
 assert.equal(getInnovationGrantLifecycle(coast, now), "open-now");
 assert.match(coast.eligibility, /five semesters/);
 assert.match(coast.applicationUrl, /Application.pdf$/);
 assert.match(coast.qualifiers.join(" "), /regular faculty assignment/);
 assert.equal(getInnovationGrantLifecycle(stanford, now), "recurring-watchlist");
 assert.equal(stanford.finalDeadlineDate, undefined);
 assert.equal(stanford.openDate, undefined);
 assert.equal(stanford.applicationUrl, undefined);
 assert.match(stanford.awardAmount, /not yet announced/);
 assert.match(stanford.recurrenceEvidence, /winter 2027/);
 const snapshot = getInnovationGrantFundingSnapshot(records, now);
 assert.equal(records.length, 105);
 assert.equal(snapshot.openOpportunityCount, 39);
 assert.equal(snapshot.closingSoonCount, 7);
 assert.equal(snapshot.openingSoonCount, 1);
 assert.equal(snapshot.publishedProgramPoolUsd, 83509990);
 assert.equal(records.filter(r => getInnovationGrantLifecycle(r, now) === "recurring-watchlist").length, 4);
});

test("November 30 opens verified XR, adds the current IGSET pool and preserves watchlist boundaries", () => {
 const records=getDecember1PublicInnovationGrants(), now=new Date("2026-11-30T18:00:00Z");
 const mst=records.find(r=>r.id===161), clark=records.find(r=>r.id===162), xr=records.find(r=>r.id===155);
 assert.equal(getInnovationGrantLifecycle(xr,now),"open-now");
 assert.equal(getInnovationGrantLifecycle(mst,now),"closing-soon");
 assert.equal(mst.finalDeadlineAt,"2026-12-11T05:59:00Z");
 assert.equal(mst.publishedProgramPoolUsd,150000);
 assert.equal(getInnovationGrantLifecycle(clark,now),"recurring-watchlist");
 assert.equal(clark.publishedProgramPoolUsd,undefined);
 assert.equal(clark.finalDeadlineDate,undefined);
 for(const r of [mst,clark]){assert.equal(r.portalAddedDate,"2026-11-30");assert.equal(r.locationEligibility.scope,"institution-only");}
 const s=getInnovationGrantFundingSnapshot(records,now);
 assert.equal(records.length,107);assert.equal(s.openOpportunityCount,41);assert.equal(s.openingSoonCount,0);assert.equal(s.closingSoonCount,9);assert.equal(s.publishedProgramPoolUsd,83659990);
});

test("December 2 discovery and lifecycle corrections use official deadlines and annual cash pools", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.id < 169);
  const byId = (id) => records.find((record) => record.id === id);
  const now = new Date("2026-12-02T14:00:00Z");
  const lifecycle = (id, asOf = now) =>
    getInnovationGrantLifecycle(byId(id), getInnovationGrantPacificAsOfDate(asOf));
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.equal(records.length, 113);
  assert.equal(lifecycle(69), "closed");
  assert.equal(lifecycle(114), "closed");
  assert.equal(byId(114).finalDeadlineDate, "2026-10-16");
  assert.equal(byId(114).finalDeadlineAt, undefined);
  assert.equal(byId(84).lastVerified, "Oct 10, 2026");
  assert.match(byId(84).deadlineTimeZone, /AKST.*daylight time/);
  assert.equal(byId(84).publishedProgramPoolUsd, 200000);
  assert.equal(byId(84).publishedProgramPoolApproximate, true);
  assert.equal(byId(138).publishedProgramPoolUsd, 20000);
  assert.equal(getInnovationGrantFundingSnapshot(records, now).publishedProgramPoolUsd, 83879990);

  for (const id of [163,164,165,166,167,168]) assert.equal(byId(id).portalAddedDate, "2026-12-02");
  assert.equal(byId(163).finalDeadlineDate, "2026-12-18");
  assert.equal(byId(163).finalDeadlineAt, undefined);
  assert.equal(lifecycle(164), "opening-soon");
  assert.match(byId(164).costShareRequirement, /exactly \$30,000, confirm the applicable match/);
  assert.equal(lifecycle(165), "recurring-watchlist");
  const territoryMatches = filterInnovationGrantOpportunities([byId(166), byId(167)], {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location: "PR", status: "all",
  }, now);
  assert.deepEqual(territoryMatches.map((record) => record.id), [166]);
  assert.match(byId(166).eligibility, /Domestic and foreign.*cannot charge indirect costs/);
  assert.match(byId(166).geography, /proposed solution must address education in the U.S./);
  assert.match(byId(167).eligibility, /traditional initial preparation.*alternative certification.*post-baccalaureate/);
  assert.match(byId(167).applicationAccess, /one proposal per institution.*president or provost.*dean or designated/);
  for (const [id, cutoff] of [
    [166, "2026-12-12T04:59:59Z"],
    [167, "2027-02-01T22:00:00Z"],
  ]) {
    assert.equal(byId(id).finalDeadlineAt, cutoff);
    assert.equal(lifecycle(id, new Date(Date.parse(cutoff) - 1000)), "closing-soon");
    assert.equal(lifecycle(id, new Date(cutoff)), "closed");
  }
});

test("December 3 verification retains the archived USDA HSI cutoff", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.id < 169);
  const hsi = records.find((record) => record.id === 108);
  const cutoff = new Date("2026-12-03T22:00:00Z");
  const before = new Date(cutoff.getTime() - 1);
  assert.equal(hsi.lastVerified, "Dec 3, 2026");
  assert.equal(hsi.finalDeadlineAt, cutoff.toISOString().replace(".000Z", "Z"));
  assert.equal(getInnovationGrantLifecycle(hsi, before), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(hsi, cutoff), "closed");
  assert.equal(getInnovationGrantFundingSnapshot(records, before).publishedProgramPoolUsd, 83879990);
  assert.equal(getInnovationGrantFundingSnapshot(records, cutoff).publishedProgramPoolUsd, 53279990);
});

test("December 25 verification advances cleared existing records and retains qualified and archived dates", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate < "2026-12-25");
  const verified = [72, 80, 91, 97, 100, 103, 126, 128, 132, 138, 144, 145, 146, 147, 151, 152, 153, 154, 155, 156, 167, 168, 169, 170, 171, 172, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 190, 191, 192, 193, 194, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211];
  assert.deepEqual(
    records.filter(({ lastVerified }) => lastVerified === INNOVATION_GRANTS_VERIFIED_ON)
      .map(({ id }) => id).sort((a, b) => a - b),
    verified,
  );
  for (const id of [76, 77, 84, 93, 94, 95, 96, 98, 158, 164]) {
    assert.notEqual(records.find((record) => record.id === id).lastVerified, INNOVATION_GRANTS_VERIFIED_ON);
  }
  for (const id of [159, 163]) {
    assert.equal(records.find((record) => record.id === id).lastVerified, "Dec 19, 2026");
  }
  const qualified = records.find((record) => record.id === 158);
  assert.equal(qualified.lastVerified, "Dec 17, 2026");
  assert.match(qualified.sourceNotes, /Review needed:/);
  const suny = records.find((record) => record.id === 164);
  assert.equal(suny.lastVerified, "Dec 22, 2026");
  assert.match(suny.costShareRequirement, /exactly \$30,000, confirm the applicable match/);
  const nursing = records.find(({ id }) => id === 106);
  assert.match(nursing.eligibility, /good standing throughout the grant performance period.*deferred status can apply/);
  assert.match(nursing.deadlineTimeZone, /PDT.*Pacific Time.*precedence/);
  assert.equal(nursing.finalDeadlineAt, undefined);
});

test("December 4 discovery projects current inventory, scoped geography and verified cutoffs", () => {
  const records = getReleasedPublicInnovationGrants()
    .filter(({ portalAddedDate }) => portalAddedDate <= "2026-12-04")
    .map((record) => ([151, 152].includes(record.id) ? { ...record, priorityDeadlineDate: "2026-12-07" } : record));
  const additions = records.filter(({ id }) => id >= 169);
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-04T17:00:00Z"));
  assert.equal(records.length, 118);
  assert.deepEqual(additions.map(({ id }) => id), [169, 170, 171, 172, 173]);
  for (const record of additions) {
    assert.equal(record.portalAddedDate, "2026-12-04");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }

  assert.deepEqual(additions.map((record) => getInnovationGrantLifecycle(record, asOf)),
    ["open-now", "open-now", "open-now", "opening-soon", "closing-soon"]);
  const { openOpportunityCount, closingSoonCount, openingSoonCount, publishedProgramPoolUsd, publishedProgramPoolCount, approximatePoolCount } =
    getInnovationGrantFundingSnapshot(records, asOf);
  assert.deepEqual(
    { openOpportunityCount, closingSoonCount, openingSoonCount, publishedProgramPoolUsd, publishedProgramPoolCount, approximatePoolCount },
    { openOpportunityCount: 46, closingSoonCount: 13, openingSoonCount: 2, publishedProgramPoolUsd: 53_279_990, publishedProgramPoolCount: 5, approximatePoolCount: 2 },
  );

  const regionalOrLocal = additions.filter(({ id }) => id !== 170);
  for (const [location, expectedIds] of [["CA", [169]], ["CT", [173]], ["PR", []], ["CO", []]]) {
    const matches = filterInnovationGrantOpportunities(regionalOrLocal, {
      ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location, status: "all",
    }, asOf);
    assert.deepEqual(matches.map(({ id }) => id), expectedIds);
  }

  const byId = (id) => records.find((record) => record.id === id);
  assert.equal(byId(169).eligibilityBadge, "Organizations serving an eligible state or California segment");
  assert.match(byId(170).applicationAccess, /Officers’ grant, obtain your institution’s signature before submission/);
  assert.match(byId(170).applicationAccess, /full budget, budget justification, the organization’s most recent audited financial statement and its IRS tax-exempt determination letter/);
  assert.match(byId(170).applicationAccess, /Major grant applicants.*initial letter of inquiry without those items or institutional sign-off/);
  assert.match(byId(173).eligibility, /permission from their institution.*teach.*calendar year 2027.*Review grants are exempt/);
  assert.match(byId(173).costShareRequirement, /no compensation for the proposed work.*release time or sabbatical.*complementary work/);
  assert.match(byId(173).costShareRequirement, /Required match not stated.*information about institutional commitments or matches is optional/);
  assert.equal(classifyInnovationGrantCostShare(byId(173)), "not-stated");
  for (const [id, deadline] of [
    [169, "2027-01-16T01:00:00Z"],
    [170, "2027-01-06T20:00:00Z"],
    [173, "2026-12-12T04:59:00Z"],
  ]) {
    assert.equal(byId(id).finalDeadlineAt, deadline);
    const cutoff = new Date(deadline);
    assert.equal(getInnovationGrantLifecycle(byId(id), getInnovationGrantPacificAsOfDate(new Date(cutoff.getTime() - 1))), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(byId(id), getInnovationGrantPacificAsOfDate(cutoff)), "closed");
  }
  for (const [id, lastInstant, nextDay] of [
    [157, "2026-12-05T07:59:59Z", "2026-12-05T08:00:00Z"],
    [171, "2027-02-22T07:59:59Z", "2027-02-22T08:00:00Z"],
  ]) {
    assert.equal(byId(id).finalDeadlineAt, undefined);
    assert.equal(getInnovationGrantLifecycle(byId(id), getInnovationGrantPacificAsOfDate(new Date(lastInstant))), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(byId(id), getInnovationGrantPacificAsOfDate(new Date(nextDay))), "closed");
  }
  assert.equal(getInnovationGrantLifecycle(byId(172), getInnovationGrantPacificAsOfDate(new Date("2027-01-25T08:00:00Z"))), "open-now");
});

test("December 5 archives Sam Houston State and excludes its past pool", () => {
  const records = getReleasedPublicInnovationGrants().filter(({ portalAddedDate }) => portalAddedDate <= "2026-12-05");
  const shsu = records.find(({ id }) => id === 157);
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-05T13:57:57Z"));
  assert.equal(shsu.applicationClosedOn, "2026-12-05");
  assert.equal(shsu.portalAddedDate, "2026-11-25");
  assert.equal(shsu.lastVerified, "Dec 5, 2026");
  assert.match(shsu.applicationAccess, /December 4 application deadline has passed/);
  assert.equal(getInnovationGrantLifecycle(shsu, asOf), "closed");
  assert.equal(getInnovationGrantFundingSnapshot(records, asOf).publishedProgramPoolUsd, 53_219_990);
  assert.equal(getInnovationGrantFundingSnapshot(records, asOf).publishedProgramPoolCount, 4);
  assert.equal(getInnovationGrantFundingSnapshot(records, asOf).openOpportunityCount, 45);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 65);
});

test("December 9 discovery binds new listings, funder cutoffs and the current funding tally", () => {
  const records = getReleasedPublicInnovationGrants().filter(({ portalAddedDate }) => portalAddedDate <= "2026-12-09");
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-09T14:00:00Z"));
  const additions = records.filter(({ portalAddedDate }) => portalAddedDate === "2026-12-09");
  assert.deepEqual(additions.map(({ id }) => id), [174, 175, 176, 177, 178, 179, 180, 181]);
  assert.ok(additions.every((record) => getInnovationGrantLifecycle(record, asOf) === "open-now"));
  assert.equal(new Set(records.map(({ id }) => id)).size, records.length);
  assert.equal(records.length, 126);

  const addedPools = additions.filter(({ publishedProgramPoolUsd }) => publishedProgramPoolUsd !== undefined);
  assert.deepEqual(addedPools.map(({ id, publishedProgramPoolUsd }) => [id, publishedProgramPoolUsd]), [[176, 1_000_000]]);
  const snapshot = getInnovationGrantFundingSnapshot(records, asOf);
  assert.deepEqual(snapshot, {
    publishedProgramPoolUsd: 54_219_990,
    publishedProgramPoolCount: 5,
    approximatePoolCount: 1,
    openOpportunityCount: 53,
    openNowCount: 43,
    closingSoonCount: 10,
    openingSoonCount: 2,
    currentCallsWithoutPublishedPool: 48,
  });

  for (const id of [151, 152]) {
    const record = records.find((item) => item.id === id);
    assert.equal(record.priorityDeadlineDate, "2027-02-08");
    assert.equal(record.finalDeadlineDate, "2027-06-07");
    assert.match(record.deadline, /Next review Feb\. 8, 2027/);
    assert.equal(getInnovationGrantLifecycle(record, asOf), "open-now");
  }

  const tennessee = additions.find(({ id }) => id === 176);
  assert.match(tennessee.eligibility, /president or vice president/);
  assert.match(tennessee.whatItFunds, /reimbursement/i);
  const tulane = additions.find(({ id }) => id === 179);
  assert.equal(tulane.priorityDeadlineDate, "2026-12-30");
  assert.match(tulane.deadline, /December 30, 2026 at 11:59 p\.m\. CST/);
  assert.match(tulane.awardAmount, /\$500.*reimbursement/);
  for (const [id, deadline] of [
    [175, "2027-01-29T23:00:00Z"],
    [176, "2027-03-02T06:00:00Z"],
    [179, "2027-01-23T05:59:00Z"],
    [181, "2027-01-06T20:00:00Z"],
  ]) {
    const record = additions.find((item) => item.id === id);
    assert.equal(record.finalDeadlineAt, deadline);
    const cutoff = new Date(deadline);
    const before = getInnovationGrantPacificAsOfDate(new Date(cutoff.getTime() - 1));
    assert.equal(getInnovationGrantLifecycle(record, before), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, getInnovationGrantPacificAsOfDate(cutoff)), "closed");
  }

  const inequality = additions.find(({ id }) => id === 181);
  assert.match(inequality.eligibility, /ages 5–25 in the United States.*immigrant origins/);
  assert.match(inequality.applicationAccess, /Officers’ grant applicants.*IRS tax-exempt determination letter.*institutional sign-off/);
  assert.notEqual(inequality.officialUrl, records.find(({ id }) => id === 170).officialUrl);

  const tennesseeResults = filterInnovationGrantOpportunities(additions, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location: "TN", status: "all",
  }, asOf);
  assert.deepEqual(tennesseeResults.map(({ id }) => id), [181]);
});


test("December 10 archives the elapsed NSF cycle and renews Kansas", () => {
  const records = getReleasedPublicInnovationGrants().filter(({ portalAddedDate }) => portalAddedDate <= "2026-12-10");
  const ityc = records.find(({ id }) => id === 71);
  const kansasFall = records.find(({ id }) => id === 124);
  const kansasSpring = records.find(({ id }) => id === 182);
  const tulane = records.find(({ id }) => id === 179);
  const before = getInnovationGrantPacificAsOfDate(new Date("2026-12-09T14:00:00Z"));
  const after = getInnovationGrantPacificAsOfDate(new Date("2026-12-10T14:00:00Z"));
  assert.equal(ityc.applicationClosedOn, "2026-12-10");
  assert.equal(ityc.finalDeadlineDate, "2026-12-09");
  assert.equal(ityc.finalDeadlineAt, undefined);
  assert.equal(ityc.portalAddedDate, "2026-08-30");
  assert.equal(ityc.lastVerified, "Dec 10, 2026");
  assert.match(ityc.recurrenceEvidence, /December 8, 2027/);
  assert.match(ityc.applicationAccess, /December 9, 2026 application deadline has passed/);
  assert.equal(getInnovationGrantLifecycle(ityc, before), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(ityc, after), "closed");
  assert.equal(kansasFall.applicationClosedOn, "2026-12-10");
  assert.equal(kansasFall.finalDeadlineDate, undefined);
  assert.equal(kansasFall.portalAddedDate, "2026-10-12");
  assert.equal(kansasFall.applicationUrl, undefined);
  assert.match(kansasFall.applicationAccess, /University of Kansas Teaching Innovation Grants: Spring 2027/);
  assert.equal(getInnovationGrantLifecycle(kansasFall, before), "open-now");
  assert.equal(getInnovationGrantLifecycle(kansasFall, after), "closed");
  assert.equal(kansasSpring.portalAddedDate, "2026-12-10");
  assert.equal(kansasSpring.priorityDeadlineDate, "2027-02-08");
  assert.equal(kansasSpring.finalDeadlineDate, undefined);
  assert.equal(kansasSpring.finalDeadlineAt, undefined);
  assert.equal(kansasSpring.locationEligibility.scope, "institution-only");
  assert.match(kansasSpring.applicationAccess, /Sign in with an institutional account/);
  assert.match(kansasSpring.eligibility, /Lawrence.*Edwards/);
  assert.equal(kansasSpring.publishedProgramPoolUsd, undefined);
  assert.equal(getInnovationGrantLifecycle(kansasSpring, after), "open-now");
  assert.equal(getInnovationGrantLifecycle(kansasSpring, new Date("2027-02-09T18:00:00Z")), "open-now");
  assert.match(tulane.eligibility, /Service Learning activities, TIDES courses and Honors Colloquium courses/);
  assert.match(tulane.qualifiers.join(" "), /Guest-speaker grants require an in-class meeting/);
  assert.doesNotMatch(tulane.qualifiers.join(" "), /The funded activity must include a class session/);
  assert.equal(INNOVATION_GRANTS_FULL_SEARCH_DATE, "Dec 25, 2026");
  assert.equal(records.length, 127);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, after) === "closed").length, 67);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, after), {
    publishedProgramPoolUsd: 54_219_990,
    publishedProgramPoolCount: 5,
    approximatePoolCount: 1,
    openOpportunityCount: 52,
    openNowCount: 43,
    closingSoonCount: 9,
    openingSoonCount: 2,
    currentCallsWithoutPublishedPool: 47,
  });
});


function getDecember15PublicInnovationGrants() {
  // Preserve Case Western's watchlist lifecycle as it appeared before the named 2027 dates.
  return getReleasedPublicInnovationGrants()
    .filter(({ portalAddedDate }) => portalAddedDate < "2026-12-16")
    .map((record) => record.id === 185 ? {
      ...record,
      applicationStatus: "recurring-watchlist",
      finalDeadlineDate: undefined,
      openDate: undefined,
    } : record);
}

test("December 11 discovery separates funding, an announced cycle and an elapsed deadline", () => {
  const records = getDecember15PublicInnovationGrants().filter(({ portalAddedDate }) => portalAddedDate < "2026-12-14");
  const byId = (id) => records.find((record) => record.id === id);
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-11T16:49:47Z"));
  const [queensland, princeton, caseWestern] = [183, 184, 185].map(byId);
  for (const record of [queensland, princeton, caseWestern]) {
    assert.equal(record.portalAddedDate, "2026-12-11");
    assert.equal(record.locationEligibility.scope, "institution-only");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  assert.equal(queensland.finalDeadlineAt, "2027-02-19T07:00:00Z");
  assert.match(queensland.awardAmount, /AUD 1 million/);
  assert.equal(getInnovationGrantLifecycle(queensland, asOf), "open-now");
  assert.equal(princeton.finalDeadlineAt, "2027-01-30T04:59:00Z");
  assert.equal(getInnovationGrantLifecycle(princeton, asOf), "open-now");
  assert.equal(caseWestern.finalDeadlineDate, undefined);
  assert.equal(getInnovationGrantLifecycle(caseWestern, asOf), "recurring-watchlist");

  const missouri = byId(161);
  assert.equal(missouri.portalAddedDate, "2026-11-30");
  assert.equal(missouri.applicationUrl, undefined);
  assert.equal(missouri.finalDeadlineAt, "2026-12-11T05:59:00Z");
  assert.equal(getInnovationGrantLifecycle(missouri, asOf), "closed");
  assert.equal(getInnovationGrantLifecycle(byId(166), asOf), "closing-soon");
  assert.equal(records.length, 130);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 68);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "recurring-watchlist").length, 7);
  const snapshot = getInnovationGrantFundingSnapshot(records, asOf);
  assert.equal(snapshot.openOpportunityCount, 53);
  assert.equal(snapshot.openingSoonCount, 2);
  assert.equal(snapshot.publishedProgramPoolUsd, 54_069_990);
  assert.equal(snapshot.publishedProgramPoolCount, 4);
});


test("December 12 archives the two IES calls and Connecticut OER after their Eastern deadlines", () => {
  const records = getDecember15PublicInnovationGrants().filter(({ portalAddedDate }) => portalAddedDate < "2026-12-14");
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-12T14:00:00Z"));
  for (const id of [148, 166, 173]) {
    const record = records.find((item) => item.id === id);
    const before = getInnovationGrantPacificAsOfDate(new Date(Date.parse(record.finalDeadlineAt) - 1));
    assert.equal(getInnovationGrantLifecycle(record, before), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, asOf), "closed");
    assert.equal(record.applicationUrl, undefined);
    assert.match(record.applicationAccess, /closed/i);
  }
  const snapshot = getInnovationGrantFundingSnapshot(records, asOf);
  assert.equal(records.length, 130);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 71);
  assert.equal(snapshot.openOpportunityCount, 50);
  assert.equal(snapshot.closingSoonCount, 5);
  assert.equal(snapshot.openingSoonCount, 2);
  assert.equal(snapshot.publishedProgramPoolUsd, 54_069_990);
  assert.equal(snapshot.publishedProgramPoolCount, 4);
});

test("December 14 discovery adds six institution-specific listings without changing the funding pool", () => {
  const records = getDecember15PublicInnovationGrants();
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-14T14:00:00Z"));
  const additions = records.filter(({ portalAddedDate }) => portalAddedDate === "2026-12-14");
  assert.deepEqual(additions.map(({ id }) => id), [186, 187, 188, 189, 190, 191]);
  assert.deepEqual(additions.map((record) => getInnovationGrantLifecycle(record, asOf)),
    ["open-now", "open-now", "open-now", "recurring-watchlist", "open-now", "opening-soon"]);
  for (const record of additions) {
    assert.equal(record.locationEligibility.scope, "institution-only");
    assert.ok(["Dec 15, 2026", "Dec 16, 2026", "Dec 17, 2026", "Dec 18, 2026", "Dec 19, 2026", "Dec 20, 2026", "Dec 21, 2026", "Dec 22, 2026", "Dec 23, 2026", "Dec 24, 2026", "Dec 25, 2026", "Dec 26, 2026"].includes(record.lastVerified));
    assert.equal(record.publishedProgramPoolUsd, undefined);
    assert.match(record.officialUrl, /^https:\/\//);
    assert.match(record.applicationUrl, /^https:\/\//);
  }
  const [, wpi, tufts, washington, , stanford] = additions;
  assert.deepEqual(additions.map(({ finalDeadlineDate }) => finalDeadlineDate),
    ["2027-03-15", "2027-02-08", "2027-01-04", undefined, "2027-03-08", "2027-01-29"]);
  assert.equal(tufts.finalDeadlineAt, undefined);
  assert.match(washington.announcementWindow, /January–March 2027 application window with exact dates pending/);
  assert.equal(stanford.openDate, undefined);
  assert.equal(stanford.finalDeadlineAt, undefined);
  assert.equal(stanford.priorityDeadlineDate, undefined);
  assert.match(stanford.deadline, /January 29, 2027 for the winter round\. Later rounds close April 23, July 26 and October 15\./);
  assert.deepEqual(sortInnovationGrantOpportunities([wpi, stanford], "deadline", asOf).map(({ id }) => id), [191, 187]);
  assert.equal(getInnovationGrantLifecycle(stanford, getInnovationGrantPacificAsOfDate(new Date("2027-01-29T23:00:00Z"))), "opening-soon");
  assert.equal(getInnovationGrantLifecycle(stanford, getInnovationGrantPacificAsOfDate(new Date("2027-01-30T08:00:00Z"))), "closed");
  assert.notEqual(stanford.officialUrl, records.find(({ id }) => id === 160).officialUrl);
  assert.equal(records.length, 136);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 71);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "recurring-watchlist").length, 8);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 54_069_990,
    publishedProgramPoolCount: 4,
    approximatePoolCount: 1,
    openOpportunityCount: 54,
    openNowCount: 49,
    closingSoonCount: 5,
    openingSoonCount: 3,
    currentCallsWithoutPublishedPool: 50,
  });
});

test("December 15 archives the elapsed nursing round and honors the verified exact cutoffs", () => {
  const records = getDecember15PublicInnovationGrants();
  const byId = (id) => records.find((record) => record.id === id);
  const previousDay = getInnovationGrantPacificAsOfDate(new Date("2026-12-14T14:00:00Z"));
  const today = getInnovationGrantPacificAsOfDate(new Date("2026-12-15T14:00:00Z"));
  assert.equal(getInnovationGrantLifecycle(byId(106), previousDay), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(byId(106), today), "closed");
  assert.equal(byId(106).lastVerified, "Nov 6, 2026");
  assert.equal(records.length, 136);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "closed").length, 72);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, today) === "recurring-watchlist").length, 8);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, today), {
    publishedProgramPoolUsd: 1_220_000,
    publishedProgramPoolCount: 3,
    approximatePoolCount: 1,
    openOpportunityCount: 53,
    openNowCount: 49,
    closingSoonCount: 4,
    openingSoonCount: 3,
    currentCallsWithoutPublishedPool: 50,
  });

  const wakeForestCutoff = new Date("2026-12-15T22:00:00Z");
  assert.equal(getInnovationGrantLifecycle(byId(133), new Date(wakeForestCutoff.getTime() - 1)), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(byId(133), wakeForestCutoff), "closed");
  assert.equal(getInnovationGrantFundingSnapshot(records, wakeForestCutoff).openOpportunityCount, 52);

  const ubc = byId(168);
  const ubcCutoff = "2027-01-14T22:00:00Z";
  assert.equal(ubc.finalDeadlineAt, ubcCutoff);
  assert.match(ubc.deadline, /3:00 p\.m\. Vancouver time/);
  assert.match(ubc.deadlineTimeZone, /UTC−07:00.*MST/);
  assert.equal(getInnovationGrantLifecycle(ubc, new Date(Date.parse(ubcCutoff) - 1)), "closing-soon");
  assert.equal(getInnovationGrantLifecycle(ubc, new Date(ubcCutoff)), "closed");
});

test("December 16 separates open, opening, watchlist and archived opportunities and totals current pools", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-12-16");
  const byId = (id) => records.find((record) => record.id === id);
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-16T14:00:00Z"));
  const additions = records.filter(({ portalAddedDate }) => portalAddedDate === "2026-12-16");
  assert.deepEqual(additions.map(({ id }) => id), [192, 193, 194, 195, 196]);
  assert.deepEqual(additions.map((record) => getInnovationGrantLifecycle(record, asOf)),
    ["open-now", "open-now", "open-now", "recurring-watchlist", "open-now"]);
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope),
    ["institution-only", "institution-only", "institution-only", "institution-only", "nationwide"]);
  assert.equal(byId(196).locationEligibility.includesTerritories, false);
  assert.equal(byId(196).publishedProgramPoolUsd, undefined);
  assert.equal(byId(192).publishedProgramPoolUsd, 50_000);
  for (const [id, cutoff] of [[192, "2027-01-09T01:00:00Z"], [196, "2027-01-01T07:59:00Z"]]) {
    const record = byId(id);
    const before = getInnovationGrantPacificAsOfDate(new Date(Date.parse(cutoff) - 1));
    const atCutoff = getInnovationGrantPacificAsOfDate(new Date(cutoff));
    assert.equal(record.finalDeadlineAt, cutoff);
    assert.equal(getInnovationGrantLifecycle(record, before), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, atCutoff), "closed");
  }
  assert.equal(byId(194).finalDeadlineAt, undefined);
  assert.match(byId(194).deadline, /Time zone not stated/);

  const caseWestern = byId(185);
  assert.equal(caseWestern.portalAddedDate, "2026-12-11");
  assert.equal(caseWestern.openDate, "2027-02-01");
  assert.equal(caseWestern.finalDeadlineDate, "2027-04-30");
  assert.equal(caseWestern.applicationUrl, caseWestern.officialUrl);
  assert.equal(getInnovationGrantLifecycle(caseWestern, asOf), "opening-soon");
  assert.equal(getInnovationGrantLifecycle(caseWestern, getInnovationGrantPacificAsOfDate(new Date("2027-02-01T14:00:00Z"))), "open-now");
  for (const id of [101, 133]) assert.equal(getInnovationGrantLifecycle(byId(id), asOf), "closed");
  assert.match(byId(76).applicationAccess, /Confirm that MHEC is accepting proposals/);
  assert.match(byId(97).deadline, /three weeks.*January 15, 2027/);

  assert.equal(records.length, 141);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "closed").length, 74);
  assert.equal(records.filter((record) => getInnovationGrantLifecycle(record, asOf) === "recurring-watchlist").length, 8);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 1_270_000,
    publishedProgramPoolCount: 4,
    approximatePoolCount: 1,
    openOpportunityCount: 55,
    openNowCount: 52,
    closingSoonCount: 3,
    openingSoonCount: 4,
    currentCallsWithoutPublishedPool: 51,
  });
});

test("December 17 Pacific rollover moves the three December 31 deadlines to closing soon", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-12-17");
  const previous = getInnovationGrantPacificAsOfDate(new Date("2026-12-16T14:00:00Z"));
  const today = getInnovationGrantPacificAsOfDate(new Date("2026-12-17T14:00:00Z"));
  for (const id of [80, 103, 196]) {
    const record = records.find((item) => item.id === id);
    assert.equal(getInnovationGrantLifecycle(record, previous), "open-now");
    assert.equal(getInnovationGrantLifecycle(record, today), "closing-soon");
  }
  assert.equal(records.length, 141);
  const snapshot = getInnovationGrantFundingSnapshot(records, today);
  assert.equal(snapshot.openOpportunityCount, 55);
  assert.equal(snapshot.closingSoonCount, 6);
  assert.equal(snapshot.openingSoonCount, 4);
  assert.equal(snapshot.publishedProgramPoolUsd, 1_270_000);
  assert.equal(snapshot.publishedProgramPoolCount, 4);
  assert.equal(snapshot.approximatePoolCount, 1);
});

test("December 18 discovery adds two open listings without counting per-award or cross-round funding", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-12-18");
  const additions = records.filter((record) => record.portalAddedDate === "2026-12-18");
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-18T14:00:00Z"));
  assert.deepEqual(additions.map((record) => record.id), [197, 198]);
  assert.deepEqual(additions.map((record) => record.locationEligibility.scope), ["institution-only", "nationwide"]);
  const accelPhd = additions.find((record) => record.id === 198);
  assert.equal(accelPhd.locationEligibility.includesTerritories, true);
  assert.equal(getInnovationGrantPerAwardCeilingUsd(accelPhd.awardAmount), 6_000_000);
  assert.deepEqual(filterInnovationGrantOpportunities(additions, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
    location: "PR",
  }, asOf).map((record) => record.id), [198]);
  for (const record of additions) {
    assert.equal(record.lastVerified, INNOVATION_GRANTS_VERIFIED_ON);
    assert.equal(getInnovationGrantLifecycle(record, asOf), "open-now");
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
  assert.equal(records.length, 143);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 1_270_000,
    publishedProgramPoolCount: 4,
    approximatePoolCount: 1,
    openOpportunityCount: 57,
    openNowCount: 51,
    closingSoonCount: 6,
    openingSoonCount: 4,
    currentCallsWithoutPublishedPool: 53,
  });
});

test("December 21 discovery lists six opportunities and counts only current program pools", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-12-21");
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-21T14:20:00Z"));
  const additions = records.filter((record) => record.portalAddedDate === "2026-12-21");
  assert.deepEqual(additions.map(({ id }) => id), [199, 200, 201, 202, 203, 204]);
  assert.deepEqual(additions.map((record) => getInnovationGrantLifecycle(record, asOf)),
    ["open-now", "open-now", "open-now", "open-now", "opening-soon", "open-now"]);
  assert(additions.every((record) => record.lastVerified === INNOVATION_GRANTS_VERIFIED_ON));
  const [pathmaker, lifeSciences, pathways, scc7, kauffman, bath] = additions;
  assert.equal(pathmaker.priorityDeadlineDate, "2027-01-08");
  assert.equal(pathmaker.finalDeadlineDate, "2027-04-16");
  assert.equal(lifeSciences.finalDeadlineAt, "2027-01-28T22:00:00Z");
  assert.equal(pathways.finalDeadlineDate, "2027-01-11");
  assert.equal(scc7.finalDeadlineAt, "2027-02-13T04:59:00Z");
  assert.equal(scc7.publishedProgramPoolUsd, 65_000_000);
  assert.equal(scc7.publishedProgramPoolApproximate, true);
  assert.match(scc7.eligibility, /public or state-controlled community college.*Tribally Controlled College or University/);
  assert.match(scc7.eligibility, /NCES.*highest degree/);
  assert.match(lifeSciences.eligibility, /public and private nonprofit higher-education institutions and nonprofit training organizations/);
  assert.equal(kauffman.openDate, "2027-01-05");
  assert.equal(bath.locationEligibility.scope, "institution-only");
  assert.deepEqual(additions.filter((record) => record !== scc7).map((record) => record.publishedProgramPoolUsd),
    [undefined, undefined, undefined, undefined, undefined]);
  const localMatches = (location) => filterInnovationGrantOpportunities(additions, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS, location,
  }, asOf).map(({ id }) => id).sort((a, b) => a - b);
  assert.deepEqual(localMatches("MA"), [199, 200, 202]);
  assert.deepEqual(localMatches("PA"), [201, 202]);
  assert.deepEqual(localMatches("MO"), [203]);
  assert.deepEqual(localMatches("PR"), [202]);
  assert.deepEqual(localMatches("DC"), [202]);
  for (const jurisdiction of ["CO", "IA", "MS", "MO", "RI", "TN", "TX"]) {
    assert(!localMatches(jurisdiction).includes(202));
  }
  assert.equal(records.length, 149);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 66_270_000,
    publishedProgramPoolCount: 5,
    approximatePoolCount: 2,
    openOpportunityCount: 60,
    openNowCount: 54,
    closingSoonCount: 6,
    openingSoonCount: 5,
    currentCallsWithoutPublishedPool: 55,
  });
});

test("December 22 daily verification clarifies three official sources without adding a funding pool", () => {
  const records = getReleasedPublicInnovationGrants();
  const cincinnati = records.find((record) => record.id === 177);
  const southCarolina = records.find((record) => record.id === 196);
  const pennsylvania = records.find((record) => record.id === 201);
  assert.match(cincinnati.sourceNotes, /due December 31, 2027.*final report/);
  assert.match(southCarolina.sourceNotes, /named application.*anchor and seed grant options/);
  assert.match(southCarolina.sourceNotes, /postdoctoral position.*not stated separately/);
  assert.match(pennsylvania.sourceNotes, /current budget instructions in the RFA and template.*per-institution ceiling/);
  for (const record of [cincinnati, southCarolina, pennsylvania]) {
    assert.equal(record.lastVerified, INNOVATION_GRANTS_VERIFIED_ON);
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
});

test("December 23 discovery adds seven grants and only the Project POWER pool", () => {
  const records = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate <= "2026-12-23");
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-23T14:00:00Z"));
  const additions = records.filter((record) => record.portalAddedDate === "2026-12-23");
  assert.deepEqual(additions.map(({ id }) => id), [205, 206, 207, 208, 209, 210, 211]);
  for (const record of additions) {
    assert.equal(record.lastVerified, INNOVATION_GRANTS_VERIFIED_ON);
    assert.equal(getInnovationGrantLifecycle(record, asOf), "open-now");
  }

  const [upwardBound, , allstate, , , sanFrancisco, power] = additions;
  assert.match(upwardBound.sourceNotes, /if Congress funds the competition/);
  assert.match(allstate.applicationUrl, /^https:\/\/www\.surveymonkey\.com\//);
  assert.equal(sanFrancisco.locationEligibility.scope, "institution-only");
  assert.equal(sanFrancisco.finalDeadlineAt, undefined);
  assert.match(additions.find((record) => record.id === 209).geography, /territories and abroad.*U\.S\. education systems/);
  assert.match(additions.find((record) => record.id === 208).geography, /territories and abroad.*U\.S\. education systems/);
  assert.equal(power.publishedProgramPoolUsd, 5_000_000);
  assert.equal(power.publishedProgramPoolApproximate, true);
  assert(additions.filter((record) => record !== power).every(({ publishedProgramPoolUsd }) => publishedProgramPoolUsd === undefined));

  for (const [id, cutoff] of [
    [205, "2027-02-02T04:59:59Z"],
    [206, "2027-02-20T01:00:00Z"],
    [207, "2027-02-18T01:00:00Z"],
    [208, "2027-03-05T04:59:59Z"],
    [209, "2027-03-05T04:59:59Z"],
    [211, "2027-03-31T19:00:00Z"],
  ]) {
    const record = additions.find((entry) => entry.id === id);
    assert.equal(record.finalDeadlineAt, cutoff);
    assert.equal(getInnovationGrantLifecycle(record, getInnovationGrantPacificAsOfDate(new Date(Date.parse(cutoff) - 1))), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, getInnovationGrantPacificAsOfDate(new Date(cutoff))), "closed");
  }

  assert.deepEqual(filterInnovationGrantOpportunities(additions, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
    location: "PR",
  }, asOf).map(({ id }) => id).sort((a, b) => a - b), [205, 208, 209, 211]);
  assert.equal(records.length, 156);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 71_270_000,
    publishedProgramPoolCount: 6,
    approximatePoolCount: 3,
    openOpportunityCount: 67,
    openNowCount: 59,
    closingSoonCount: 8,
    openingSoonCount: 5,
    currentCallsWithoutPublishedPool: 61,
  });
});

test("December 23 cost-share filters classify every new listing", () => {
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-23T14:00:00Z"));
  const additions = getReleasedPublicInnovationGrants().filter((record) => record.portalAddedDate === "2026-12-23");
  assert.deepEqual(additions.map((record) => [record.id, classifyInnovationGrantCostShare(record)]), [
    [205, "not-required"],
    [206, "required"],
    [207, "not-stated"],
    [208, "not-required"],
    [209, "not-required"],
    [210, "not-stated"],
    [211, "required"],
  ]);

  for (const [costShare, expectedIds] of [
    ["required", [206, 211]],
    ["not-required", [205, 208, 209]],
    ["not-stated", [207, 210]],
  ]) {
    const records = filterInnovationGrantOpportunities(additions, {
      ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
      costShare,
    }, asOf);
    assert.deepEqual(records.map(({ id }) => id).sort((a, b) => a - b), expectedIds);
  }
});

test("December 24 applies current funder guidance and preserves first-public dates and funding scope", () => {
  const records = getReleasedPublicInnovationGrants();
  const pennsylvania = records.find(({ id }) => id === 201);
  const allstate = records.find(({ id }) => id === 207);
  assert.equal(pennsylvania.portalAddedDate, "2026-12-21");
  assert.match(pennsylvania.sourceNotes, /priority to parenting students in their senior year or in the final year or semester of their program/);
  assert.match(pennsylvania.sourceNotes, /available across the institution, regardless of major/);
  assert.equal(allstate.portalAddedDate, "2026-12-23");
  assert.equal(allstate.openDate, "2026-11-09");
  assert.equal(allstate.announcementWindow, "Applications opened November 9, 2026.");
  assert.match(allstate.sourceNotes, /^Applications opened November 9, 2026\./);
  assert.match(allstate.sourceNotes, /Service-learning initiatives.*are ineligible/);
  for (const record of [pennsylvania, allstate]) {
    assert.equal(record.lastVerified, INNOVATION_GRANTS_VERIFIED_ON);
    assert.equal(record.publishedProgramPoolUsd, undefined);
  }
});

test("December 25 discovery preserves exact cutoffs, eligibility filters and qualified cash pools", () => {
  const records = getReleasedPublicInnovationGrants();
  const before = getInnovationGrantPacificAsOfDate(new Date("2026-12-24T14:00:00Z"));
  const asOf = getInnovationGrantPacificAsOfDate(new Date("2026-12-25T14:00:00Z"));
  const additions = records.filter(({ portalAddedDate }) => portalAddedDate === "2026-12-25");
  assert.equal(records.length, 164);
  assert(!releasedInnovationGrants.some(({ id }) => id === 213 || id === 217));
  assert.deepEqual(additions.map(({ id }) => id), [212, 214, 215, 216, 218, 219, 220, 221]);
  assert(additions.every(({ lastVerified }) => lastVerified === INNOVATION_GRANTS_VERIFIED_ON));
  for (const id of [192, 199]) {
    const record = records.find((entry) => entry.id === id);
    assert.equal(getInnovationGrantLifecycle(record, before), "open-now");
    assert.equal(getInnovationGrantLifecycle(record, asOf), "closing-soon");
  }
  for (const [id, cutoff] of [
    [212, "2027-01-30T05:55:00Z"],
    [214, "2027-01-13T16:00:00Z"],
    [218, "2027-01-22T21:00:00Z"],
    [219, "2027-01-29T22:00:00Z"],
    [220, "2027-01-09T04:59:00Z"],
    [221, "2027-05-04T03:59:00Z"],
  ]) {
    const record = additions.find((entry) => entry.id === id);
    assert.equal(record.finalDeadlineAt, cutoff);
    assert.equal(getInnovationGrantLifecycle(record, getInnovationGrantPacificAsOfDate(new Date(Date.parse(cutoff) - 1))), "closing-soon");
    assert.equal(getInnovationGrantLifecycle(record, getInnovationGrantPacificAsOfDate(new Date(cutoff))), "closed");
  }

  const eit = additions.find(({ id }) => id === 214);
  const incubator = additions.find(({ id }) => id === 215);
  assert.match(eit.geography, /Horizon Europe-eligible countries/);
  assert.match(eit.eligibility, /at least five funded partners.*at least three higher education institutions/);
  assert.match(eit.eligibility, /at least two faculties.*At least two partners must be businesses/);
  assert.match(eit.applicationAccess, /Each funded partner must register for an EU Participant Identification Code/);
  assert.equal(getInnovationGrantLifecycle(incubator, asOf), "opening-soon");
  assert.equal(getInnovationGrantLifecycle(incubator,
    getInnovationGrantPacificAsOfDate(new Date("2027-01-25T14:00:00Z"))), "open-now");
  const selected = (filters) => filterInnovationGrantOpportunities(additions, {
    ...DEFAULT_INNOVATION_GRANT_DIRECTORY_FILTERS,
    ...filters,
  }, asOf).map(({ id }) => id).sort((a, b) => a - b);
  assert(selected({}).includes(214));
  assert.deepEqual(selected({ location: "IL" }), [212]);
  assert.deepEqual(selected({ location: "MA" }), [219, 220, 221]);
  assert.deepEqual(selected({ location: "MA", costShare: "required" }), [219]);
  assert.deepEqual(selected({ location: "MA", costShare: "not-required" }), [220, 221]);
  assert.deepEqual(selected({ location: "PR" }), []);
  assert.deepEqual(additions.filter(({ publishedProgramPoolUsd }) => publishedProgramPoolUsd !== undefined)
    .map(({ id, publishedProgramPoolUsd, publishedProgramPoolApproximate }) =>
      [id, publishedProgramPoolUsd, publishedProgramPoolApproximate]),
  [[212, 2_400_000, true], [221, 10_937_500, true]]);
  assert.deepEqual(getInnovationGrantFundingSnapshot(records, asOf), {
    publishedProgramPoolUsd: 84_607_500,
    publishedProgramPoolCount: 8,
    approximatePoolCount: 5,
    openOpportunityCount: 74,
    openNowCount: 62,
    closingSoonCount: 12,
    openingSoonCount: 6,
    currentCallsWithoutPublishedPool: 66,
  });
});
