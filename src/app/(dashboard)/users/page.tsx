import { UserTable } from "@/modules/users/components/user-table";
import { CreateUserDialog } from "@/modules/users/components/create-user-dialog";

export default function UsersPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Users</h1>
                <CreateUserDialog />
            </div>
            <UserTable />
        </div>
    );
}

