import { Alert, AlertDescription } from '@/components/ui/alert';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export function FlashBanner() {
    const { props } = usePage<SharedData>();
    const flash = props.flash;

    const message = flash?.error || flash?.success || flash?.message || null;
    const variant = flash?.error ? 'error' : flash?.success ? 'success' : 'info';
    const [dismissedMsg, setDismissedMsg] = useState<string | null>(null);

    useEffect(() => {
        setDismissedMsg(null);
    }, [message]);

    if (!message || dismissedMsg === message) {
        return null;
    }

    return (
        <Alert
            className={
                variant === 'error'
                    ? 'border-destructive/30 bg-destructive/10 text-destructive dark:border-destructive/40 dark:text-red-300'
                    : variant === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-200'
                      : 'border-primary/30 bg-primary/10 text-foreground'
            }
        >
            {variant === 'error' ? (
                <AlertCircle className="size-4" />
            ) : variant === 'success' ? (
                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
                <Info className="size-4 text-primary" />
            )}
            <AlertDescription className="flex w-full items-center justify-between gap-3">
                <span className="text-sm font-medium">{message}</span>
                <button
                    type="button"
                    onClick={() => setDismissedMsg(message)}
                    aria-label="Tutup notifikasi"
                    className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="size-4" />
                </button>
            </AlertDescription>
        </Alert>
    );
}
