export type TaskType = "follow_up" | "call" | "email" | "meeting" | "other";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: number;
  organizationId: number;
  contactId: number | null;
  opportunityId: number | null;
  title: string;
  description: string | null;
  taskType: TaskType;
  priority: TaskPriority;
  assignedToUserId: number;
  assignedToName: string;
  createdByUserId: number | null;
  dueDate: string | null;
  completedAt: string | null;
  isCompleted: boolean;
  isAutoCreated: boolean;
  autoCreatedReason: string | null;
  crmId: string | null;
  crmSource: string | null;
  createdAt: string;
  updatedAt: string;
}

