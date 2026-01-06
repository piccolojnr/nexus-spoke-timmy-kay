"use client"

import { Client, useChangeClientStatus } from "@/modules/clients/hooks";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Pencil, Power, PowerOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { ClientForm } from "./client-form";
import { useUpdateClient } from "@/modules/clients/hooks";
import { toast } from "sonner"; // Assuming sonner is used based on ui/sonner.tsx

interface ClientActionsProps {
    client: Client;
}

export function ClientActions({ client }: ClientActionsProps) {
    const { mutate: changeStatus, isPending: isChangingStatus } = useChangeClientStatus();
    const { mutate: updateClient, isPending: isUpdating } = useUpdateClient();
    const [openEdit, setOpenEdit] = useState(false);

    const handleStatusChange = () => {
        const newStatus = client.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        if (!confirm(`Are you sure you want to set this client to ${newStatus}?`)) {
            return;
        }

        changeStatus(
            { id: client.id, status: newStatus },
            {
                onSuccess: () => {
                    toast.success(`Client ${newStatus === "ACTIVE" ? "activated" : "deactivated"}`);
                },
                onError: () => {
                    toast.error("Failed to change client status");
                },
            }
        );
    };

    const handleUpdate = (data: any) => {
        updateClient(
            { id: client.id, data },
            {
                onSuccess: () => {
                    toast.success("Client updated successfully");
                    setOpenEdit(false);
                },
                onError: () => {
                    toast.error("Failed to update client");
                },
            }
        );
    };

    return (
        <>
            <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Client</DialogTitle>
                    </DialogHeader>
                    <ClientForm initialData={client} onSubmit={handleUpdate} isLoading={isUpdating} />
                </DialogContent>
            </Dialog>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                        <Link href={`/clients/${client.id}`} className="flex items-center cursor-pointer">
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setOpenEdit(true)} className="cursor-pointer">
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Details
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleStatusChange} disabled={isChangingStatus} className="cursor-pointer">
                        {client.status === "ACTIVE" ? (
                            <>
                                <PowerOff className="mr-2 h-4 w-4 text-red-500" />
                                <span className="text-red-500">Deactivate</span>
                            </>
                        ) : (
                            <>
                                <Power className="mr-2 h-4 w-4 text-green-500" />
                                <span className="text-green-500">Activate</span>
                            </>
                        )}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
