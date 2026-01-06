"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "@/modules/auth/auth-context";
import { customAlphabet } from "nanoid";
import { useAccounts } from "@/modules/accounts/hooks";
import { useCreateTransaction } from "@/modules/transactions/hooks";

const generateId = customAlphabet("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", 10);

// Local schema for the form to handle datetime-local string and conditional fields
const formSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.enum(["INCOME", "EXPENSE", "ADJUSTMENT"]),
        amount: z.coerce.number().positive("Amount must be positive"),
        description: z.string().optional(),
        counterparty: z.string().optional(),
        paymentMethod: z.string().optional(),
        notes: z.string().optional(),
        occurredAt: z.string(),
        reference: z.string().min(1, "Reference is required"),
        accountId: z.string().min(1, "Account is required"),
    }),
    z.object({
        type: z.literal("TRANSFER"),
        amount: z.coerce.number().positive("Amount must be positive"),
        description: z.string().optional(),
        counterparty: z.string().optional(),
        paymentMethod: z.string().optional(),
        notes: z.string().optional(),
        occurredAt: z.string(),
        reference: z.string().min(1, "Reference is required"),
        sourceAccountId: z.string().min(1, "Source account is required"),
        destinationAccountId: z.string().min(1, "Destination account is required"),
    }).refine((data) => data.sourceAccountId !== data.destinationAccountId, {
        message: "Source and destination accounts must be different",
        path: ["destinationAccountId"],
    }),
]);

type FormValues = z.infer<typeof formSchema>;

// Flat type for react-hook-form to avoid discriminated union issues in templates
type FlatFormValues = {
    type: "INCOME" | "EXPENSE" | "TRANSFER" | "ADJUSTMENT";
    amount: number;
    description?: string;
    counterparty?: string;
    paymentMethod?: string;
    notes?: string;
    occurredAt: string;
    reference: string;
    accountId?: string;
    sourceAccountId?: string;
    destinationAccountId?: string;
};

export function CreateTransactionDialog() {
    const [open, setOpen] = useState(false);
    const { user } = useAuth();
    const [type, setType] = useState<FormValues["type"]>("INCOME");

    const { data: accounts } = useAccounts();
    const { mutate: createTransaction, isPending: isCreating } = useCreateTransaction();

    const form = useForm<FlatFormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            type: "INCOME",
            amount: 0,
            description: "",
            counterparty: "",
            paymentMethod: "",
            notes: "",
            occurredAt: new Date().toISOString().slice(0, 16),
            reference: "",
            accountId: "",
        },
    });

    // Reset form when type changes
    const handleTypeChange = (value: string) => {
        const newType = value as FormValues["type"];
        setType(newType);

        // Reset with appropriate default values for the new type
        if (newType === "TRANSFER") {
            form.reset({
                type: "TRANSFER",
                amount: 0,
                description: "",
                counterparty: "",
                paymentMethod: "",
                notes: "",
                occurredAt: new Date().toISOString().slice(0, 16),
                reference: "",
                sourceAccountId: "",
                destinationAccountId: "",
            });
        } else {
            form.reset({
                type: newType,
                amount: 0,
                description: "",
                counterparty: "",
                paymentMethod: "",
                notes: "",
                occurredAt: new Date().toISOString().slice(0, 16),
                reference: "",
                accountId: "",
            });
        }
    };

    const onSubmit = (data: FlatFormValues) => {
        const payload = {
            ...data,
            occurredAt: new Date(data.occurredAt).toISOString(),
        } as any;

        createTransaction(payload, {
            onSuccess: () => {
                toast.success("Transaction created successfully");
                setOpen(false);
                // Reset logic can be improved but keeping simple for now
                form.reset();
            },
            onError: (error) => {
                toast.error(error.message);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Transaction
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create Transaction</DialogTitle>
                    <DialogDescription>
                        Record a new financial transaction. This cannot be edited later.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4"
                    >
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Type</FormLabel>
                                    <Select
                                        onValueChange={handleTypeChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="INCOME">Income</SelectItem>
                                            <SelectItem value="EXPENSE">Expense</SelectItem>
                                            <SelectItem value="TRANSFER">Transfer</SelectItem>
                                            {user?.role === "ADMIN" && (
                                                <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {type === "TRANSFER" ? (
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="sourceAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Source Account</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select source" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {accounts?.map((account) => (
                                                        <SelectItem key={account.id} value={account.id}>
                                                            {account.name} ({account.currency})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="destinationAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Destination Account</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select dest" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {accounts?.map((account) => (
                                                        <SelectItem key={account.id} value={account.id}>
                                                            {account.name} ({account.currency})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        ) : (
                            <FormField
                                control={form.control}
                                name="accountId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Account</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select account" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {accounts?.map((account) => (
                                                    <SelectItem key={account.id} value={account.id}>
                                                        {account.name} ({account.currency})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Amount</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                {...field}
                                                onChange={(e) => field.onChange(parseFloat(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="occurredAt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Date</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="datetime-local"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="reference"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reference</FormLabel>
                                    <div className="flex gap-2">
                                        <FormControl>
                                            <Input {...field} placeholder="Unique reference ID" />
                                        </FormControl>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => {
                                                form.setValue("reference", `TXN-${generateId()}`);
                                            }}
                                            title="Generate Reference"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="counterparty"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Counterparty (Optional)</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="e.g. Vendor, Client" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="paymentMethod"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Payment Method (Optional)</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select method" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Cash">Cash</SelectItem>
                                                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                                                <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                                                <SelectItem value="Cheque">Cheque</SelectItem>
                                                <SelectItem value="Card">Card</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notes (Optional)</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end space-x-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Create Transaction
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}


