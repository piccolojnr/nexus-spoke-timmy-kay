import { AccountTable } from "@/modules/accounts/components/account-table";
import { CreateAccountDialog } from "@/modules/accounts/components/create-account-dialog";

export default function AccountsPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Accounts</h1>
                <CreateAccountDialog />
            </div>
            <AccountTable />
        </div>
    );
}

