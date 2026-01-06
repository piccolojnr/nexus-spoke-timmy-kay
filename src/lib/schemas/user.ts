import { z } from "zod";

export const userRoleSchema = z.enum(["ADMIN", "USER"]);
export const userStatusSchema = z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]);

export const createUserSchema = z.object({
    email: z.string().email(),
    name: z.string().min(2),
    role: userRoleSchema,
    password: z.string().min(6),
});

export const updateUserSchema = z.object({
    name: z.string().min(2).optional(),
    role: userRoleSchema.optional(),
    status: userStatusSchema.optional(),
});

export const updateProfileSchema = z.object({
    name: z.string().min(2),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(6),
    confirmPassword: z.string().min(6),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

