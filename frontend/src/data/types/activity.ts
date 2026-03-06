export type ActivityType = "call" | "sms" | "email" | "note" | "meeting";
export type ActivityDirection = "inbound" | "outbound" | null;
export type Sentiment = "positive" | "neutral" | "negative" | null;

export interface Activity {
  id: number;
  organizationId: number;
  contactId: number;
  opportunityId: number | null;
  activityType: ActivityType;
  direction: ActivityDirection;
  subject: string | null;
  content: string | null;
  callDuration: number | null;
  callRecordingUrl: string | null;
  callTranscript: string | null;
  emailFrom: string | null;
  emailTo: string | null;
  smsFrom: string | null;
  smsTo: string | null;
  occurredAt: string;
  createdByUserId: number | null;
  createdByName: string | null;
  aiSummary: string | null;
  aiSummaryUpdatedAt: string | null;
  sentiment: Sentiment;
  crmId: string;
  crmSource: string;
  createdAt: string;
  updatedAt: string;
}

