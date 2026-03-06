export interface KPIMetrics {
  totalLeads: number;
  highIntentLeads: number;
  leadsNeedingFollowUp: number;
  dealsInPipeline: number;
  pipelineValue: number;
  conversionRate: number;
  averageDealSize: number;
  salesCycleDays: number;
}

export interface PipelineHealth {
  stageName: string;
  stageId: number;
  count: number;
  value: number;
  averageDaysInStage: number;
  conversionRate: number;
}

export interface AgentPerformance {
  userId: number;
  userName: string;
  callsCount: number;
  emailsCount: number;
  smsCount: number;
  followUpsCompleted: number;
  averageResponseTime: number; // minutes
  conversionRate: number;
  highIntentLeadsHandled: number;
  totalLeadsAssigned: number;
}

export interface AIInsight {
  id: number;
  type: "high_intent" | "stagnation" | "bottleneck" | "opportunity" | "alert";
  title: string;
  message: string;
  priority: "low" | "medium" | "high";
  relatedEntityType: "contact" | "opportunity" | "pipeline" | null;
  relatedEntityId: number | null;
  createdAt: string;
}

export interface ConversionFunnel {
  stage: string;
  count: number;
  value: number;
  conversionFromPrevious: number | null; // percentage
}

