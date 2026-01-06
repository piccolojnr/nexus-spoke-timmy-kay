"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Transaction } from "@prisma/client"
import { Badge } from "@/components/ui/badge"
import { ArrowLeftRight, TrendingDown, TrendingUp, MoreHorizontal, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type TransactionWithAccount = Transaction & {
    transferAccountName: string | null
    account: {
        name: string
    }
    counterparty?: string | null
    paymentMethod?: string | null
    notes?: string | null
}

const getTypeConfig = (type: string) => {
    switch (type) {
        case "INCOME":
            return {
                icon: TrendingUp,
                class: "text-emerald-600 bg-emerald-50 border-emerald-200",
                label: "Income"
            };
        case "EXPENSE":
            return {
                icon: TrendingDown,
                class: "text-red-600 bg-red-50 border-red-200",
                label: "Expense"
            };
        case "TRANSFER":
            return {
                icon: ArrowLeftRight,
                class: "text-blue-600 bg-blue-50 border-blue-200",
                label: "Transfer"
            };
        case "ADJUSTMENT":
            return {
                icon: MoreHorizontal,
                class: "text-amber-600 bg-amber-50 border-amber-200",
                label: "Adjustment"
            };
        default:
            return {
                icon: MoreHorizontal,
                class: "text-gray-600 bg-gray-50 border-gray-200",
                label: type
            };
    }
};

export const columns: ColumnDef<TransactionWithAccount>[] = [
    {
        accessorKey: "occurredAt",
        header: "Date",
        cell: ({ row }) => {
            const date = new Date(row.getValue("occurredAt"))
            return (
                <div className="flex flex-col">
                    <span className="font-medium">
                        {new Intl.DateTimeFormat("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                        }).format(date)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                        }).format(date)}
                    </span>
                </div>
            )
        },
    },
    {
        accessorKey: "reference",
        header: "Reference",
        cell: ({ row }) => {
            const type = row.original.type
            const reference = type === "TRANSFER" ? row.original.transferGroup : row.getValue("reference") as string
            return (
                <div className="font-mono text-xs text-muted-foreground">
                    {reference}
                </div>
            )
        },
    },
    {
        accessorKey: "description",
        header: "Transaction",
        cell: ({ row }) => {
            const type = row.original.type
            const description = row.getValue("description") as string
            const typeConfig = getTypeConfig(type)
            const Icon = typeConfig.icon

            if (type === "TRANSFER") {
                return (
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge
                                variant="outline"
                                className={cn("flex w-fit items-center gap-1 pr-2", typeConfig.class)}
                            >
                                <Icon className="h-3 w-3" />
                                {typeConfig.label}
                            </Badge>
                        </div>
                        <div>
                            <div className="text-xs text-muted-foreground">
                                {row.original.account.name} → {row.original.transferAccountName}
                            </div>
                        </div>
                        {description && (
                            <div className="text-xs text-muted-foreground truncate max-w-75" title={description}>
                                {description}
                            </div>
                        )}

                    </div>
                )
            }

            return (
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Badge
                            variant="outline"
                            className={cn("flex w-fit items-center gap-1 pr-2", typeConfig.class)}
                        >
                            <Icon className="h-3 w-3" />
                            {typeConfig.label}
                        </Badge>
                    </div>
                    {description && (
                        <div className="text-xs text-muted-foreground truncate max-w-75" title={description}>
                            {description}
                        </div>
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: "account.name",
        header: "Account",
        cell: ({ row }) => {
            return (
                <Badge variant="secondary" className="font-normal">
                    {row.original.account.name}
                </Badge>
            )
        },
    },
    {
        accessorKey: "counterparty",
        header: "Counterparty",
        cell: ({ row }) => {
            const counterparty = row.getValue("counterparty") as string | null
            if (!counterparty) return null
            return (
                <div className="text-xs text-muted-foreground truncate max-w-37.5" title={counterparty}>
                    {counterparty}
                </div>
            )
        },
    },
    {
        accessorKey: "paymentMethod",
        header: "Payment Method",
        cell: ({ row }) => {
            const method = row.getValue("paymentMethod") as string | null
            if (!method) return null
            return (
                <Badge variant="outline" className="font-normal text-xs text-muted-foreground">
                    {method}
                </Badge>
            )
        },
    },
    {
        accessorKey: "amount",
        header: () => <div className="text-right">Amount</div>,
        cell: ({ row }) => {
            const type = row.original.type
            const amount = parseFloat(row.getValue("amount"))
            const formatted = new Intl.NumberFormat("en-US", {
                style: "decimal",
                minimumFractionDigits: 2,
            }).format(amount)
            if (type === "TRANSFER") {
                return (
                    <div className="text-right font-mono font-medium">
                        {formatted}
                    </div>
                )
            } else {
                return (
                    <div className={cn(
                        "text-right font-mono font-medium",
                        amount > 0 ? "text-emerald-600" :
                            amount < 0 ? "text-red-600" : ""
                    )}>
                        {formatted}
                    </div>
                )
            }
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const transaction = row.original

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                            onClick={() => {
                                navigator.clipboard.writeText(transaction.id)
                                toast.success("Transaction ID copied")
                            }}
                        >
                            <Copy className="mr-2 h-4 w-4" />
                            Copy ID
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
