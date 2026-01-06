"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from "date-fns";

interface IntegrationStatusData {
    status: "CONNECTED" | "MISCONFIGURED";
    hubUrl: string | null;
    lastKpiSnapshot: {
        occurredAt: string;
        status: string;
    } | null;
    lastLedgerEvent: {
        occurredAt: string;
        status: string;
    } | null;
}

export function TopbarIntegrationStatus() {
    const { data, isLoading, isError } = useQuery<IntegrationStatusData>({
        queryKey: ["integration-status"],
        queryFn: async () => {
            const res = await fetch("/api/integration/status");
            if (!res.ok) throw new Error("Failed to fetch status");
            return res.json();
        },
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    if (isLoading) {
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
    }

    if (isError || !data) {
        return <AlertCircle className="h-4 w-4 text-destructive" />;
    }

    const isConnected = data.status === "CONNECTED";

    // Determine overall sync status based on last logs
    const lastKpiSuccess = data.lastKpiSnapshot?.status === "SUCCESS";
    const lastLedgerSuccess = data.lastLedgerEvent?.status === "SUCCESS";

    // If we have logs, check if the latest ones were successful
    // This is a simplified check. You might want more complex logic.
    const hasErrors = (data.lastKpiSnapshot && !lastKpiSuccess) || (data.lastLedgerEvent && !lastLedgerSuccess);

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex items-center gap-2 cursor-help">
                        {isConnected ? (
                            hasErrors ? (
                                <AlertCircle className="h-4 w-4 text-yellow-500" />
                            ) : (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                            )
                        ) : (
                            <XCircle className="h-4 w-4 text-destructive" />
                        )}
                        <span className="text-xs font-medium hidden sm:inline-block">
                            {isConnected ? "Hub Connected" : "Hub Disconnected"}
                        </span>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <div className="space-y-2">
                        <p className="font-semibold">Integration Status</p>
                        <div className="text-xs space-y-1">
                            <p>Status: <span className={isConnected ? "text-green-500" : "text-red-500"}>{data.status}</span></p>
                            {data.hubUrl && <p>Hub: {data.hubUrl}</p>}
                            {data.lastKpiSnapshot && (
                                <p>Last KPI: {format(new Date(data.lastKpiSnapshot.occurredAt), "MMM d, HH:mm")} ({data.lastKpiSnapshot.status})</p>
                            )}
                            {data.lastLedgerEvent && (
                                <p>Last Ledger: {format(new Date(data.lastLedgerEvent.occurredAt), "MMM d, HH:mm")} ({data.lastLedgerEvent.status})</p>
                            )}
                        </div>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
