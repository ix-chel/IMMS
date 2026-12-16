import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { type User } from '@/types';

export function UserInfo({ user, showEmail = false }: { user?: User | null; showEmail?: boolean }) {
    const getInitials = useInitials();
    const displayName = user?.name || 'Pengguna';

    return (
        <>
            <Avatar className="size-8 overflow-hidden rounded-full border border-border/60">
                <AvatarImage src={user?.avatar} alt={displayName} />
                <AvatarFallback className="rounded-full bg-primary/12 text-xs font-semibold text-primary">
                    {getInitials(displayName)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium text-foreground">{displayName}</span>
                {showEmail && user?.email && <span className="truncate text-xs text-muted-foreground">{user.email}</span>}
            </div>
        </>
    );
}
