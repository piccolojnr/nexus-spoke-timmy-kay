import { useQuery } from "@tanstack/react-query";

export interface DashboardData {
    metrics: {
        totalAssets: number;
        monthlyIncome: number;
        monthlyExpenses: number;
        netFlow: number;
    };
    chartData: {
        month: string;
        income: number;
        expense: number;
    }[];
    recentTransactions: {
        id: string;
        description: string | null;
        amount: string;
        type: string;
        occurredAt: string;
        account: {
            name: string;
        };
    }[];
    recentAuditLogs: {
        id: string;
        action: string;
        entityType: string;
        actorEmail: string | null;
        createdAt: string;
    }[];
    integration: {
        status: string;
        hubUrl: string | null;
        lastKpiSnapshot: {
            id: string;
            type: string;
            status: string;
            occurredAt: string;
            reference: string;
            details: any;
        } | null;
        lastLedgerEvent: {
            id: string;
            type: string;
            status: string;
            occurredAt: string;
            reference: string;
            details: any;
        } | null;
    };
}

export function useDashboardData() {
    return useQuery<DashboardData>({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const res = await fetch("/api/dashboard");
            if (!res.ok) throw new Error("Failed to fetch dashboard data");
            return res.json();
        },
    });
}

