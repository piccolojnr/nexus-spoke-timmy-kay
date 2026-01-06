"use client";

import { useState } from "react";
import { useAuditLogs } from "@/modules/audit-logs/hooks";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

interface AuditLog {
    id: string;
    actorId: string | null;
    actorEmail: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    metadata: any;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
}

export function AuditLogTable() {
    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    // Filters
    const [actionFilter, setActionFilter] = useState("");
    const [entityTypeFilter, setEntityTypeFilter] = useState("");

    // Debounce usually recommended, passing directly for now as per previous manual implementation
    const { data: response, isLoading } = useAuditLogs({
        page,
        limit,
        action: actionFilter || undefined,
        entityType: entityTypeFilter || undefined
    });

    const { data: logs, meta } = response || { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } };

    const toggleExpand = (id: string) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-4">
                <Input
                    placeholder="Filter by Action"
                    value={actionFilter}
                    onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
                    className="max-w-sm"
                />
                <Input
                    placeholder="Filter by Entity Type"
                    value={entityTypeFilter}
                    onChange={(e) => { setEntityTypeFilter(e.target.value); setPage(1); }}
                    className="max-w-sm"
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Timestamp</TableHead>
                            <TableHead>Actor</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Entity</TableHead>
                            <TableHead>IP Address</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : logs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">
                                    No logs found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            logs.map((log: AuditLog) => (
                                <>
                                    <TableRow
                                        key={log.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => toggleExpand(log.id)}
                                    >
                                        <TableCell>
                                            {format(new Date(log.createdAt), "yyyy-MM-dd HH:mm:ss")}
                                        </TableCell>
                                        <TableCell>{log.actorEmail || "System"}</TableCell>
                                        <TableCell>{log.action}</TableCell>
                                        <TableCell>
                                            {log.entityType} {log.entityId ? `(` + (log.entityId ? log.entityId.substring(0, 8) : "") + `...)` : ""}
                                        </TableCell>
                                        <TableCell>{log.ipAddress || "-"}</TableCell>
                                    </TableRow>
                                    {expandedRow === log.id && (
                                        <TableRow className="bg-muted/30">
                                            <TableCell colSpan={5}>
                                                <div className="p-4 space-y-2">
                                                    <p className="font-semibold">Metadata:</p>
                                                    <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                                                        {JSON.stringify(log.metadata, null, 2)}
                                                    </pre>
                                                    <div className="text-xs text-muted-foreground mt-2">
                                                        <p>User Agent: {log.userAgent}</p>
                                                        <p>Log ID: {log.id}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-end space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                >
                    Previous
                </Button>
                <div className="text-sm text-muted-foreground">
                    Page {page} of {meta.totalPages}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                    disabled={page === meta.totalPages}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
