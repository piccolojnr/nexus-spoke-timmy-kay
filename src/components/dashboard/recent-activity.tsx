import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

interface AuditLog {
    id: string;
    action: string;
    entityType: string;
    actorEmail: string | null;
    createdAt: string;
}

interface RecentActivityProps {
    logs: AuditLog[];
}

export function RecentActivity({ logs }: RecentActivityProps) {
    return (
        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>User</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground">
                                    No recent activity
                                </TableCell>
                            </TableRow>
                        ) : (
                            logs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="whitespace-nowrap">
                                        {format(new Date(log.createdAt), "MMM d, HH:mm")}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{log.action}</div>
                                        <div className="text-xs text-muted-foreground">{log.entityType}</div>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {log.actorEmail || "System"}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
