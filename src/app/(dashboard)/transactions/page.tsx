import { TransactionTable } from "@/modules/transactions/components/transaction-table";
import { CreateTransactionDialog } from "@/modules/transactions/components/create-transaction-dialog";
import { TransactionExport } from "@/modules/transactions/components/transaction-filters";

export default function TransactionsPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Transactions</h1>
                <div className="flex items-center gap-2">
                    <TransactionExport />
                    <CreateTransactionDialog />
                </div>
            </div>
            <TransactionTable />
        </div>
    );
}

