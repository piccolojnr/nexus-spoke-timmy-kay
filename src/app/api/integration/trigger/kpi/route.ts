import { NextResponse } from "next/server";
import { runMonthlyKpiJob } from "@/jobs/monthly-kpi.job";
import { z } from "zod";
import { withAuth } from "@/lib/api";

const triggerSchema = z.object({
    period: z.string().regex(/^\d{4}-\d{2}$/, "Invalid period format. Expected YYYY-MM."),
});

export const POST = withAuth(async (request) => {
    try {
        const body = await request.json();
        const { period } = triggerSchema.parse(body);

        await runMonthlyKpiJob(period);

        return NextResponse.json({ success: true, message: `KPI sync triggered for ${period}` });
    } catch (error) {
        console.error("Failed to trigger KPI sync:", error);

        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: "Invalid input", details: error.issues.flatMap(issue => issue.message).join(", ") }, { status: 400 });
        }

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to trigger sync" },
            { status: 500 }
        );
    }
}, "ADMIN");
