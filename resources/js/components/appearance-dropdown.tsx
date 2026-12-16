import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes } from 'react';

export default function AppearanceToggleDropdown({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const getCurrentIcon = () => {
        switch (appearance) {
            case 'dark':
                return <Moon className="size-4" />;
            case 'light':
                return <Sun className="size-4" />;
            default:
                return <Monitor className="size-4" />;
        }
    };

    return (
        <div className={className} {...props}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-9 rounded-md" aria-label="Ganti tema tampilan">
                        {getCurrentIcon()}
                        <span className="sr-only">Ganti tema tampilan</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-36">
                    <DropdownMenuItem onClick={() => updateAppearance('light')} className="justify-between">
                        <span className="flex items-center gap-2">
                            <Sun className="size-4" />
                            Terang
                        </span>
                        {appearance === 'light' && <Check className="size-4 text-primary" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateAppearance('dark')} className="justify-between">
                        <span className="flex items-center gap-2">
                            <Moon className="size-4" />
                            Gelap
                        </span>
                        {appearance === 'dark' && <Check className="size-4 text-primary" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateAppearance('system')} className="justify-between">
                        <span className="flex items-center gap-2">
                            <Monitor className="size-4" />
                            Sistem
                        </span>
                        {appearance === 'system' && <Check className="size-4 text-primary" />}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
