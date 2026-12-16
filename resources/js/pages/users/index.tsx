import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type PaginationLink, type User } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, RotateCcw, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface UserData extends User {
    roles: string[];
    company?: {
        id?: number;
        name: string;
    } | null;
}

interface IndexProps extends PageProps {
    users: {
        data: UserData[];
        links?: PaginationLink[];
        from?: number;
        to?: number;
        total?: number;
        prev_page_url?: string | null;
        next_page_url?: string | null;
    };
    filters: {
        search?: string;
        role?: string;
        company_id?: string;
    };
    roles: { value: string; label: string }[];
    companies: { id: number; name: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Pengguna & Akses', href: '/users' },
];

const ROLE_VARIANT: Record<string, 'default' | 'info' | 'success' | 'secondary'> = {
    'super-admin': 'default',
    admin: 'info',
    technician: 'success',
    client: 'secondary',
};

export default function Index({ auth, users, filters, roles = [], companies = [] }: IndexProps) {
    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [selectedRole, setSelectedRole] = useState(filters?.role || '');
    const [selectedCompany, setSelectedCompany] = useState(filters?.company_id ? String(filters.company_id) : '');
    const [deleteTarget, setDeleteTarget] = useState<UserData | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('users.index'),
                {
                    search: searchTerm.trim() || undefined,
                    role: selectedRole || undefined,
                    company_id: selectedCompany || undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, selectedRole, selectedCompany]);

    const hasFilters = Boolean(searchTerm || selectedRole || selectedCompany);

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedRole('');
        setSelectedCompany('');
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('users.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Pengguna" />

            <PageHeader
                title="Manajemen Pengguna & Hak Akses"
                description="Kelola akun admin, teknisi lapangan, serta perwakilan perusahaan klien."
                actions={
                    <Button asChild>
                        <Link href={route('users.create')}>
                            <UserPlus className="size-4" />
                            <span>Tambah Pengguna</span>
                        </Link>
                    </Button>
                }
            />

            {/* Filter Bar */}
            <Card className="py-4">
                <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="relative lg:col-span-5">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari nama atau alamat email pengguna..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="lg:col-span-3">
                        <Select value={selectedRole || 'all'} onValueChange={(val) => setSelectedRole(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter role pengguna">
                                <SelectValue placeholder="Semua Peran (Role)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Peran</SelectItem>
                                    {roles.map((role) => (
                                        <SelectItem key={role.value} value={role.value}>
                                            {role.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-2 lg:col-span-4">
                        <Select value={selectedCompany || 'all'} onValueChange={(val) => setSelectedCompany(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter perusahaan">
                                <SelectValue placeholder="Semua Perusahaan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Perusahaan</SelectItem>
                                    {companies.map((company) => (
                                        <SelectItem key={company.id} value={String(company.id)}>
                                            {company.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        {hasFilters && (
                            <Button type="button" variant="ghost" size="icon" onClick={resetFilters} aria-label="Reset filter">
                                <RotateCcw className="size-4" />
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {users.data.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="Tidak ada pengguna ditemukan"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan akun pengguna yang cocok dengan filter pencarian.'
                            : 'Tambahkan akun pengguna baru untuk memberikan akses ke sistem IMMS.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('users.create')}>
                                    <UserPlus className="size-4" />
                                    <span>Tambah Pengguna</span>
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <Card>
                    <CardContent className="flex flex-col gap-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Pengguna</TableHead>
                                    <TableHead>Alamat Email</TableHead>
                                    <TableHead>Peran (Role)</TableHead>
                                    <TableHead>Perusahaan</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium text-foreground">{user.name}</TableCell>
                                        <TableCell className="text-muted-foreground">{user.email}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {(user.roles || []).map((role) => (
                                                    <Badge key={role} variant={ROLE_VARIANT[role] ?? 'outline'} className="capitalize">
                                                        {role.replace('-', ' ')}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{user.company?.name || 'Internal / Pusat'}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center justify-end gap-1">
                                                <Button variant="ghost" size="icon" className="size-8" asChild>
                                                    <Link href={route('users.edit', user.id)} aria-label={`Edit ${user.name}`}>
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                </Button>
                                                {auth?.user?.id !== user.id && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() => setDeleteTarget(user)}
                                                        aria-label={`Hapus ${user.name}`}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <PaginationBar
                            links={users.links}
                            from={users.from}
                            to={users.to}
                            total={users.total}
                            prevUrl={users.prev_page_url}
                            nextUrl={users.next_page_url}
                        />
                    </CardContent>
                </Card>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Akun Pengguna?"
                description={`Apakah Anda yakin ingin menghapus akun "${deleteTarget?.name}" (${deleteTarget?.email})?`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
