import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { KeyRound, Palette, UserCircle } from 'lucide-react';
import { type PropsWithChildren } from 'react';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profil Akun',
        href: '/settings/profile',
        icon: UserCircle,
    },
    {
        title: 'Kata Sandi',
        href: '/settings/password',
        icon: KeyRound,
    },
    {
        title: 'Tampilan & Tema',
        href: '/settings/appearance',
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { url } = usePage();
    const currentPath = (url || '/').split('?')[0];

    return (
        <div className="flex flex-col gap-6">
            <PageHeader title="Pengaturan Akun" description="Kelola informasi profil, keamanan kata sandi, dan preferensi tema tampilan aplikasi." />

            <Separator />

            <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
                <aside className="w-full shrink-0 lg:w-56">
                    <nav aria-label="Navigasi pengaturan" className="flex flex-wrap gap-1.5 lg:flex-col">
                        {sidebarNavItems.map((item) => {
                            const active = currentPath === item.href;
                            return (
                                <Button
                                    key={item.href}
                                    size="sm"
                                    variant={active ? 'secondary' : 'ghost'}
                                    asChild
                                    className={cn(
                                        'justify-start gap-2.5 px-3 font-medium',
                                        active && 'bg-accent text-accent-foreground font-semibold',
                                    )}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon className="size-4" aria-hidden="true" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>
                </aside>

                <div className="min-w-0 flex-1 max-w-2xl">
                    <section className="flex flex-col gap-8">{children}</section>
                </div>
            </div>
        </div>
    );
}
