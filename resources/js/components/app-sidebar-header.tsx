import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

const ROLE_LABELS: Record<string, string> = {
    'super-admin': 'Super Admin',
    admin: 'Admin',
    technician: 'Teknisi',
    client: 'Client',
};

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name;

    return (
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                {breadcrumbs.length > 0 && (
                    <>
                        <Separator orientation="vertical" className="mr-1 h-4" />
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </>
                )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {roleName && (
                    <Badge variant="secondary" className="hidden sm:inline-flex">
                        {ROLE_LABELS[roleName] ?? roleName}
                    </Badge>
                )}
                <AppearanceToggleDropdown />
            </div>
        </header>
    );
}
