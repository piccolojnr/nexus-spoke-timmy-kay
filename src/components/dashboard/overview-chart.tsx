"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartData {
    month: string;
    income: number;
    expense: number;
}

interface OverviewChartProps {
    data: ChartData[];
}

export function OverviewChart({ data }: OverviewChartProps) {
    const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense)), 100);

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Income vs Expenses (Last 6 Months)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-50 w-full flex items-end justify-between gap-2 mt-4">
                    {data.map((item, index) => (
                        <div key={index} className="flex flex-col items-center gap-2 flex-1 h-full justify-end group">
                            <div className="flex gap-1 items-end w-full justify-center h-full">
                                {/* Income Bar */}
                                <div
                                    className="w-3 bg-green-500 rounded-t-sm transition-all hover:bg-green-600 relative"
                                    style={{ height: `${(item.income / maxVal) * 100}%` }}
                                >
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded whitespace-nowrap z-10">
                                        Inc: {item.income.toLocaleString()}
                                    </div>
                                </div>
                                {/* Expense Bar */}
                                <div
                                    className="w-3 bg-red-500 rounded-t-sm transition-all hover:bg-red-600 relative"
                                    style={{ height: `${(item.expense / maxVal) * 100}%` }}
                                >
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded whitespace-nowrap z-10">
                                        Exp: {item.expense.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs text-muted-foreground">{item.month}</span>
                        </div>
                    ))}
                </div>
                <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                        <span>Income</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                        <span>Expenses</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
