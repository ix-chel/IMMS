import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem, type User } from '@/types';
import { type ReactNode } from 'react';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    user?: User;
    header?: ReactNode;
}

export default function AppLayout({ children, breadcrumbs, user, header, ...props }: AppLayoutProps) {
    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} user={user} header={header} {...props}>
            {children}
        </AppLayoutTemplate>
    );
}
