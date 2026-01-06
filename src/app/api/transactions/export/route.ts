import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/api";
import { Prisma } from "@prisma/client";
import ExcelJS from "exceljs";

export const GET = withAuth(async (request) => {
    const { searchParams } = new URL(request.url);

    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const accountId = searchParams.get("accountId");
    const type = searchParams.get("type");

    const where: Prisma.TransactionWhereInput = {};

    if (accountId) {
        where.accountId = accountId;
    }

    if (type) {
        where.type = type as any;
    }

    if (startDate || endDate) {
        where.occurredAt = {};
        if (startDate) {
            where.occurredAt.gte = new Date(startDate);
        }
        if (endDate) {
            const end = new Date(endDate);
            if (endDate.length === 10) {
                end.setHours(23, 59, 59, 999);
            }
            where.occurredAt.lte = end;
        }
    }

    const transactions = await db.transaction.findMany({
        where,
        include: {
            account: true,
        },
        orderBy: {
            occurredAt: "asc",
        },
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Spoke System";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Transactions", {
        views: [{ state: "frozen", ySplit: 1 }],
    });

    // Define columns
    worksheet.columns = [
        { header: "Date", key: "date", width: 15 },
        { header: "Reference", key: "reference", width: 20 },
        { header: "Description", key: "description", width: 30 },
        { header: "Account", key: "account", width: 20 },
        { header: "Category", key: "category", width: 12 },
        { header: "Money In", key: "moneyIn", width: 14 },
        { header: "Money Out", key: "moneyOut", width: 14 },
        { header: "Counterparty", key: "counterparty", width: 20 },
        { header: "Payment Method", key: "paymentMethod", width: 15 },
        { header: "Notes", key: "notes", width: 30 },
    ];

    // Header styling
    worksheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { vertical: "middle", horizontal: "left" };
        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFEFEFEF" },
        };
    });

    // Add rows
    for (const tx of transactions) {
        let moneyIn: number | null = null;
        let moneyOut: number | null = null;

        if (tx.type === "INCOME") {
            moneyIn = Number(tx.amount);
        } else if (tx.type === "EXPENSE") {
            moneyOut = Number(tx.amount);
        } else {
            if (Number(tx.amount) >= 0) {
                moneyIn = Number(tx.amount);
            } else {
                moneyOut = Math.abs(Number(tx.amount));
            }
        }

        const categoryMap: Record<string, string> = {
            INCOME: "Income",
            EXPENSE: "Expense",
            TRANSFER: "Transfer",
            ADJUSTMENT: "Adjustment",
        };

        worksheet.addRow({
            date: tx.occurredAt,
            reference: tx.reference,
            description: tx.description ?? "",
            account: tx.account.name,
            category: categoryMap[tx.type] ?? tx.type,
            moneyIn,
            moneyOut,
            counterparty: tx.counterparty ?? "",
            paymentMethod: tx.paymentMethod ?? "",
            notes: tx.notes ?? "",
        });
    }

    // Column formatting
    worksheet.getColumn("date").numFmt = "yyyy-mm-dd";
    worksheet.getColumn("moneyIn").numFmt = `"${transactions[0]?.account.currency ?? "GHS"}" #,##0.00`;
    worksheet.getColumn("moneyOut").numFmt = `"${transactions[0]?.account.currency ?? "GHS"}" #,##0.00`;

    // Auto filter
    worksheet.autoFilter = {
        from: "A1",
        to: "J1",
    };

    const buffer = await workbook.xlsx.writeBuffer();

    const filename = `transactions_${startDate || "start"}_to_${endDate || "now"}.xlsx`;

    return new NextResponse(buffer, {
        headers: {
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Content-Type":
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
    });
});
