import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ClientStatus } from "@prisma/client";
import { z } from "zod";
import { createClientSchema, updateClientSchema, } from "@/lib/schemas/client";

// Define the shape of the Client object as returned by the API
export interface Client {
    id: string;
    name: string;
    primaryEmail: string;
    primaryPhone: string | null;
    status: ClientStatus;
    metadata: any;
    createdAt: string;
    updatedAt: string;
}

export interface ClientListResponse {
    data: Client[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;

async function fetchClients(params: { page?: number; limit?: number; search?: string; status?: ClientStatus }) {
    const url = new URL("/api/clients", window.location.origin);
    if (params.page) url.searchParams.set("page", params.page.toString());
    if (params.limit) url.searchParams.set("limit", params.limit.toString());
    if (params.search) url.searchParams.set("search", params.search);
    if (params.status) url.searchParams.set("status", params.status);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error("Failed to fetch clients");
    return res.json() as Promise<ClientListResponse>;
}

export function useClients(params: { page?: number; limit?: number; search?: string; status?: ClientStatus } = {}) {
    return useQuery({
        queryKey: ["clients", params],
        queryFn: () => fetchClients(params),
    });
}

export function useClient(id: string) {
    return useQuery({
        queryKey: ["clients", id],
        queryFn: async () => {
            const res = await fetch(`/api/clients/${id}`);
            if (!res.ok) throw new Error("Failed to fetch client");
            return res.json() as Promise<Client>;
        },
        enabled: !!id,
    });
}

export function useCreateClient() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateClientInput) => {
            const res = await fetch("/api/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to create client");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
        },
    });
}

export function useUpdateClient() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdateClientInput }) => {
            const res = await fetch(`/api/clients/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to update client");
            return res.json();
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.invalidateQueries({ queryKey: ["clients", variables.id] });
        },
    });
}

export function useChangeClientStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: string; status: ClientStatus }) => {
            const res = await fetch(`/api/clients/${id}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error("Failed to change client status");
            return res.json();
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.invalidateQueries({ queryKey: ["clients", variables.id] });
        },
    });
}

export function useClientAuditLogs(clientId: string) {
    return useQuery({
        queryKey: ["audit-logs", "Client", clientId],
        queryFn: async () => {
            const params = new URLSearchParams({
                entityType: "Client",
                entityId: clientId || "",
                limit: "5"
            });
            const res = await fetch(`/api/audit-logs?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch audit logs");
            return res.json();
        },
        enabled: !!clientId,
    });
}

