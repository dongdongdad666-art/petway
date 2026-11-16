export type EligibilityStatus = 'eligible' | 'missing-info' | 'human-review' | 'ineligible';

export type IssueCode =
  | 'carrier-size-missing'
  | 'source-expired'
  | 'rule-conflict'
  | 'weight-exceeded'
  | 'carrier-size-exceeded'
  | 'unsupported-species'
  | 'unsupported-coverage';

export interface TravelProfile {
  origin: string;
  destination: string;
  departureDate: string;
  carrier: string;
  species: 'cat' | 'dog' | 'other';
  petName: string;
  combinedWeightKg: number;
  carrierSizeCm?: { length: number; width: number; height: number };
  transportMode: 'cabin' | 'hold';
}

export interface SourceRecord {
  id: string;
  owner: string;
  title: string;
  url: string;
  retrievedAt: string;
}

export interface PolicyRule {
  id: string;
  sourceId: string;
  carrier?: string;
  origin?: string;
  destination?: string;
  species: Array<'cat' | 'dog'>;
  transportMode: 'cabin' | 'hold' | 'any';
  condition: 'max-weight-kg' | 'max-carrier-length-cm' | 'max-carrier-width-cm' | 'max-carrier-height-cm';
  value: number;
  effectiveFrom: string;
  effectiveTo?: string;
  reviewStatus: 'reviewed' | 'pending';
}

export interface EligibilityIssue {
  code: IssueCode;
  message: string;
  sourceIds: string[];
}

export interface EligibilityResult {
  status: EligibilityStatus;
  issues: EligibilityIssue[];
  appliedRuleIds: string[];
}

export interface TimelineTask {
  id: string;
  title: string;
  dueDate: string;
  sourceIds: string[];
  status: 'complete' | 'upcoming' | 'blocked';
}

export interface DemoDocument {
  kind: 'microchip' | 'rabies-vaccine' | 'health-certificate';
  petName: string;
  microchipId?: string;
  issuedAt?: string;
  confidence: number;
}

export interface DocumentEvaluation {
  status: 'recognized' | 'needs-retake' | 'needs-review';
  reasons: string[];
}

export interface DepartureCard {
  route: string;
  departureDate: string;
  unresolvedCount: number;
  originalDocuments: string[];
  lastSyncedAt: string;
  sourceIds: string[];
}
