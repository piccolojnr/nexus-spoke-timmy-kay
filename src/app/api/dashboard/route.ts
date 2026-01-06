import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/api";
import { startOfMonth, subMonths, endOfMonth, format } from "date-fns";

export const GET = withAuth(async () => {
    const now = new Date();
    const startOfCurrentMonth = startOfMonth(now);
    const endOfCurrentMonth = endOfMonth(now);

    // 1. Metrics
    // Total Assets
    const accounts = await db.account.findMany({
        where: { type: "ASSET" },
        select: { balance: true },
    });
    const totalAssets = accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);

    // Monthly Income & Expenses
    const monthlyTransactions = await db.transaction.groupBy({
        by: ["type"],
        where: {
            occurredAt: {
                gte: startOfCurrentMonth,
                lte: endOfCurrentMonth,
            },
            type: { in: ["INCOME", "EXPENSE"] },
        },
        _sum: {
            amount: true,
        },
    });

    const monthlyIncome = Number(monthlyTransactions.find(t => t.type === "INCOME")?._sum.amount || 0);
    const monthlyExpenses = Number(monthlyTransactions.find(t => t.type === "EXPENSE")?._sum.amount || 0);
    const netFlow = monthlyIncome - monthlyExpenses;

    // 2. Chart Data (Last 6 months)
    const sixMonthsAgo = subMonths(startOfCurrentMonth, 5);
    const chartTransactions = await db.transaction.findMany({
        where: {
            occurredAt: {
                gte: sixMonthsAgo,
            },
            type: { in: ["INCOME", "EXPENSE"] },
        },
        select: {
            type: true,
            amount: true,
            occurredAt: true,
        },
    });

    const chartData = [];
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(now, i);
        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);

        const txsInMonth = chartTransactions.filter(
            t => t.occurredAt >= monthStart && t.occurredAt <= monthEnd
        );

        const income = txsInMonth
            .filter(t => t.type === "INCOME")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const expense = txsInMonth
            .filter(t => t.type === "EXPENSE")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        chartData.push({
            month: format(date, "MMM"),
            income,
            expense,
        });
    }

    // 3. Recent Transactions
    const recentTransactions = await db.transaction.findMany({
        take: 5,
        orderBy: { occurredAt: "desc" },
        include: {
            account: { select: { name: true } },
        },
    });

    // 4. Integration Status
    const hubBaseUrl = process.env.HUB_BASE_URL;
    const hubApiKey = process.env.HUB_API_KEY;
    const isConfigured = !!hubBaseUrl && !!hubApiKey;
    const maskedUrl = hubBaseUrl
        ? hubBaseUrl.replace(/^(https?:\/\/)([^.]+)(.*)/, "$1$2***")
        : null;

    const lastKpi = await db.hubIntegrationLog.findFirst({
        where: { type: "KPI_SNAPSHOT" },
        orderBy: { occurredAt: "desc" },
    });

    const lastLedger = await db.hubIntegrationLog.findFirst({
        where: { type: "LEDGER_EVENT" },
        orderBy: { occurredAt: "desc" },
    });

    // 5. Recent Audit Logs
    const recentAuditLogs = await db.auditLog.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            action: true,
            entityType: true,
            actorEmail: true,
            createdAt: true,
        }
    });

    return NextResponse.json({
        metrics: {
            totalAssets,
            monthlyIncome,
            monthlyExpenses,
            netFlow,
        },
        chartData,
        recentTransactions,
        recentAuditLogs,
        integration: {
            status: isConfigured ? "CONNECTED" : "MISCONFIGURED",
            hubUrl: maskedUrl,
            lastKpiSnapshot: lastKpi,
            lastLedgerEvent: lastLedger,
        },
    });
});
