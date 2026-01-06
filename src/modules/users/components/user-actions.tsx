"use client";

import { useState } from "react";
import { User, UserRole, UserStatus, } from "@prisma/client";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Ban, CheckCircle, } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface UserActionsProps {
    user: User;
}

export function UserActions({ user }: UserActionsProps) {
    const [editOpen, setEditOpen] = useState(false);
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: async (data: Partial<User>) => {
            const res = await fetch(`/api/users/${user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to update user");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
            toast.success("User updated successfully");
            setEditOpen(false);
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleStatusChange = (status: UserStatus) => {
        updateMutation.mutate({ status });
    };

    const handleRoleChange = (role: UserRole) => {
        updateMutation.mutate({ role });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => setEditOpen(true)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Role
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {user.status === "ACTIVE" ? (
                        <DropdownMenuItem
                            onClick={() => handleStatusChange("SUSPENDED")}
                            className="text-destructive"
                        >
                            <Ban className="mr-2 h-4 w-4" />
                            Suspend User
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem onClick={() => handleStatusChange("ACTIVE")}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Activate User
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit User Role</DialogTitle>
                        <DialogDescription>
                            Change the role for {user.name} ({user.email}).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">
                                Role
                            </Label>
                            <Select
                                defaultValue={user.role}
                                onValueChange={(value) => handleRoleChange(value as UserRole)}
                            >
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={UserRole.USER}>User</SelectItem>
                                    <SelectItem value={UserRole.ADMIN}>Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
