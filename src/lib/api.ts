import { NextResponse } from "next/server";
import { getSession, AuthUser } from "@/lib/auth";
import { UserRole } from "@prisma/client";

type RouteContext<P = Record<string, string>> = {
    params: Promise<P>;
};

type AuthenticatedHandler<P> = (
    request: Request,
    context: RouteContext<P> & { session: AuthUser }
) => Promise<NextResponse>;

export function withAuth<P = Record<string, string>>(
    handler: AuthenticatedHandler<P>,
    requiredRole?: UserRole
) {
    return async (
        request: Request,
        context: RouteContext<P>
    ): Promise<NextResponse> => {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        if (requiredRole && session.role !== requiredRole) {
            return NextResponse.json(
                { error: "Forbidden" },
                { status: 403 }
            );
        }

        return handler(request, {
            ...context,
            session,
        });
    };
}
