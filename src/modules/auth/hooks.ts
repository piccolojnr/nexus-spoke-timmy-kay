"use client";

import { useAuth } from "./auth-context";

export function useCurrentUser() {
    const { user } = useAuth();
    return user;
}

export function useIsAdmin() {
    const { user } = useAuth();
    return user?.role === "ADMIN";
}
