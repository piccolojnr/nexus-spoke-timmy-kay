"use client"

import * as React from 'react'
import { usePathname } from 'next/navigation'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useAuth } from '@/modules/auth/auth-context'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import { TopbarIntegrationStatus } from './topbar-integration-status'

export function Topbar() {
    const { user } = useAuth()
    const pathname = usePathname()

    const handleLogout = () => {
        document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        window.location.href = "/login";
    }

    const segments = pathname.split('/').filter(Boolean)

    const truncateId = (segment: string) => {
        if (segment.length > 20 || /^[0-9]+$/.test(segment)) {
            return `${segment.slice(0, 8)}...`
        }
        return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
    }

    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 border-b bg-background/95 backdrop-blur-sm sticky top-0 z-10 px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            {
                                segments.length === 0 ? (
                                    <BreadcrumbPage>
                                        Dashboard
                                    </BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink asChild>
                                        <Link href="/">
                                            Dashboard
                                        </Link>
                                    </BreadcrumbLink>
                                )
                            }
                        </BreadcrumbItem>
                        {segments.length > 0 && (
                            <BreadcrumbSeparator />
                        )}
                        {segments.map((segment, index) => {
                            const isLast = index === segments.length - 1
                            const href = `/${segments.slice(0, index + 1).join('/')}`
                            const displayName = truncateId(segment)

                            return (
                                <React.Fragment key={href}>
                                    <BreadcrumbItem className="hidden md:block">
                                        {isLast ? (
                                            <BreadcrumbPage>{displayName}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink asChild>
                                                <Link href={href}>
                                                    {displayName}</Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                    {!isLast && <BreadcrumbSeparator className="hidden md:block" />}
                                </React.Fragment>
                            )
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            </div>
            <div className="flex items-center gap-4">
                <TopbarIntegrationStatus />
                <div className="text-sm text-muted-foreground hidden sm:block">
                    {user?.email}
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                    Logout
                </Button>
            </div>
        </header>
    )
}
