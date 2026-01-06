import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateAccountInput } from "@/lib/schemas/account";
import { AccountType } from "@prisma/client";

export interface Account {
    id: string;
    name: string;
    type: AccountType;
    balance: string; // Decimal strings in JS
    currency: string;
    isActive: boolean;
    metadata: any;
    createdAt: string;
}

export function useAccounts() {
    return useQuery({
        queryKey: ["accounts"],
        queryFn: async () => {
            const res = await fetch("/api/accounts");
            if (!res.ok) throw new Error("Failed to fetch accounts");
            return res.json() as Promise<Account[]>;
        },
    });
}

export function useCreateAccount() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateAccountInput) => {
            const res = await fetch("/api/accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to create account");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["accounts"] });
        },
    });
}
