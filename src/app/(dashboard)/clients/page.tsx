"use client"

import { useState } from "react";
import { useClients, useCreateClient } from "@/modules/clients/hooks";
import { columns } from "@/modules/clients/components/columns";
import { DataTable } from "@/components/ui/data-table"; // Using existing component
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ClientForm } from "@/modules/clients/components/client-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClientStatus } from "@prisma/client";

export default function ClientsPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<ClientStatus | undefined>(undefined);
    const [openCreate, setOpenCreate] = useState(false);

    // Debounce search could be added here, strict dependencies for now
    const { data: clientData, isLoading, isError } = useClients({
        page,
        limit: 10,
        search: search || undefined,
        status
    });

    const { mutate: createClient, isPending: isCreating } = useCreateClient();

    const handleCreate = (data: any) => {
        createClient(data, {
            onSuccess: () => {
                toast.success("Client created successfully");
                setOpenCreate(false);
            },
            onError: (error) => {
                toast.error(error.message || "Failed to create client");
            },
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
                    <p className="text-muted-foreground">Manage your client registry.</p>
                </div>
                <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Create Client
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Client</DialogTitle>
                        </DialogHeader>
                        <ClientForm onSubmit={handleCreate} isLoading={isCreating} />
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4">
                <Input
                    placeholder="Search clients..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="max-w-sm"
                />
                <Select value={status || "ALL"} onValueChange={(val) => { setStatus(val === "ALL" ? undefined : val as ClientStatus); setPage(1); }}>
                    <SelectTrigger className="w-45">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Statuses</SelectItem>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div>Loading...</div>
            ) : isError ? (
                <div>Error loading clients.</div>
            ) : (
                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={clientData?.data || []}
                    />


                </div>
            )}
        </div>
    );
}
