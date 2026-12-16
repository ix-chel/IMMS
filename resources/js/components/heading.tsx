import { cn } from '@/lib/utils';

export default function Heading({
    title,
    description,
    className,
}: {
    title: string;
    description?: string;
    className?: string;
}) {
    return (
        <div className={cn('mb-6 flex flex-col gap-1', className)}>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
    );
}
