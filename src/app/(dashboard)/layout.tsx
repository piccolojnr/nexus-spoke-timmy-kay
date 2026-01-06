import { getSession } from "@/lib/auth";
import { AuthProvider } from "@/modules/auth/auth-context";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return (
        <AuthProvider user={session}>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className='overflow-hidden h-[98vh] overflow-y-hidden no-scrollbar'>

                    <main
                        className={cn("flex h-full flex-col overflow-y-auto",
                            "[&::-webkit-scrollbar]:w-2",
                            "  [&::-webkit-scrollbar-track]:rounded-full",
                            "  [&::-webkit-scrollbar-track]:bg-gray-100",
                            "  [&::-webkit-scrollbar-thumb]:rounded-full",
                            "  [&::-webkit-scrollbar-thumb]:bg-gray-300",
                            "  dark:[&::-webkit-scrollbar-track]:bg-neutral-700",
                            "  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-500",
                        )}
                    >
                        <Topbar />
                        <div className="flex flex-1 flex-col gap-4 p-4 py-6 px-6 lg:px-8">
                            {children}
                        </div>
                    </main>
                </SidebarInset>
            </SidebarProvider>
        </AuthProvider>
    );
}

