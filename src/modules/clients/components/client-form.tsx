"use client"

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClientSchema, updateClientSchema } from "@/lib/schemas/client";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Client } from "@/modules/clients/hooks";
import { useEffect } from "react";

interface ClientFormProps {
    initialData?: Client;
    onSubmit: (data: any) => void;
    isLoading?: boolean;
}

export function ClientForm({ initialData, onSubmit, isLoading }: ClientFormProps) {
    const form = useForm({
        resolver: zodResolver(initialData ? updateClientSchema : createClientSchema),
        defaultValues: {
            name: initialData?.name || "",
            primaryEmail: initialData?.primaryEmail || "",
            primaryPhone: initialData?.primaryPhone || "",
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                primaryEmail: initialData.primaryEmail,
                primaryPhone: initialData.primaryPhone || "",
            });
        }
    }, [initialData, form]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Client Name</FormLabel>
                            <FormControl>
                                <Input placeholder="Acme Corp" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="primaryEmail"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Primary Email</FormLabel>
                            <FormControl>
                                <Input placeholder="contact@acme.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="primaryPhone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Primary Phone (Optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="+1234567890" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? "Saving..." : initialData ? "Update Client" : "Create Client"}
                </Button>
            </form>
        </Form>
    );
}
