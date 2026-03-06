"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import KPITiles from "@/components/crm/kpi-tiles";
import AIInsightsFeed from "@/components/crm/ai-insights-feed";
import { mockApi, USE_MOCK_API } from "@/lib/mock-api";
import { KPIMetrics, AIInsight } from "@/data/types";
import { ArrowRight, TrendingUp, Users, BarChart3 } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [kpiMetrics, setKpiMetrics] = useState<KPIMetrics | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (USE_MOCK_API) {
          const [metrics, aiInsights] = await Promise.all([
            mockApi.getKPIMetrics(),
            mockApi.getAIInsights(),
          ]);
          setKpiMetrics(metrics);
          setInsights(aiInsights);
        } else {
          // TODO: Replace with real API calls when backend is ready
          // const [metrics, aiInsights] = await Promise.all([
          //   api.get("/api/analytics/kpi"),
          //   api.get("/api/analytics/insights"),
          // ]);
          // For now, use mock data
          const [metrics, aiInsights] = await Promise.all([
            mockApi.getKPIMetrics(),
            mockApi.getAIInsights(),
          ]);
          setKpiMetrics(metrics);
          setInsights(aiInsights);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-8 max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="mb-12 rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-8 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                AI Lead Assistant
              </h1>
              <p className="text-slate-600 dark:text-slate-300 max-w-xl">
                Your unified control center for leads. Get AI-powered insights, track your pipeline, 
                and never miss a follow-up.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/dashboard/pipeline"
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                View Pipeline
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* KPI Tiles */}
        {kpiMetrics && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Key Metrics</h2>
              <Link
                href="/dashboard/analytics"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                View Full Analytics
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <KPITiles metrics={kpiMetrics} />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* AI Insights - Takes 2 columns */}
          <div className="lg:col-span-2">
            <AIInsightsFeed insights={insights} />
          </div>

          {/* Quick Actions - Takes 1 column */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Quick Actions</h2>
            <div className="space-y-4">
              <Link
                href="/dashboard/pipeline"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-md transition-all hover:border-blue-500 dark:hover:border-blue-500"
              >
                <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-3">
                  <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-sm">View Pipeline</h3>
                  <p className="text-xs text-muted-foreground">See all deals by stage</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>

              <Link
                href="/dashboard/leads"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-md transition-all hover:border-indigo-500 dark:hover:border-indigo-500"
              >
                <div className="rounded-full bg-indigo-100 dark:bg-indigo-900/30 p-3">
                  <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-sm">Manage Leads</h3>
                  <p className="text-xs text-muted-foreground">View and filter all leads</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>

              <Link
                href="/dashboard/analytics"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-md transition-all hover:border-purple-500 dark:hover:border-purple-500"
              >
                <div className="rounded-full bg-purple-100 dark:bg-purple-900/30 p-3">
                  <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-sm">View Analytics</h3>
                  <p className="text-xs text-muted-foreground">Performance metrics & insights</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
