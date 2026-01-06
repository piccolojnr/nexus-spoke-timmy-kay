"use client"

import { useClient, useClientAuditLogs } from "@/modules/clients/hooks";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClientDetailPage() {
    const params = useParams();
    const id = params?.id as string;

    const { data: client, isLoading, isError } = useClient(id);
    const { data: auditLogs, isLoading: isLoadingLogs } = useClientAuditLogs(id);

    if (isLoading) return <div className="p-6">Loading client details...</div>;
    if (isError || !client) return <div className="p-6">Client not found</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                    <span>{client.primaryEmail}</span>
                    <span>•</span>
                    <Badge variant={client.status === "ACTIVE" ? "default" : "secondary"}>
                        {client.status}
                    </Badge>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Client Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="font-medium text-muted-foreground">Phone</div>
                            <div>{client.primaryPhone || "N/A"}</div>

                            <div className="font-medium text-muted-foreground">Client ID</div>
                            <div className="truncate font-mono text-xs">{client.id}</div>

                            <div className="font-medium text-muted-foreground">Created At</div>
                            <div>{format(new Date(client.createdAt), "PPpp")}</div>

                            <div className="font-medium text-muted-foreground">Last Updated</div>
                            <div>{format(new Date(client.updatedAt), "PPpp")}</div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Metadata</CardTitle>
                        <CardDescription>Additional client information.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {client.metadata ? (
                            <pre className="text-xs bg-muted p-4 rounded-md overflow-auto">
                                {JSON.stringify(client.metadata, null, 2)}
                            </pre>
                        ) : (
                            <div className="text-sm text-muted-foreground">No metadata available.</div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Audit Trail</CardTitle>
                    <CardDescription>Recent activity for this client.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoadingLogs ? (
                        <div className="space-y-2">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    ) : auditLogs?.data?.length > 0 ? (
                        <div className="space-y-4">
                            {auditLogs.data.map((log: any) => (
                                <div key={log.id} className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">{log.action}</p>
                                        <p className="text-xs text-muted-foreground">
                                            by {log.actorEmail || "System"}
                                        </p>
                                    </div>
                                    <div className="text-xs text-muted-foreground text-right">
                                        {format(new Date(log.createdAt), "PP p")}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-sm text-muted-foreground">No recent activity.</div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
