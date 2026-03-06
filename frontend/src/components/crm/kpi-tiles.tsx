"use client";

import { KPIMetrics } from "@/data/types";
import { Users, TrendingUp, DollarSign, Target, AlertCircle, Zap, Clock, BarChart } from "lucide-react";
import { Card } from "@/components/ui/card";

interface KPITilesProps {
  metrics: KPIMetrics;
}

export default function KPITiles({ metrics }: KPITilesProps) {
  const tiles = [
    {
      title: "Total Leads",
      value: metrics.totalLeads.toLocaleString(),
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      change: null,
    },
    {
      title: "High-Intent Leads",
      value: metrics.highIntentLeads.toLocaleString(),
      icon: Zap,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      change: `${((metrics.highIntentLeads / metrics.totalLeads) * 100).toFixed(1)}%`,
    },
    {
      title: "Leads Needing Follow-Up",
      value: metrics.leadsNeedingFollowUp.toLocaleString(),
      icon: AlertCircle,
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      change: null,
    },
    {
      title: "Deals in Pipeline",
      value: metrics.dealsInPipeline.toLocaleString(),
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      change: null,
    },
    {
      title: "Pipeline Value",
      value: `$${(metrics.pipelineValue / 1000000).toFixed(1)}M`,
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
      change: null,
    },
    {
      title: "Conversion Rate",
      value: `${metrics.conversionRate.toFixed(1)}%`,
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      change: "+2.3%",
    },
    {
      title: "Average Deal Size",
      value: `$${(metrics.averageDealSize / 1000).toFixed(0)}k`,
      icon: BarChart,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
      change: null,
    },
    {
      title: "Sales Cycle",
      value: `${metrics.salesCycleDays} days`,
      icon: Clock,
      color: "text-cyan-600",
      bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
      change: "-3 days",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {tiles.map((tile) => {
        const Icon = tile.icon;
        return (
          <Card key={tile.title} className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  {tile.title}
                </p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold">{tile.value}</h3>
                  {tile.change && (
                    <span className="text-xs text-muted-foreground">
                      {tile.change}
                    </span>
                  )}
                </div>
              </div>
              <div className={`rounded-full p-3 ${tile.bgColor}`}>
                <Icon className={`h-5 w-5 ${tile.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

