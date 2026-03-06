export type IntentScore = "high" | "medium" | "low" | null;
export type ContactStatus = "active" | "inactive" | "do_not_contact";

export interface Contact {
  id: number;
  organizationId: number;
  firstName: string | null;
  lastName: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  phoneNormalized: string | null;
  streetAddress: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  country: string;
  crmId: string;
  crmSource: string;
  intentScore: IntentScore;
  intentScoreUpdatedAt: string | null;
  healthScore: number | null;
  healthScoreUpdatedAt: string | null;
  status: ContactStatus;
  lastActivityAt: string | null;
  lastContactedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactWithRelations extends Contact {
  opportunities?: Opportunity[];
  activities?: Activity[];
  tasks?: Task[];
}

