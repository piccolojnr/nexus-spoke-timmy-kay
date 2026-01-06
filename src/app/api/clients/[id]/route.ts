import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api";
import * as clientService from "@/modules/clients/client.service";
import { updateClientSchema } from "@/lib/schemas/client";

interface RouteParams {
    id: string;
}

export const GET = withAuth<RouteParams>(async (request, context) => {
    const params = await context.params;
    const client = await clientService.getClientById(params.id);

    if (!client) {
        return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(client);
});

export const PATCH = withAuth<RouteParams>(async (request, context) => {
    const params = await context.params;
    const { session } = context;

    try {
        const body = await request.json();
        const validated = updateClientSchema.parse(body);

        const client = await clientService.updateClientDetails(params.id, validated, {
            id: session.id,
            email: session.email,
        });

        return NextResponse.json(client);
    } catch (error: any) {
        if (error.name === "ZodError") {
            return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
        }
        if (error.message === "Client not found") {
            return NextResponse.json({ error: "Client not found" }, { status: 404 });
        }
        if (error.code === 'P2002') {
            return NextResponse.json({ error: "Email already in use" }, { status: 409 });
        }
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
