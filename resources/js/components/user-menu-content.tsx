import { Badge } from '@/components/ui/badge';
import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type User } from '@/types';
import { Link, router } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';

interface UserMenuContentProps {
    user: User;
    roleName?: string | null;
}

export function UserMenuContent({ user, roleName }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-2 py-2 text-left text-sm">
                    <UserInfo user={user} showEmail />
                    {roleName && (
                        <Badge variant="outline" className="ml-auto text-[10px] capitalize">
                            {roleName.replace('-', ' ')}
                        </Badge>
                    )}
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                    <Link className="flex w-full cursor-pointer items-center gap-2" href={route('profile.edit')} as="button" prefetch onClick={cleanup}>
                        <Settings className="size-4" />
                        <span>Pengaturan Akun</span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild variant="destructive">
                <Link className="flex w-full cursor-pointer items-center gap-2" method="post" href={route('logout')} as="button" onClick={handleLogout}>
                    <LogOut className="size-4" />
                    <span>Keluar</span>
                </Link>
            </DropdownMenuItem>
        </>
    );
}
