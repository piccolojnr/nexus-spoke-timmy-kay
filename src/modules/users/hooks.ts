import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PaginationParams, PaginatedResponse } from "@/types";

// Define the User type strictly if not importing full Prisma type, 
// but we just used 'any' in service return for select fields. 
// Ideally we export a UserDto but for now using Partial<User> or the shape.

export interface UserDto {
    id: string;
    email: string;
    name: string | null;
    role: string;
    status: string;
    createdAt: string;
    lastLoginAt: string | null;
}

export const useUsers = (params: PaginationParams) => {
    return useQuery<PaginatedResponse<UserDto>>({
        queryKey: ["users", params],
        queryFn: async () => {
            const searchParams = new URLSearchParams();
            if (params.page) searchParams.set("page", params.page.toString());
            if (params.limit) searchParams.set("limit", params.limit.toString());
            if (params.search) searchParams.set("search", params.search);

            const res = await fetch(`/api/users?${searchParams.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch users");
            return res.json();
        },
    });
};

export const useCreateUser = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to create user");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
    });
};
