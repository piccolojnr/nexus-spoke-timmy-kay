import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface Transaction {
    id: string;
    description: string | null;
    amount: number;
    type: string;
    occurredAt: Date;
    account: {
        name: string;
    };
}

interface RecentTransactionsProps {
    transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
    const formatter = new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
    });

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Account</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.map((transaction) => (
                            <TableRow key={transaction.id}>
                                <TableCell>
                                    {format(new Date(transaction.occurredAt), "MMM d, yyyy")}
                                </TableCell>
                                <TableCell>{transaction.description || "N/A"}</TableCell>
                                <TableCell>{transaction.account.name}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{transaction.type}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    {formatter.format(transaction.amount)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
