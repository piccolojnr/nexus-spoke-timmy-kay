import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CheckCircle, XCircle } from "lucide-react";

interface IntegrationLog {
    id: string;
    type: string;
    status: string;
    occurredAt: Date;
}

interface IntegrationStatusProps {
    lastSync: IntegrationLog | null;
}

export function IntegrationStatus({ lastSync }: IntegrationStatusProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hub Integration Status</CardTitle>
            </CardHeader>
            <CardContent>
                {lastSync ? (
                    <div className="flex items-center space-x-4">
                        {lastSync.status === "SUCCESS" ? (
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        ) : (
                            <XCircle className="h-8 w-8 text-red-500" />
                        )}
                        <div>
                            <p className="text-sm font-medium leading-none">
                                {lastSync.type} Sync
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {format(new Date(lastSync.occurredAt), "MMM d, yyyy HH:mm")}
                            </p>
                        </div>
                        <Badge variant={lastSync.status === "SUCCESS" ? "default" : "destructive"}>
                            {lastSync.status}
                        </Badge>
                    </div>
                ) : (
                    <div className="text-sm text-muted-foreground">No integration logs found.</div>
                )}
            </CardContent>
        </Card>
    );
}
