import { KPIMetrics, PipelineHealth, AgentPerformance, AIInsight, ConversionFunnel } from "../types";

export const mockKPIMetrics: KPIMetrics = {
  totalLeads: 127,
  highIntentLeads: 23,
  leadsNeedingFollowUp: 15,
  dealsInPipeline: 45,
  pipelineValue: 12500000,
  conversionRate: 18.5,
  averageDealSize: 278000,
  salesCycleDays: 32,
};

export const mockPipelineHealth: PipelineHealth[] = [
  {
    stageName: "New Lead",
    stageId: 1,
    count: 12,
    value: 2400000,
    averageDaysInStage: 2,
    conversionRate: 100,
  },
  {
    stageName: "Contacted",
    stageId: 2,
    count: 18,
    value: 3600000,
    averageDaysInStage: 5,
    conversionRate: 75,
  },
  {
    stageName: "Qualified",
    stageId: 3,
    count: 10,
    value: 2800000,
    averageDaysInStage: 8,
    conversionRate: 60,
  },
  {
    stageName: "Application Submitted",
    stageId: 4,
    count: 4,
    value: 2400000,
    averageDaysInStage: 12,
    conversionRate: 80,
  },
  {
    stageName: "Underwriting",
    stageId: 5,
    count: 1,
    value: 1300000,
    averageDaysInStage: 15,
    conversionRate: 90,
  },
];

export const mockAgentPerformance: AgentPerformance[] = [
  {
    userId: 1,
    userName: "Agent Smith",
    callsCount: 45,
    emailsCount: 32,
    smsCount: 28,
    followUpsCompleted: 38,
    averageResponseTime: 12,
    conversionRate: 22.5,
    highIntentLeadsHandled: 12,
    totalLeadsAssigned: 53,
  },
  {
    userId: 2,
    userName: "Agent Johnson",
    callsCount: 38,
    emailsCount: 41,
    smsCount: 19,
    followUpsCompleted: 35,
    averageResponseTime: 15,
    conversionRate: 18.2,
    highIntentLeadsHandled: 8,
    totalLeadsAssigned: 44,
  },
  {
    userId: 3,
    userName: "Agent Williams",
    callsCount: 52,
    emailsCount: 28,
    smsCount: 35,
    followUpsCompleted: 42,
    averageResponseTime: 10,
    conversionRate: 25.8,
    highIntentLeadsHandled: 15,
    totalLeadsAssigned: 58,
  },
];

export const mockAIInsights: AIInsight[] = [
  {
    id: 1,
    type: "high_intent",
    title: "12 High-Intent Leads Identified Today",
    message: "12 leads have been flagged as high intent based on recent activity and engagement patterns.",
    priority: "high",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    id: 2,
    type: "stagnation",
    title: "5 Leads Stagnant for 7+ Days",
    message: "5 leads have had no activity for over 7 days and may need re-engagement.",
    priority: "medium",
    relatedEntityType: "contact",
    relatedEntityId: null,
    createdAt: "2024-01-15T07:30:00Z",
  },
  {
    id: 3,
    type: "bottleneck",
    title: "Bottleneck Detected in 'Contacted' Stage",
    message: "18 leads are stuck in the 'Contacted' stage with an average of 5 days. Consider follow-up automation.",
    priority: "medium",
    relatedEntityType: "pipeline",
    relatedEntityId: 2,
    createdAt: "2024-01-15T07:00:00Z",
  },
  {
    id: 4,
    type: "opportunity",
    title: "Large Deal Opportunity - Sarah Williams",
    message: "Sarah Williams has a $600k mortgage refinance opportunity with 75% probability. High priority follow-up recommended.",
    priority: "high",
    relatedEntityType: "opportunity",
    relatedEntityId: 4,
    createdAt: "2024-01-15T09:30:00Z",
  },
];

export const mockConversionFunnel: ConversionFunnel[] = [
  {
    stage: "New Lead",
    count: 100,
    value: 20000000,
    conversionFromPrevious: null,
  },
  {
    stage: "Contacted",
    count: 75,
    value: 15000000,
    conversionFromPrevious: 75,
  },
  {
    stage: "Qualified",
    count: 45,
    value: 12500000,
    conversionFromPrevious: 60,
  },
  {
    stage: "Application Submitted",
    count: 30,
    value: 8400000,
    conversionFromPrevious: 66.7,
  },
  {
    stage: "Underwriting",
    count: 25,
    value: 7000000,
    conversionFromPrevious: 83.3,
  },
  {
    stage: "Closed Won",
    count: 18,
    value: 5000000,
    conversionFromPrevious: 72,
  },
];

