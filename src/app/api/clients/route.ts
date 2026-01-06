import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api";
import * as clientService from "@/modules/clients/client.service";
import { createClientSchema } from "@/lib/schemas/client";
import { ClientStatus } from "@prisma/client";

export const GET = withAuth(async (request) => {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || undefined;
    const statusParam = searchParams.get("status");
    const status = statusParam && Object.values(ClientStatus).includes(statusParam as ClientStatus)
        ? (statusParam as ClientStatus)
        : undefined;

    const result = await clientService.listClients({ page, limit, search, status });

    return NextResponse.json(result);
});

export const POST = withAuth(async (request, { session }) => {
    try {
        const body = await request.json();
        const validated = createClientSchema.parse(body);

        const client = await clientService.createClient(validated, {
            id: session.id,
            email: session.email,
        });

        return NextResponse.json(client, { status: 201 });
    } catch (error: any) {
        if (error.name === "ZodError") {
            return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
        }
        // Handle unique constraint error specifically if possible, or generic
        if (error.code === 'P2002') { // Prisma unique constraint code
            return NextResponse.json({ error: "Client with this email already exists" }, { status: 409 });
        }

        console.error("Create client error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
