import { Droplets } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-2xs">
                <Droplets className="size-4.5 stroke-[2.2]" aria-hidden="true" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-bold tracking-tight text-sidebar-foreground">Toya Bumi Bersih</span>
                <span className="truncate text-[11px] font-medium text-muted-foreground">IMMS Platform</span>
            </div>
        </>
    );
}
