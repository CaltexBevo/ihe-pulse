import type { InnovationGrantAsOf } from "../innovation-grants-shared";
import "server-only";

import {
  getInnovationGrantFundingSnapshot,
  getInnovationGrantPacificAsOfDate,
  innovationGrants,
} from "./innovation-grants";
import type {
  InnovationGrantLocationEligibility,
  InnovationGrantOpportunity,
} from "../innovation-grants-shared";

/**
 * Launch holds are a release boundary, not inventory classifications. The
 * canonical records stay in innovation-grants.ts for local research and later
 * review, while this server-only projection keeps them out of public payloads.
 * Keep this module imported only from server components; client components
 * receive its already-filtered return value as their narrow route prop.
 */
export const INNOVATION_GRANTS_LAUNCH_HELD_IDS = [
  48, 56, 57, 58, 60, 66, 70, 74,
] as const;

const launchHeldIds = new Set<number>(INNOVATION_GRANTS_LAUNCH_HELD_IDS);

const nationwide = (includesTerritories = false): InnovationGrantLocationEligibility => ({
  scope: "nationwide",
  includesTerritories,
});

/**
 * Structured only from the geography evidence already retained on each cleared
 * public record. This projection is intentionally exhaustive: a newly cleared
 * record cannot enter a location-filtered public payload until it is classified.
 */
const LOCATION_ELIGIBILITY_BY_ID: Readonly<Record<number, InnovationGrantLocationEligibility>> = {
  38: { scope: "institution-only" },
  42: nationwide(),
  43: { scope: "state-or-territory", jurisdictions: ["OR"] },
  44: nationwide(),
  51: nationwide(),
  52: { scope: "state-or-territory", jurisdictions: ["TX"] },
  53: nationwide(),
  54: { scope: "state-or-territory", jurisdictions: ["IL"] },
  55: { scope: "state-or-territory", jurisdictions: ["IL"] },
  59: { scope: "state-or-territory", jurisdictions: ["CA"] },
  61: nationwide(),
  62: nationwide(),
  63: nationwide(),
  64: nationwide(),
  65: nationwide(),
  67: nationwide(),
  68: { scope: "state-or-territory", jurisdictions: ["NJ"] },
  69: nationwide(),
  71: nationwide(),
  72: nationwide(),
  73: nationwide(),
  75: nationwide(),
  76: {
    scope: "regional",
    jurisdictions: ["IL", "IN", "IA", "KS", "MI", "MN", "MO", "NE", "ND", "OH", "WI"],
  },
  77: nationwide(),
  78: nationwide(),
  79: nationwide(),
  80: nationwide(),
  81: nationwide(),
  82: { scope: "unresolved" },
  83: nationwide(),
  84: { scope: "state-or-territory", jurisdictions: ["AK"] },
  85: { scope: "institution-only" },
  86: nationwide(),
  87: nationwide(),
  88: nationwide(true),
  89: { scope: "state-or-territory", jurisdictions: ["TX"] },
  90: { scope: "state-or-territory", jurisdictions: ["CA"] },
  91: nationwide(),
  92: nationwide(),
  93: nationwide(),
  94: nationwide(),
  95: nationwide(),
  96: nationwide(),
  97: nationwide(),
  98: nationwide(),
  // Future IBM call geography is unannounced, not inherited from the 2026 call.
  99: { scope: "unresolved" },
  100: nationwide(),
  101: nationwide(true),
  102: nationwide(true),
  103: nationwide(),
  104: { scope: "institution-only" },
  105: { scope: "institution-only" },
  106: { scope: "state-or-territory", jurisdictions: ["CA"] },
  107: { scope: "unresolved" },
  108: nationwide(),
  110: { scope: "state-or-territory", jurisdictions: ["WV"] },
  111: { scope: "state-or-territory", jurisdictions: ["NJ"] },
  112: { scope: "state-or-territory", jurisdictions: ["IA"] },
  113: { scope: "institution-only" },
  114: { scope: "institution-only" },
  115: { scope: "institution-only" },
  116: { scope: "institution-only" },
  117: nationwide(),
  118: { scope: "institution-only" },
  119: { scope: "state-or-territory", jurisdictions: ["NC"] },
  120: { scope: "regional", jurisdictions: ["MN", "ND", "SD"] },
  121: { scope: "institution-only" },
  122: { scope: "institution-only" },
  123: { scope: "institution-only" },
  124: { scope: "institution-only" },
  125: { scope: "institution-only" },
  126: { scope: "nationwide", includesTerritories: false },
  127: { scope: "institution-only" },
  128: nationwide(),
  129: { scope: "institution-only" },
  130: { scope: "state-or-territory", jurisdictions: ["TX"] },
  131: { scope: "state-or-territory", jurisdictions: ["CA"] },
  132: { scope: "institution-only" },
  133: nationwide(),
  134: nationwide(),
  135: nationwide(),
  136: { scope: "state-or-territory", jurisdictions: ["CA"] },
  137: { scope: "institution-only" },
  138: { scope: "institution-only" },
  140: { scope: "institution-only" },
  141: { scope: "institution-only" },
  142: nationwide(),
  143: { scope: "institution-only" },
  144: { scope: "institution-only" },
  145: { scope: "institution-only" },
  146: { scope: "institution-only" },
  147: nationwide(),
  148: nationwide(),
  149: { scope: "institution-only" },
  150: { scope: "state-or-territory", jurisdictions: ["IA"] },
  151: { scope: "institution-only" },
  152: { scope: "institution-only" },
  153: { scope: "institution-only" },
  154: { scope: "institution-only" },
  155: { scope: "institution-only" },
  156: { scope: "institution-only" },
  157: { scope: "institution-only" },
  158: { scope: "institution-only" },
  159: { scope: "institution-only" },
  160: { scope: "institution-only" },
  161: { scope: "institution-only" },
  162: { scope: "institution-only" },
  163: { scope: "institution-only" },
  164: { scope: "institution-only" },
  165: { scope: "institution-only" },
  166: nationwide(true),
  167: nationwide(),
  168: { scope: "institution-only" },
  169: { scope: "regional", jurisdictions: ["CA", "IL", "MN", "OR", "TX", "WA"] },
  170: nationwide(),
  171: { scope: "institution-only" },
  172: { scope: "institution-only" },
  173: { scope: "state-or-territory", jurisdictions: ["CT"] },
  174: { scope: "institution-only" },
  175: { scope: "institution-only" },
  176: { scope: "institution-only" },
  177: { scope: "institution-only" },
  178: { scope: "institution-only" },
  179: { scope: "institution-only" },
  180: { scope: "institution-only" },
  181: nationwide(),
  182: { scope: "institution-only" },
  183: { scope: "institution-only" },
  184: { scope: "institution-only" },
  185: { scope: "institution-only" },
  186: { scope: "institution-only" },
  187: { scope: "institution-only" },
  188: { scope: "institution-only" },
  189: { scope: "institution-only" },
  190: { scope: "institution-only" },
  191: { scope: "institution-only" },
  192: { scope: "institution-only" },
  193: { scope: "institution-only" },
  194: { scope: "institution-only" },
  195: { scope: "institution-only" },
  196: { scope: "nationwide", includesTerritories: false },
  197: { scope: "institution-only" },
  198: { scope: "nationwide", includesTerritories: true },
  199: { scope: "state-or-territory", jurisdictions: ["MA"] },
  200: { scope: "state-or-territory", jurisdictions: ["MA"] },
  201: { scope: "state-or-territory", jurisdictions: ["PA"] },
  202: { scope: "regional", jurisdictions: ["AK","AL","AR","AZ","CA","CT","DC","DE","FL","GA","HI","ID","IL","IN","KS","KY","LA","MA","MD","ME","MI","MN","MT","NC","ND","NE","NH","NJ","NM","NV","NY","OH","OK","OR","PA","PR","SC","SD","UT","VA","VT","WA","WI","WV","WY"] },
  203: { scope: "regional", jurisdictions: ["KS","MO"] },
  204: { scope: "institution-only" },
  205: { scope: "nationwide", includesTerritories: true },
  206: { scope: "institution-only" },
  207: { scope: "nationwide", includesTerritories: false },
  208: { scope: "nationwide", includesTerritories: true },
  209: { scope: "nationwide", includesTerritories: true },
  210: { scope: "institution-only" },
  211: { scope: "nationwide", includesTerritories: true },
  212: { scope: "state-or-territory", jurisdictions: ["IL"] },
  214: { scope: "unresolved" },
  215: { scope: "institution-only" },
  216: { scope: "institution-only" },
  218: { scope: "institution-only" },
  219: { scope: "state-or-territory", jurisdictions: ["MA"] },
  220: { scope: "state-or-territory", jurisdictions: ["MA"] },
  221: { scope: "state-or-territory", jurisdictions: ["MA"] },
};

export function getPublicInnovationGrants(): InnovationGrantOpportunity[] {
  return innovationGrants
    .filter(
      (opportunity) =>
        opportunity.scopeDisposition === "included" && !launchHeldIds.has(opportunity.id),
    )
    .map((opportunity) => {
      const locationEligibility = LOCATION_ELIGIBILITY_BY_ID[opportunity.id];
      if (!locationEligibility) {
        throw new Error(`Missing public location eligibility for grant ${opportunity.id}.`);
      }
      return { ...opportunity, locationEligibility };
    });
}

export function getPublicInnovationGrantAsOfDate(): InnovationGrantAsOf {
  return getInnovationGrantPacificAsOfDate(new Date());
}

export function getPublicInnovationGrantFundingSnapshot(asOf: InnovationGrantAsOf = getPublicInnovationGrantAsOfDate()) {
  return getInnovationGrantFundingSnapshot(getPublicInnovationGrants(), asOf);
}
