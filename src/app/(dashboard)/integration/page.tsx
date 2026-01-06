"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle, XCircle, Activity, Server, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

type IntegrationStatus = {
    status: "CONNECTED" | "MISCONFIGURED";
    hubUrl: string | null;
    lastKpiSnapshot: {
        period: string;
        occurredAt: string;
        status: "SUCCESS" | "FAILED";
        details: any;
    } | null;
    lastLedgerEvent: {
        reference: string;
        occurredAt: string;
        status: "SUCCESS" | "FAILED";
        details: any;
    } | null;
};

export default function IntegrationPage() {
    const { data: status, isLoading, error } = useQuery<IntegrationStatus>({
        queryKey: ["integration-status"],
        queryFn: async () => {
            const res = await fetch("/api/integration/status");
            if (!res.ok) {
                if (res.status === 401) throw new Error("Unauthorized");
                throw new Error("Failed to fetch status");
            }
            return res.json();
        },
    });

    const queryClient = useQueryClient();
    const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

    const syncMutation = useMutation({
        mutationFn: async (period: string) => {
            const res = await fetch("/api/integration/trigger/kpi", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ period }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to trigger sync");
            }
            return res.json();
        },
        onSuccess: () => {
            toast.success("KPI Sync triggered successfully");
            queryClient.invalidateQueries({ queryKey: ["integration-status"] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">Loading integration status...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                        Failed to load integration status. Please ensure you have admin privileges.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Hub Integration</h2>
                <p className="text-muted-foreground">
                    Monitor the connection status with the central Hub.
                </p>
            </div>

            <Alert className="bg-amber-50 border-amber-200 text-amber-800">
                <AlertTriangle className="h-4 w-4 text-amber-800" />
                <AlertTitle>System of Record</AlertTitle>
                <AlertDescription>
                    The Hub is the authoritative system of record for analytics and governance.
                    This page shows local telemetry only and does not reflect the full state of the Hub.
                </AlertDescription>
            </Alert>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Connection Status
                        </CardTitle>
                        <Server className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center space-x-2 mt-2">
                            {status?.status === "CONNECTED" ? (
                                <Badge className="bg-emerald-600 hover:bg-emerald-700">
                                    <CheckCircle className="mr-1 h-3 w-3" />
                                    Connected
                                </Badge>
                            ) : (
                                <Badge variant="destructive">
                                    <XCircle className="mr-1 h-3 w-3" />
                                    Misconfigured
                                </Badge>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Target: {status?.hubUrl || "Not configured"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Last Sync Activity
                        </CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {status?.lastKpiSnapshot ? (
                                format(new Date(status.lastKpiSnapshot.occurredAt), "MMM d, HH:mm")
                            ) : (
                                "Never"
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Last KPI Snapshot attempt
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Manual Actions</CardTitle>
                    <CardDescription>
                        Trigger ad-hoc synchronization tasks. Use with caution.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-end gap-4">
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="period">KPI Period</Label>
                            <Input
                                type="month"
                                id="period"
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                            />
                        </div>
                        <Button
                            onClick={() => syncMutation.mutate(period)}
                            disabled={syncMutation.isPending}
                        >
                            {syncMutation.isPending ? (
                                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <RefreshCw className="mr-2 h-4 w-4" />
                            )}
                            Sync KPIs
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        This will re-calculate and push the KPI snapshot for the selected month to the Hub.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Integration Events</CardTitle>
                    <CardDescription>
                        Latest attempts to push data to the Hub.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Event Type</TableHead>
                                <TableHead>Reference</TableHead>
                                <TableHead>Timestamp</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Details</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell className="font-medium">KPI Snapshot</TableCell>
                                <TableCell>{status?.lastKpiSnapshot?.period || "-"}</TableCell>
                                <TableCell>
                                    {status?.lastKpiSnapshot
                                        ? format(new Date(status.lastKpiSnapshot.occurredAt), "PPpp")
                                        : "-"}
                                </TableCell>
                                <TableCell>
                                    {status?.lastKpiSnapshot ? (
                                        <Badge variant={status.lastKpiSnapshot.status === "SUCCESS" ? "outline" : "destructive"}
                                            className={status.lastKpiSnapshot.status === "SUCCESS" ? "text-emerald-600 border-emerald-200 bg-emerald-50" : ""}
                                        >
                                            {status.lastKpiSnapshot.status}
                                        </Badge>
                                    ) : "-"}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground max-w-50 truncate">
                                    {status?.lastKpiSnapshot?.details ? JSON.stringify(status.lastKpiSnapshot.details) : "-"}
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-medium">Ledger Event</TableCell>
                                <TableCell>{status?.lastLedgerEvent?.reference || "-"}</TableCell>
                                <TableCell>
                                    {status?.lastLedgerEvent
                                        ? format(new Date(status.lastLedgerEvent.occurredAt), "PPpp")
                                        : "-"}
                                </TableCell>
                                <TableCell>
                                    {status?.lastLedgerEvent ? (
                                        <Badge variant={status.lastLedgerEvent.status === "SUCCESS" ? "outline" : "destructive"}
                                            className={status.lastLedgerEvent.status === "SUCCESS" ? "text-emerald-600 border-emerald-200 bg-emerald-50" : ""}
                                        >
                                            {status.lastLedgerEvent.status}
                                        </Badge>
                                    ) : "-"}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground max-w-50 truncate">
                                    {status?.lastLedgerEvent?.details ? JSON.stringify(status.lastLedgerEvent.details) : "-"}
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
