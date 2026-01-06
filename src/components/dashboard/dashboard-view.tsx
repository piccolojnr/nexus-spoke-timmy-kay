"use client";

import { MetricsCards } from "@/components/dashboard/metrics-cards";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { OverviewChart } from "@/components/dashboard/overview-chart";
import { useDashboardData } from "@/hooks/use-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardView() {
    const { data, isLoading } = useDashboardData();

    if (isLoading || !data) {
        return <DashboardSkeleton />;
    }

    const { metrics, chartData, recentTransactions, recentAuditLogs } = data;

    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold">Overview</h1>

            <MetricsCards
                totalAssets={metrics.totalAssets}
                monthlyIncome={metrics.monthlyIncome}
                monthlyExpenses={metrics.monthlyExpenses}
                netFlow={metrics.netFlow}
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <OverviewChart data={chartData} />
                <RecentActivity logs={recentAuditLogs} />
            </div>

            <div className="grid gap-4 md:grid-cols-1">
                <RecentTransactions
                    transactions={recentTransactions.map(t => ({
                        ...t,
                        amount: Number(t.amount),
                        occurredAt: new Date(t.occurredAt)
                    }))}
                />
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-32" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Skeleton className="col-span-4 h-75" />
                <Skeleton className="col-span-3 h-75" />
            </div>
            <Skeleton className="h-64 w-full" />
        </div>
    );
}

