"use client"

import { ColumnDef } from "@tanstack/react-table";
import { Client } from "@/modules/clients/hooks";
import { Badge } from "@/components/ui/badge";
import { ClientActions } from "./client-actions";
import { format } from "date-fns";

export const columns: ColumnDef<Client>[] = [
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "primaryEmail",
        header: "Email",
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string;
            return (
                <Badge variant={status === "ACTIVE" ? "default" : "secondary"}>
                    {status}
                </Badge>
            );
        },
    },
    {
        accessorKey: "createdAt",
        header: "Created At",
        cell: ({ row }) => {
            return format(new Date(row.getValue("createdAt")), "PP");
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <ClientActions client={row.original} />,
    },
];
