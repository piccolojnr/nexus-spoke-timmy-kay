import { Badge } from "@/components/ui/badge";
import { UserStatus } from "@prisma/client";

interface UserStatusBadgeProps {
    status: UserStatus;
}

export function UserStatusBadge({ status }: UserStatusBadgeProps) {
    const variants: Record<UserStatus, "default" | "secondary" | "destructive" | "outline"> = {
        ACTIVE: "default",
        INACTIVE: "secondary",
        SUSPENDED: "destructive",
    };

    return <Badge variant={variants[status]}>{status}</Badge>;
}

