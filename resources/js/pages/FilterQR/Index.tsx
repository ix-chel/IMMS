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
import { type BreadcrumbItem, type PaginationLink } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Download, Eye, Plus, QrCode, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface FilterQRItem {
    id: number;
    qr_code: string;
    status: 'active' | 'inactive' | 'expired' | string;
    last_scan_at: string | null;
    installation_date: string | null;
    expiry_date: string | null;
    store?: {
        id: number;
        name: string;
        address: string;
        contact_person: string;
    };
    filter?: {
        id: number;
        name: string;
        type: string;
    };
    contact_person?: string;
    contact_phone?: string;
    contact_email?: string;
}

interface Props {
    qrs: {
        data: FilterQRItem[];
        links?: PaginationLink[];
        from?: number;
        to?: number;
        total?: number;
        prev_page_url?: string | null;
        next_page_url?: string | null;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'QR Code Filter', href: '/FilterQR' },
];

function formatDate(dateStr: string | null) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function FilterQRIndex({ qrs, filters }: Props) {
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [deleteTarget, setDeleteTarget] = useState<FilterQRItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('FilterQR.index'),
                {
                    search: search.trim() || undefined,
                    status: status || undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search, status]);

    const hasFilters = Boolean(search || status);

    const resetFilters = () => {
        setSearch('');
        setStatus('');
    };

    const getStatusBadge = (st: string) => {
        switch (st) {
            case 'active':
                return <Badge variant="success">Aktif</Badge>;
            case 'expired':
                return <Badge variant="destructive">Kedaluwarsa</Badge>;
            default:
                return <Badge variant="secondary">Nonaktif</Badge>;
        }
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('FilterQR.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen QR Code Filter" />

            <PageHeader
                title="Manajemen QR Code Unit Filter"
                description="Kelola identitas QR per unit filter air, masa berlaku media, serta riwayat pemindaian teknisi."
                actions={
                    <Button asChild>
                        <Link href={route('FilterQR.create')}>
                            <Plus className="size-4" />
                            <span>Buat QR Filter</span>
                        </Link>
                    </Button>
                }
            />

            {/* Filter Bar */}
            <Card className="py-4">
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari kode QR, nama cabang, atau tipe filter..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="flex items-center gap-2 sm:w-56">
                        <Select value={status || 'all'} onValueChange={(val) => setStatus(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter status QR">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="active">Aktif</SelectItem>
                                    <SelectItem value="inactive">Nonaktif</SelectItem>
                                    <SelectItem value="expired">Kedaluwarsa</SelectItem>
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

            {qrs.data.length === 0 ? (
                <EmptyState
                    icon={QrCode}
                    title="Belum ada QR Code unit filter"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan QR Code yang cocok dengan pencarian atau filter status.'
                            : 'Buat QR Code unit pertama untuk menghubungkan mesin filter dengan lokasi toko.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('FilterQR.create')}>
                                    <Plus className="size-4" />
                                    <span>Buat QR Filter</span>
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
                                    <TableHead>Kode QR & Unit Filter</TableHead>
                                    <TableHead>Lokasi Cabang</TableHead>
                                    <TableHead>Kontak PIC</TableHead>
                                    <TableHead>Instalasi & Masa Berlaku</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {qrs.data.map((qr) => (
                                    <TableRow key={qr.id}>
                                        <TableCell>
                                            <p className="font-mono text-xs font-semibold text-primary">{qr.qr_code}</p>
                                            <p className="mt-0.5 text-sm font-medium text-foreground">{qr.filter?.name || 'Unit Filter'}</p>
                                            {qr.filter?.type && <p className="text-xs text-muted-foreground">{qr.filter.type}</p>}
                                        </TableCell>
                                        <TableCell className="max-w-[220px] whitespace-normal">
                                            <p className="font-medium text-foreground">{qr.store?.name || '—'}</p>
                                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{qr.store?.address || '—'}</p>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-sm font-medium text-foreground">
                                                {qr.contact_person || qr.store?.contact_person || '—'}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{qr.contact_phone || qr.contact_email || '—'}</p>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-xs text-foreground">Pasang: {formatDate(qr.installation_date)}</p>
                                            <p className="text-xs text-muted-foreground">Exp: {formatDate(qr.expiry_date)}</p>
                                            {qr.last_scan_at && (
                                                <p className="mt-0.5 text-[11px] text-primary">Scan: {formatDate(qr.last_scan_at)}</p>
                                            )}
                                        </TableCell>
                                        <TableCell>{getStatusBadge(qr.status)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center justify-end gap-1">
                                                <Button variant="ghost" size="icon" className="size-8" asChild>
                                                    <Link href={route('FilterQR.show', qr.id)} aria-label={`Lihat detail ${qr.qr_code}`}>
                                                        <Eye className="size-4" />
                                                    </Link>
                                                </Button>
                                                <Button variant="ghost" size="icon" className="size-8" asChild>
                                                    <a
                                                        href={route('FilterQR.download', { filterQR: qr.id })}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`Unduh ${qr.qr_code}`}
                                                    >
                                                        <Download className="size-4" />
                                                    </a>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => setDeleteTarget(qr)}
                                                    aria-label={`Hapus ${qr.qr_code}`}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <PaginationBar
                            links={qrs.links}
                            from={qrs.from}
                            to={qrs.to}
                            total={qrs.total}
                            prevUrl={qrs.prev_page_url}
                            nextUrl={qrs.next_page_url}
                        />
                    </CardContent>
                </Card>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus QR Code Filter?"
                description={`Apakah Anda yakin ingin menghapus kode QR "${deleteTarget?.qr_code}"?`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
