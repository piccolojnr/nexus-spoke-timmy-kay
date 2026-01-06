"use client";

import { useState } from "react";
import { useTransactions } from "@/modules/transactions/hooks";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TransactionWithAccount, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";

export function TransactionTable() {
    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const { data: response, isLoading } = useTransactions({ page, limit });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">Loading transactions...</p>
                </div>
            </div>
        );
    }

    const { data: transactions, meta } = response || { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } };

    // transform transaction by grouping transfers
    const groupedTransactions: TransactionWithAccount[] = [];
    const processedGroups = new Set<string>();

    const safeTransactions = (transactions || []) as unknown as TransactionWithAccount[];

    if (safeTransactions) {
        for (const transaction of safeTransactions) {
            if (transaction.type === "TRANSFER" && transaction.transferGroup) {
                if (processedGroups.has(transaction.transferGroup)) {
                    continue;
                }

                // Find the pair
                const pair = safeTransactions.find(t =>
                    t.transferGroup === transaction.transferGroup &&
                    t.id !== transaction.id
                );

                if (pair) {
                    // We have both sides.
                    // Determine source (negative amount) and destination (positive amount)
                    const isSource = Number(transaction.amount) < 0;
                    const source = isSource ? transaction : pair;
                    const dest = isSource ? pair : transaction;

                    groupedTransactions.push({
                        ...source,
                        transferAccountName: dest.account.name,
                        account: source.account
                    });
                } else {
                    // Only one side found (likely due to filtering or page split)
                    groupedTransactions.push({
                        ...transaction,
                        transferAccountName: null, // Or handle gracefully
                        account: transaction.account
                    });
                }

                processedGroups.add(transaction.transferGroup);
            } else {
                groupedTransactions.push({
                    ...transaction,
                    transferAccountName: null,
                    account: transaction.account
                });
            }
        }
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Transaction History</CardTitle>
                        <CardDescription>
                            {meta.total} transactions found
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={groupedTransactions || []}
                        searchKey="description"
                    />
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
            </CardContent>
        </Card>
    );
}
