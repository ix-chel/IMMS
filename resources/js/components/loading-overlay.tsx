import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
    isLoading: boolean;
    message?: string;
}

export function LoadingOverlay({ isLoading, message = 'Memproses...' }: LoadingOverlayProps) {
    if (!isLoading) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-xs"
        >
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-5 text-card-foreground shadow-lg">
                <Loader2 className="size-7 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm font-medium text-muted-foreground">{message}</p>
            </div>
        </div>
    );
}
