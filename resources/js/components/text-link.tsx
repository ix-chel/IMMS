import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ComponentProps } from 'react';

type LinkProps = ComponentProps<typeof Link>;

export default function TextLink({ className = '', children, ...props }: LinkProps) {
    return (
        <Link
            className={cn(
                'font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary',
                className,
            )}
            {...props}
        >
            {children}
        </Link>
    );
}
