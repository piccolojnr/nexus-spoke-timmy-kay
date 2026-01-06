import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateTransactionInput } from "@/lib/schemas/transaction";
import { TransactionType } from "@prisma/client";
import { PaginationParams, PaginatedResponse } from "@/types";

export interface Transaction {
    id: string;
    accountId: string;
    type: TransactionType;
    amount: string; // Decimal is string
    currency: string;
    description: string | null;
    reference: string;
    occurredAt: string;
    status: string;
    transferGroup?: string | null;
    account: {
        name: string;
    };
    // ... other fields
}

export function useTransactions(params: { accountId?: string } & PaginationParams = {}) {
    return useQuery<PaginatedResponse<Transaction>>({
        queryKey: ["transactions", params],
        queryFn: async () => {
            const searchParams = new URLSearchParams();
            if (params.accountId) searchParams.set("accountId", params.accountId);
            if (params.limit) searchParams.set("limit", params.limit.toString());
            if (params.page) searchParams.set("page", params.page.toString());

            const res = await fetch(`/api/transactions?${searchParams.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch transactions");
            return res.json();
        },
    });
}

export function useCreateTransaction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateTransactionInput) => {
            const res = await fetch("/api/transactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to create transaction");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] }); // Balances change
        },
    });
}
