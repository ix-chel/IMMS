import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type PageProps, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building2, Eye, Mail, MapPin, Pencil, Phone, Plus, Search, Store, Trash2, UserCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface StoreData {
    id: number;
    name: string;
    address: string;
}

interface CompanyData {
    id: number;
    name: string;
    address: string;
    phone: string;
    email?: string;
    registration_number?: string;
    contact_person_name?: string;
    contact_person_email?: string;
    contact_person_phone?: string;
    stores: StoreData[];
}

interface IndexProps extends PageProps {
    companies: PaginatedData<CompanyData>;
    filters: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Perusahaan', href: '/companies' },
];

export default function Index({ auth, companies, filters }: IndexProps) {
    const [search, setSearch] = useState(filters?.search || '');
    const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(companies.data[0] ?? null);
    const [deleteTarget, setDeleteTarget] = useState<CompanyData | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('companies.index'),
                { search: search.trim() || undefined },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        setSelectedCompany((prev) => {
            if (companies.data.length === 0) return null;
            if (!prev) return companies.data[0];
            return companies.data.find((c) => c.id === prev.id) ?? companies.data[0];
        });
    }, [companies.data]);

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('companies.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Daftar Perusahaan" />

            <PageHeader
                title="Manajemen Perusahaan Klien"
                description="Kelola data korporat, kontak PIC, serta daftar cabang dan toko di bawah naungan setiap perusahaan."
                actions={
                    <Button asChild>
                        <Link href={route('companies.create')}>
                            <Plus className="size-4" />
                            <span>Tambah Perusahaan</span>
                        </Link>
                    </Button>
                }
            />

            {/* Search Filter Card */}
            <Card className="py-4">
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari nama perusahaan, alamat, atau PIC..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 pr-8"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus pencarian"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </div>
                    <Badge variant="secondary" className="w-fit">
                        Total: {companies.total ?? companies.data.length} Perusahaan
                    </Badge>
                </CardContent>
            </Card>

            {companies.data.length === 0 ? (
                <EmptyState
                    icon={Building2}
                    title="Belum ada data perusahaan"
                    description={
                        search
                            ? `Tidak ditemukan perusahaan yang cocok dengan kata kunci "${search}".`
                            : 'Tambahkan perusahaan klien pertama Anda untuk mulai memetakan lokasi cabang dan unit filter.'
                    }
                    action={
                        search ? (
                            <Button variant="outline" onClick={() => setSearch('')}>
                                Reset Pencarian
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('companies.create')}>
                                    <Plus className="size-4" />
                                    <span>Tambah Perusahaan</span>
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Companies Table */}
                    <Card className="xl:col-span-7">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Daftar Perusahaan</CardTitle>
                            <CardDescription>Pilih baris untuk meninjau detail perusahaan dan cabang terkait.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Perusahaan</TableHead>
                                        <TableHead>Kontak PIC</TableHead>
                                        <TableHead className="text-center">Cabang</TableHead>
                                        <TableHead className="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {companies.data.map((company) => {
                                        const isSelected = selectedCompany?.id === company.id;
                                        return (
                                            <TableRow
                                                key={company.id}
                                                onClick={() => setSelectedCompany(company)}
                                                className={cn('cursor-pointer', isSelected && 'bg-accent/60 hover:bg-accent/70')}
                                            >
                                                <TableCell className="max-w-[220px] whitespace-normal">
                                                    <p className="font-semibold text-foreground">{company.name}</p>
                                                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                                        {company.address || 'Alamat belum diisi'}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    <p className="text-sm font-medium text-foreground">{company.contact_person_name || '—'}</p>
                                                    <p className="text-xs text-muted-foreground">{company.contact_person_phone || company.phone || '—'}</p>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline">{company.stores?.length ?? 0}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                                    <div className="inline-flex items-center justify-end gap-1">
                                                        <Button variant="ghost" size="icon" className="size-8" asChild>
                                                            <Link href={route('companies.edit', company.id)} aria-label={`Edit ${company.name}`}>
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            onClick={() => setDeleteTarget(company)}
                                                            aria-label={`Hapus ${company.name}`}
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>

                            <PaginationBar
                                links={companies.links}
                                from={companies.from}
                                to={companies.to}
                                total={companies.total}
                                prevUrl={companies.prev_page_url}
                                nextUrl={companies.next_page_url}
                            />
                        </CardContent>
                    </Card>

                    {/* Company Inspector Detail Card */}
                    <div className="xl:col-span-5">
                        {selectedCompany && (
                            <Card className="sticky top-20">
                                <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-border/60 pb-4">
                                    <div className="min-w-0">
                                        <Badge variant="info" className="mb-1.5">
                                            Detail Perusahaan
                                        </Badge>
                                        <CardTitle className="truncate text-lg">{selectedCompany.name}</CardTitle>
                                        {selectedCompany.registration_number && (
                                            <CardDescription className="mt-0.5 font-mono text-xs">
                                                No. Reg: {selectedCompany.registration_number}
                                            </CardDescription>
                                        )}
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={route('companies.edit', selectedCompany.id)}>
                                            <Pencil className="size-3.5" />
                                            <span>Edit</span>
                                        </Link>
                                    </Button>
                                </CardHeader>

                                <CardContent className="flex flex-col gap-5 pt-1">
                                    <div className="grid gap-3 rounded-lg border border-border/70 bg-muted/25 p-3.5 text-sm">
                                        <div className="flex items-start gap-2.5">
                                            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                            <span className="text-foreground">{selectedCompany.address || 'Alamat belum tercatat'}</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <Phone className="size-4 shrink-0 text-muted-foreground" />
                                            <span className="text-foreground">{selectedCompany.phone || '—'}</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <Mail className="size-4 shrink-0 text-muted-foreground" />
                                            <span className="truncate text-foreground">{selectedCompany.email || '—'}</span>
                                        </div>
                                        <div className="flex items-start gap-2.5 border-t border-border/60 pt-2.5">
                                            <UserCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                                            <div className="min-w-0 text-xs">
                                                <p className="font-semibold text-foreground">
                                                    PIC: {selectedCompany.contact_person_name || 'Belum diatur'}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {selectedCompany.contact_person_phone || '—'}
                                                    {selectedCompany.contact_person_email ? ` • ${selectedCompany.contact_person_email}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center justify-between">
                                            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <Store className="size-4 text-primary" />
                                                <span>Cabang Terdaftar ({selectedCompany.stores?.length ?? 0})</span>
                                            </h3>
                                            <Button size="sm" variant="secondary" asChild className="h-8">
                                                <Link href={route('stores.create', { company_id: selectedCompany.id })}>
                                                    <Plus className="size-3.5" />
                                                    <span>Tambah Cabang</span>
                                                </Link>
                                            </Button>
                                        </div>

                                        {selectedCompany.stores && selectedCompany.stores.length > 0 ? (
                                            <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
                                                {selectedCompany.stores.map((store) => (
                                                    <div
                                                        key={store.id}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background p-3 transition-colors hover:bg-muted/40"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-foreground">{store.name}</p>
                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {store.address || 'Alamat belum diisi'}
                                                            </p>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <Button variant="ghost" size="icon" className="size-7" asChild>
                                                                <Link href={route('stores.show', store.id)} aria-label={`Lihat ${store.name}`}>
                                                                    <Eye className="size-3.5" />
                                                                </Link>
                                                            </Button>
                                                            <Button variant="ghost" size="icon" className="size-7" asChild>
                                                                <Link href={route('stores.edit', store.id)} aria-label={`Edit ${store.name}`}>
                                                                    <Pencil className="size-3.5" />
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                                                Belum ada cabang atau toko untuk perusahaan ini.
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Perusahaan?"
                description={`Apakah Anda yakin ingin menghapus perusahaan "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
