import { mockContacts } from "@/data/mock/contacts";
import { mockOpportunities, mockPipelineStages } from "@/data/mock/opportunities";
import { mockKPIMetrics, mockPipelineHealth, mockAgentPerformance, mockAIInsights, mockConversionFunnel } from "@/data/mock/analytics";
import { Contact, Opportunity, Activity, Task, KPIMetrics, PipelineHealth, AgentPerformance, AIInsight, ConversionFunnel } from "@/data/types";

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API service that intercepts calls and returns mock data
export const mockApi = {
  // Contacts
  async getContacts(params?: { search?: string; stage?: string; intent?: string; page?: number; limit?: number }): Promise<{ data: Contact[]; total: number }> {
    await delay(300);
    let filtered = [...mockContacts];
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(c => 
        c.fullName.toLowerCase().includes(search) ||
        c.email?.toLowerCase().includes(search) ||
        c.phone?.includes(search)
      );
    }
    
    if (params?.intent) {
      filtered = filtered.filter(c => c.intentScore === params.intent);
    }
    
    const total = filtered.length;
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const start = (page - 1) * limit;
    const end = start + limit;
    
    return {
      data: filtered.slice(start, end),
      total,
    };
  },

  async getContact(id: number): Promise<Contact> {
    await delay(200);
    const contact = mockContacts.find(c => c.id === id);
    if (!contact) throw new Error("Contact not found");
    return contact;
  },

  // Opportunities
  async getOpportunities(params?: { stageId?: number; contactId?: number }): Promise<Opportunity[]> {
    await delay(300);
    let filtered = [...mockOpportunities];
    
    if (params?.stageId) {
      filtered = filtered.filter(o => o.stageId === params.stageId);
    }
    
    if (params?.contactId) {
      filtered = filtered.filter(o => o.contactId === params.contactId);
    }
    
    return filtered;
  },

  async getOpportunity(id: number): Promise<Opportunity> {
    await delay(200);
    const opp = mockOpportunities.find(o => o.id === id);
    if (!opp) throw new Error("Opportunity not found");
    return opp;
  },

  // Pipeline Stages
  async getPipelineStages(): Promise<typeof mockPipelineStages> {
    await delay(200);
    return mockPipelineStages;
  },

  // Analytics
  async getKPIMetrics(): Promise<KPIMetrics> {
    await delay(400);
    return mockKPIMetrics;
  },

  async getPipelineHealth(): Promise<PipelineHealth[]> {
    await delay(300);
    return mockPipelineHealth;
  },

  async getAgentPerformance(): Promise<AgentPerformance[]> {
    await delay(300);
    return mockAgentPerformance;
  },

  async getAIInsights(): Promise<AIInsight[]> {
    await delay(200);
    return mockAIInsights;
  },

  async getConversionFunnel(): Promise<ConversionFunnel[]> {
    await delay(300);
    return mockConversionFunnel;
  },
};

// Check if we should use mock API (based on environment or feature flag)
export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === "true" || typeof window !== "undefined" && localStorage.getItem("useMockApi") === "true";

