"use client"

import * as React from "react"
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Wallet,
    ArrowRightLeft,
    Network,
    Users,
    FileClock,
    Settings,
    Building2,
    Briefcase
} from 'lucide-react'

import { NavMain } from "@/components/layout/nav-main"
import { NavUser } from "@/components/layout/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenuButton,
    SidebarRail,
} from "@/components/ui/sidebar"
import { useAuth } from '@/modules/auth/auth-context'
import Link from "next/link"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname()
    const { user } = useAuth()

    const navigation = [
        { title: 'Dashboard', url: '/', icon: LayoutDashboard, isActive: pathname === '/' },
        { title: 'Clients', url: '/clients', icon: Briefcase, isActive: pathname.startsWith('/clients') },
        { title: 'Accounts', url: '/accounts', icon: Wallet, isActive: pathname.startsWith('/accounts') },
        { title: 'Transactions', url: '/transactions', icon: ArrowRightLeft, isActive: pathname.startsWith('/transactions') },
        { title: 'Integration', url: '/integration', icon: Network, isActive: pathname.startsWith('/integration') },
        { title: 'Users', url: '/users', icon: Users, isActive: pathname.startsWith('/users') },
        { title: 'Audit Logs', url: '/audit-logs', icon: FileClock, isActive: pathname.startsWith('/audit-logs') },
        { title: 'Settings', url: '/settings', icon: Settings, isActive: pathname.startsWith('/settings') },
    ]

    // Filter based on roles if needed, for now show all
    const filteredNav = navigation

    const sidebarUser = {
        name: user?.name || "User",
        email: user?.email || "user@example.com",
        avatar: "",
    }

    return (
        <Sidebar variant="inset" collapsible="icon" {...props}>
            <SidebarHeader>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground" asChild>
                    <Link href="/">
                        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <Building2 className="size-4" />
                        </div>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-semibold">Nexus Spoke</span>
                            <span className="truncate text-xs">Template</span>
                        </div>
                    </Link>
                </SidebarMenuButton>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={filteredNav} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={sidebarUser} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
