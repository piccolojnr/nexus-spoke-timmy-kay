"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema } from "@/lib/schemas/user";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

type ProfileFormValues = z.infer<typeof updateProfileSchema>;

export function ProfileForm() {
    const queryClient = useQueryClient();

    const { data: user, isLoading: isLoadingUser } = useQuery({
        queryKey: ["me"],
        queryFn: async () => {
            const res = await fetch("/api/users/me");
            if (!res.ok) throw new Error("Failed to fetch user");
            return res.json();
        },
    });

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(updateProfileSchema),
        values: {
            name: user?.name || "",
        },
    });

    const mutation = useMutation({
        mutationFn: async (data: ProfileFormValues) => {
            const res = await fetch("/api/users/me", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to update profile");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["me"] });
            toast.success("Profile updated successfully");
        },
        onError: () => {
            toast.error("Failed to update profile");
        },
    });

    if (isLoadingUser) {
        return <div>Loading...</div>;
    }

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
                className="space-y-4 max-w-md"
            >
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="space-y-2">
                    <FormLabel>Email</FormLabel>
                    <Input value={user?.email} disabled />
                    <p className="text-xs text-muted-foreground">
                        Email cannot be changed.
                    </p>
                </div>
                <div className="space-y-2">
                    <FormLabel>Role</FormLabel>
                    <Input value={user?.role} disabled />
                    <p className="text-xs text-muted-foreground">
                        Role is managed by administrators.
                    </p>
                </div>
                <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Update Profile
                </Button>
            </form>
        </Form>
    );
}

