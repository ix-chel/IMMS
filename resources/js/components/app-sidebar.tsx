import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavGroup, type SharedData, type User } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Building2, CalendarClock, ClipboardCheck, LayoutDashboard, MessageSquare, Package, QrCode, Store, Users } from 'lucide-react';
import { useMemo } from 'react';
import AppLogo from './app-logo';

const navGroupsConfig: NavGroup[] = [
    {
        title: 'Ringkasan',
        items: [
            {
                title: 'Dashboard',
                href: '/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: 'Operasional & Servis',
        items: [
            {
                title: 'Jadwal Maintenance',
                href: '/schedules',
                icon: CalendarClock,
                roles: ['super-admin', 'admin', 'technician'],
            },
            {
                title: 'Laporan Maintenance',
                href: '/maintenancereport',
                icon: ClipboardCheck,
                roles: ['super-admin', 'admin'],
            },
            {
                title: 'QR Code Filter',
                href: '/FilterQR',
                icon: QrCode,
                roles: ['super-admin', 'admin'],
            },
            {
                title: 'Inventori Sparepart',
                href: '/inventory',
                icon: Package,
                roles: ['super-admin', 'admin', 'technician'],
            },
            {
                title: 'Feedback & Tiket',
                href: '/feedback',
                icon: MessageSquare,
            },
        ],
    },
    {
        title: 'Data Master',
        items: [
            {
                title: 'Perusahaan',
                href: '/companies',
                icon: Building2,
                roles: ['super-admin', 'admin'],
            },
            {
                title: 'Cabang & Toko',
                href: '/stores',
                icon: Store,
                roles: ['super-admin', 'admin'],
            },
            {
                title: 'Pengguna & Akses',
                href: '/users',
                icon: Users,
                roles: ['super-admin', 'admin'],
            },
        ],
    },
];

interface AppSidebarProps {
    user?: User;
}

export function AppSidebar({ user }: AppSidebarProps) {
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name ?? null;

    const filteredGroups = useMemo(() => {
        return navGroupsConfig
            .map((group) => ({
                ...group,
                items: group.items.filter((item) => {
                    if (!item.roles || !roleName) return true;
                    return item.roles.includes(roleName);
                }),
            }))
            .filter((group) => group.items.length > 0);
    }, [roleName]);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={filteredGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
        </Sidebar>
    );
}
