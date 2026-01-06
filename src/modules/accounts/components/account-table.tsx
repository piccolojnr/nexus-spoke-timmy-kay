"use client";

import { useAccounts } from "@/modules/accounts/hooks";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function AccountTable() {
    const { data: accounts, isLoading } = useAccounts();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Currency</TableHead>
                        <TableHead className="text-right">Balance</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {accounts?.map((account) => (
                        <TableRow key={account.id}>
                            <TableCell className="font-medium">{account.name}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{account.type}</Badge>
                            </TableCell>
                            <TableCell>{account.currency}</TableCell>
                            <TableCell className="text-right font-mono">
                                {new Intl.NumberFormat("en-US", {
                                    style: "decimal",
                                    minimumFractionDigits: 2,
                                }).format(Number(account.balance))}
                            </TableCell>
                            <TableCell>
                                <Badge variant={account.isActive ? "default" : "secondary"}>
                                    {account.isActive ? "Active" : "Inactive"}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="p-4 text-xs text-muted-foreground text-center">
                Balance is derived from transactions and can be recalculated
            </div>
        </div>
    );
}

