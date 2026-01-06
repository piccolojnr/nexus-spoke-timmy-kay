"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/modules/auth/auth-context";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { Account } from "@prisma/client";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";

export function TransactionExport() {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Filters
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [accountId, setAccountId] = useState("all");
    const [type, setType] = useState("all");

    // Pre-calculated months for quick select
    const quickMonths = [
        { label: "This Month", date: new Date() },
        { label: "Last Month", date: subMonths(new Date(), 1) },
        { label: format(subMonths(new Date(), 2), "MMMM yyyy"), date: subMonths(new Date(), 2) },
    ];

    const { data: accounts } = useQuery<Account[]>({
        queryKey: ["accounts"],
        queryFn: async () => {
            const res = await fetch("/api/accounts");
            if (!res.ok) throw new Error("Failed to fetch accounts");
            return res.json();
        },
        enabled: open, // Only fetch when dialog opens
    });

    // Only allow ADMIN to export
    if (user?.role !== "ADMIN") {
        return null;
    }

    const selectMonth = (date: Date) => {
        setStartDate(format(startOfMonth(date), "yyyy-MM-dd"));
        setEndDate(format(endOfMonth(date), "yyyy-MM-dd"));
    };

    const handleExport = async () => {
        if (!startDate || !endDate) {
            toast.error("Please select a date range");
            return;
        }

        try {
            setIsLoading(true);
            const params = new URLSearchParams({
                startDate,
                endDate,
            });

            if (accountId && accountId !== "all") {
                params.append("accountId", accountId);
            }
            if (type && type !== "all") {
                params.append("type", type);
            }

            const response = await fetch(`/api/transactions/export?${params.toString()}`);

            if (!response.ok) {
                throw new Error("Export failed");
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `transactions_${startDate}_to_${endDate}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast.success("Export successful");
            setOpen(false);
        } catch (error) {
            toast.error("Failed to export transactions");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <FileSpreadsheet className="h-4 w-4" />
                    Export Excel
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Export Transactions</DialogTitle>
                    <DialogDescription>
                        Download transaction history as an Excel file.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* Quick Select Month */}
                    <div className="space-y-2">
                        <Label>Quick Select</Label>
                        <div className="flex flex-wrap gap-2">
                            {quickMonths.map((m, i) => (
                                <Button
                                    key={i}
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => selectMonth(m.date)}
                                >
                                    {m.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start">Start Date</Label>
                            <Input
                                id="start"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="end">End Date</Label>
                            <Input
                                id="end"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Account</Label>
                        <Select value={accountId} onValueChange={setAccountId}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Accounts" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Accounts</SelectItem>
                                {accounts?.map((acc) => (
                                    <SelectItem key={acc.id} value={acc.id}>
                                        {acc.name} ({acc.currency})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="INCOME">Income</SelectItem>
                                <SelectItem value="EXPENSE">Expense</SelectItem>
                                <SelectItem value="TRANSFER">Transfer</SelectItem>
                                <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleExport} disabled={isLoading} className="gap-2">
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Download className="h-4 w-4" />
                        )}
                        Export
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

