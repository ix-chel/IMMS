import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { FlashBanner } from '@/components/flash-banner';
import { type BreadcrumbItem, type User } from '@/types';
import { type PropsWithChildren, type ReactNode } from 'react';

type AppSidebarLayoutProps = PropsWithChildren<{
    breadcrumbs?: BreadcrumbItem[];
    user?: User;
    header?: ReactNode;
}>;

export default function AppSidebarLayout({ children, breadcrumbs = [], user, header }: AppSidebarLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar user={user} />
            <AppContent variant="sidebar" className="min-w-0">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    <FlashBanner />
                    {header && <div className="min-w-0">{header}</div>}
                    {children}
                </div>
            </AppContent>
        </AppShell>
    );
}
