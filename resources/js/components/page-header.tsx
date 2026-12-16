import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { type ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    backHref?: string;
    backLabel?: string;
    actions?: ReactNode;
    badge?: ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    description,
    backHref,
    backLabel = 'Kembali',
    actions,
    badge,
    className,
}: PageHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}>
            <div className="flex min-w-0 flex-col gap-1.5">
                {backHref && (
                    <div>
                        <Button variant="ghost" size="sm" asChild className="-ml-2.5 h-8 text-muted-foreground hover:text-foreground">
                            <Link href={backHref}>
                                <ArrowLeft className="size-4" />
                                <span>{backLabel}</span>
                            </Link>
                        </Button>
                    </div>
                )}
                <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
                    {badge}
                </div>
                {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
