import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api";
import * as clientService from "@/modules/clients/client.service";
import { changeClientStatusSchema } from "@/lib/schemas/client";

interface RouteParams {
    id: string;
}

export const PATCH = withAuth<RouteParams>(async (request, context) => {
    const params = await context.params;
    const { session } = context;

    try {
        const body = await request.json();
        const validated = changeClientStatusSchema.parse(body);

        const client = await clientService.changeClientStatus(params.id, validated.status, {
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
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
