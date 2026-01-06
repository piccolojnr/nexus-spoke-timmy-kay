import { Metadata } from "next";
import { AuditLogTable } from "@/modules/audit-logs/audit-log-table";

export const metadata: Metadata = {
    title: "Audit Logs",
    description: "View system audit logs",
};

export default function AuditLogsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Audit Logs</h3>
                <p className="text-sm text-muted-foreground">
                    Read-only audit trail of system actions.
                </p>
            </div>
            <AuditLogTable />
        </div>
    );
}
