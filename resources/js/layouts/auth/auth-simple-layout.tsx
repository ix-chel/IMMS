import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { Droplets } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center bg-background px-4 py-10 sm:px-6">
            <div className="fixed top-4 right-4 z-20">
                <AppearanceToggleDropdown />
            </div>

            <div className="flex w-full max-w-md flex-col gap-6">
                <Link
                    href={route('home')}
                    className="mx-auto flex items-center gap-2.5 rounded-lg px-2 py-1 text-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                        <Droplets className="size-5 stroke-[2.2]" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col text-left leading-tight">
                        <span className="text-base font-bold tracking-tight">Toya Bumi Bersih</span>
                        <span className="text-xs font-medium text-muted-foreground">Integrated Maintenance Management</span>
                    </div>
                </Link>

                <Card className="border-border/80 shadow-md">
                    {(title || description) && (
                        <CardHeader className="text-center">
                            {title && <CardTitle className="text-xl font-bold tracking-tight">{title}</CardTitle>}
                            {description && <CardDescription className="text-sm">{description}</CardDescription>}
                        </CardHeader>
                    )}
                    <CardContent>{children}</CardContent>
                </Card>

                <p className="text-center text-xs text-muted-foreground">
                    © {new Date().getFullYear()} PT Toya Bumi Bersih • Sistem Manajemen Filter Air
                </p>
            </div>
        </div>
    );
}
