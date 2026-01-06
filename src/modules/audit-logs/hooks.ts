import { useQuery } from "@tanstack/react-query";
import { PaginatedResponse } from "@/types";
import { GetAuditLogsParams } from "./audit-log.service";

export const useAuditLogs = (params: GetAuditLogsParams) => {
    return useQuery<PaginatedResponse<any>>({
        queryKey: ["audit-logs", params],
        queryFn: async () => {
            const searchParams = new URLSearchParams();
            if (params.page) searchParams.set("page", params.page.toString());
            if (params.limit) searchParams.set("limit", params.limit.toString());
            if (params.actorId) searchParams.set("actorId", params.actorId);
            if (params.action) searchParams.set("action", params.action);
            if (params.entityType) searchParams.set("entityType", params.entityType);
            if (params.from) searchParams.set("from", params.from);
            if (params.to) searchParams.set("to", params.to);

            const res = await fetch(`/api/audit-logs?${searchParams.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch audit logs");
            return res.json();
        },
    });
};
