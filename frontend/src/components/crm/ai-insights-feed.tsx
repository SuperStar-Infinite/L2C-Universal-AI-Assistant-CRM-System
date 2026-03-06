"use client";

import { AIInsight } from "@/data/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, AlertTriangle, TrendingDown, Target, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AIInsightsFeedProps {
  insights: AIInsight[];
}

const insightIcons = {
  high_intent: Zap,
  stagnation: AlertTriangle,
  bottleneck: TrendingDown,
  opportunity: Target,
  alert: Bell,
};

const insightColors = {
  high_intent: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  stagnation: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  bottleneck: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  opportunity: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  alert: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
};

const priorityColors = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-gray-400",
};

export default function AIInsightsFeed({ insights }: AIInsightsFeedProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">AI Insights</h2>
      {insights.length === 0 ? (
        <Card className="p-6 text-center text-muted-foreground">
          No insights at this time
        </Card>
      ) : (
        insights.map((insight) => {
          const Icon = insightIcons[insight.type] || Bell;
          return (
            <Card key={insight.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`rounded-full p-2 ${insightColors[insight.type]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{insight.title}</h3>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant="outline"
                        className={`${insightColors[insight.type]} border-0`}
                      >
                        {insight.type.replace("_", " ")}
                      </Badge>
                      <div
                        className={`h-2 w-2 rounded-full ${priorityColors[insight.priority]}`}
                        title={insight.priority}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {insight.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(insight.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}

