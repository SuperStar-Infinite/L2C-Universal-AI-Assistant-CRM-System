export type OpportunityStatus = "open" | "won" | "lost" | "abandoned";
export type ValueBucket = "small" | "medium" | "large";

export interface Opportunity {
  id: number;
  organizationId: number;
  contactId: number;
  name: string;
  offeringType: string | null;
  value: number | null;
  valueBucket: ValueBucket | null;
  currency: string;
  stageId: number;
  stageName: string;
  probability: number | null;
  expectedCloseDate: string | null;
  actualCloseDate: string | null;
  assignedToUserId: number | null;
  assignedToName: string | null;
  crmId: string;
  crmSource: string;
  status: OpportunityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineStage {
  id: number;
  organizationId: number;
  name: string;
  displayName: string;
  order: number;
  isActive: boolean;
  stageType: "open" | "won" | "lost";
  defaultProbability: number;
}

