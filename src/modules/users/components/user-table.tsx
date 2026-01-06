"use client";

import { useState } from "react";
import { useUsers } from "@/modules/users/hooks";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { UserStatusBadge } from "./user-status-badge";
import { UserActions } from "./user-actions";
import { Button } from "@/components/ui/button";

export function UserTable() {
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const { data: response, isLoading } = useUsers({ page, limit });

    if (isLoading) {
        return <div>Loading...</div>;
    }

    const { data: users, meta } = response || { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } };

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.role}</TableCell>
                                <TableCell>
                                    <UserStatusBadge status={user.status as any} />
                                </TableCell>
                                <TableCell>
                                    {new Intl.DateTimeFormat("en-US", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                    }).format(new Date(user.createdAt))}
                                </TableCell>
                                <TableCell className="text-right">
                                    <UserActions user={user as any} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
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
    );
}
