import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building2, Eye, MapPin, Pencil, Plus, QrCode, RotateCcw, Search, Store, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface CompanySimple {
    id: number;
    name: string;
}

interface StoreData {
    id: number;
    name: string;
    address: string | null;
    city?: string | null;
    status?: 'active' | 'inactive' | string;
    company?: CompanySimple;
    created_at?: string;
}

interface StoresIndexProps extends PageProps {
    stores: PaginatedData<StoreData>;
    filters: {
        search?: string;
        company_id?: string;
        status?: string;
        sort_by?: string;
        sort_direction?: string;
    };
    companies: CompanySimple[];
    storeStatuses?: { value: string; label: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Cabang & Toko', href: '/stores' },
];

export default function Index({ auth, stores, filters, companies, storeStatuses }: StoresIndexProps) {
    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [selectedCompany, setSelectedCompany] = useState(filters?.company_id || '');
    const [selectedStatus, setSelectedStatus] = useState(filters?.status || '');
    const [deleteTarget, setDeleteTarget] = useState<StoreData | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    const statusOptions = useMemo(
        () =>
            storeStatuses && storeStatuses.length > 0
                ? storeStatuses
                : [
                      { value: 'active', label: 'Aktif' },
                      { value: 'inactive', label: 'Nonaktif' },
                  ],
        [storeStatuses],
    );

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('stores.index'),
                {
                    search: searchTerm.trim() || undefined,
                    company_id: selectedCompany || undefined,
                    status: selectedStatus || undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, selectedCompany, selectedStatus]);

    const visibleStores = useMemo(() => {
        if (!selectedStatus) return stores.data;
        return stores.data.filter((s) => !s.status || s.status === selectedStatus);
    }, [stores.data, selectedStatus]);

    const hasFilters = Boolean(searchTerm || selectedCompany || selectedStatus);

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedCompany('');
        setSelectedStatus('');
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('stores.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Cabang & Toko" />

            <PageHeader
                title="Manajemen Cabang & Toko"
                description="Pantau lokasi titik instalasi filter air, asosiasi perusahaan, serta kode QR masing-masing cabang."
                actions={
                    <>
                        <Button variant="outline" asChild>
                            <Link href={route('stores.qrcodes.index')}>
                                <QrCode className="size-4" />
                                <span>Daftar QR Toko</span>
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={route('stores.create')}>
                                <Plus className="size-4" />
                                <span>Tambah Cabang</span>
                            </Link>
                        </Button>
                    </>
                }
            />

            {/* Filter Bar */}
            <Card className="py-4">
                <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="relative lg:col-span-5">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari nama cabang, kota, atau alamat..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="lg:col-span-4">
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
                    </div>

                    <div className="flex items-center gap-2 lg:col-span-3">
                        <Select value={selectedStatus || 'all'} onValueChange={(val) => setSelectedStatus(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter status">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    {statusOptions.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        {hasFilters && (
                            <Button type="button" variant="ghost" size="icon" onClick={resetFilters} title="Reset filter" aria-label="Reset filter">
                                <RotateCcw className="size-4" />
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {visibleStores.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="Tidak ada cabang ditemukan"
                    description={
                        hasFilters
                            ? 'Tidak ada cabang yang cocok dengan kombinasi filter saat ini.'
                            : 'Tambahkan lokasi cabang atau toko pertama untuk mulai mengelola perangkat filter air.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('stores.create')}>
                                    <Plus className="size-4" />
                                    <span>Tambah Cabang</span>
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {visibleStores.map((store) => {
                            const isActive = !store.status || store.status === 'active';
                            return (
                                <Card key={store.id} className="hover-lift flex flex-col justify-between">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <CardTitle className="truncate text-base">
                                                    <Link href={route('stores.show', store.id)} className="hover:text-primary hover:underline">
                                                        {store.name}
                                                    </Link>
                                                </CardTitle>
                                                <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                                                    <Building2 className="size-3.5 shrink-0" />
                                                    <span className="truncate">{store.company?.name || 'Tanpa Perusahaan'}</span>
                                                </p>
                                            </div>
                                            <Badge variant={isActive ? 'success' : 'secondary'}>{isActive ? 'Aktif' : 'Nonaktif'}</Badge>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="flex-1 pb-2">
                                        <div className="flex items-start gap-2 rounded-lg bg-muted/35 p-3 text-xs text-muted-foreground">
                                            <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                            <span className="line-clamp-2">
                                                {store.address || 'Alamat belum dicantumkan'}
                                                {store.city ? `, ${store.city}` : ''}
                                            </span>
                                        </div>
                                    </CardContent>

                                    <CardFooter className="flex items-center justify-between gap-2 border-t border-border/60 pt-4">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('stores.show', store.id)}>
                                                <Eye className="size-3.5" />
                                                <span>Detail</span>
                                            </Link>
                                        </Button>

                                        <div className="flex items-center gap-1.5">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={route('stores.edit', store.id)}>
                                                    <Pencil className="size-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                onClick={() => setDeleteTarget(store)}
                                                aria-label={`Hapus cabang ${store.name}`}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    <PaginationBar
                        links={stores.links}
                        from={stores.from}
                        to={stores.to}
                        total={stores.total}
                        prevUrl={stores.prev_page_url}
                        nextUrl={stores.next_page_url}
                    />
                </>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Cabang / Toko?"
                description={`Apakah Anda yakin ingin menghapus cabang "${deleteTarget?.name}"? Seluruh data terkait lokasi ini akan ikut terhapus.`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
