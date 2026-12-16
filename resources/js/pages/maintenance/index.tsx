import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginationLink } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ClipboardCheck, Eye, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface MaintenanceReportRow {
    id: number;
    store_name?: string;
    technician_name?: string;
    store?: { id: number; name: string };
    technician?: { id: number; name: string };
    equipment_status?: 'good' | 'needs_attention' | 'broken' | string;
    filter_changed?: boolean;
    status: 'pending' | 'approved' | 'revision' | 'revision_needed' | string;
    created_at: string;
    notes?: string | null;
    description?: string | null;
}

interface Props {
    reports: {
        data: MaintenanceReportRow[];
        links?: PaginationLink[];
        from?: number;
        to?: number;
        total?: number;
        prev_page_url?: string | null;
        next_page_url?: string | null;
    };
    filters?: {
        status?: string;
        store_id?: string;
    };
    stores?: { id: number; name: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Laporan Maintenance', href: '/maintenancereport' },
];

function getStatusBadge(status: string) {
    switch (status) {
        case 'approved':
            return <Badge variant="success">Disetujui</Badge>;
        case 'revision':
        case 'revision_needed':
            return <Badge variant="destructive">Perlu Revisi</Badge>;
        default:
            return <Badge variant="warning">Menunggu Review</Badge>;
    }
}

function getEquipmentBadge(eq?: string) {
    switch (eq) {
        case 'good':
            return <Badge variant="success">Normal</Badge>;
        case 'needs_attention':
            return <Badge variant="warning">Perlu Perhatian</Badge>;
        case 'broken':
            return <Badge variant="destructive">Rusak</Badge>;
        default:
            return <span className="text-xs text-muted-foreground">—</span>;
    }
}

export default function MaintenanceReportsIndex({ reports, filters, stores = [] }: Props) {
    const [status, setStatus] = useState(filters?.status || '');
    const [storeId, setStoreId] = useState(filters?.store_id ? String(filters.store_id) : '');
    const [deleteTarget, setDeleteTarget] = useState<MaintenanceReportRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        router.get(
            route('maintenance.index'),
            {
                status: status || undefined,
                store_id: storeId || undefined,
            },
            { preserveState: true, replace: true, preserveScroll: true },
        );
    }, [status, storeId]);

    const hasFilters = Boolean(status || storeId);

    const resetFilters = () => {
        setStatus('');
        setStoreId('');
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('maintenance.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Maintenance" />

            <PageHeader
                title="Laporan Servis & Maintenance"
                description="Tinjau hasil kunjungan teknisi, status kondisi mesin filter, serta persetujuan laporan perawatan."
                actions={
                    <Button asChild>
                        <Link href={route('maintenance.create')}>
                            <Plus className="size-4" />
                            <span>Buat Laporan Baru</span>
                        </Link>
                    </Button>
                }
            />

            {/* Filter Bar */}
            <Card className="py-4">
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {stores.length > 0 && (
                        <div className="sm:w-64">
                            <Select value={storeId || 'all'} onValueChange={(val) => setStoreId(val === 'all' ? '' : val)}>
                                <SelectTrigger aria-label="Filter cabang">
                                    <SelectValue placeholder="Semua Cabang" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">Semua Cabang</SelectItem>
                                        {stores.map((s) => (
                                            <SelectItem key={s.id} value={String(s.id)}>
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="sm:w-56">
                        <Select value={status || 'all'} onValueChange={(val) => setStatus(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter status laporan">
                                <SelectValue placeholder="Semua Status Laporan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="pending">Menunggu Review</SelectItem>
                                    <SelectItem value="approved">Disetujui</SelectItem>
                                    <SelectItem value="revision_needed">Perlu Revisi</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {hasFilters && (
                        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                            <RotateCcw className="size-3.5" />
                            <span>Reset Filter</span>
                        </Button>
                    )}
                </CardContent>
            </Card>

            {reports.data.length === 0 ? (
                <EmptyState
                    icon={ClipboardCheck}
                    title="Belum ada laporan maintenance"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan laporan maintenance untuk filter yang dipilih.'
                            : 'Laporan hasil perawatan filter air dari teknisi akan tampil di halaman ini.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('maintenance.create')}>
                                    <Plus className="size-4" />
                                    <span>Buat Laporan Baru</span>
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
                                    <TableHead>Cabang & Tanggal</TableHead>
                                    <TableHead>Teknisi</TableHead>
                                    <TableHead>Kondisi Unit</TableHead>
                                    <TableHead>Catatan Servis</TableHead>
                                    <TableHead>Status Review</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reports.data.map((report) => {
                                    const storeLabel = report.store?.name || report.store_name || `Cabang #${report.id}`;
                                    const techLabel = report.technician?.name || report.technician_name || '—';
                                    const summary = report.notes || report.description || 'Tidak ada catatan tambahan.';

                                    return (
                                        <TableRow key={report.id}>
                                            <TableCell>
                                                <p className="font-medium text-foreground">{storeLabel}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(report.created_at).toLocaleDateString('id-ID', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    })}
                                                </p>
                                            </TableCell>
                                            <TableCell className="text-sm text-foreground">{techLabel}</TableCell>
                                            <TableCell>{getEquipmentBadge(report.equipment_status)}</TableCell>
                                            <TableCell className="max-w-xs whitespace-normal">
                                                <p className="line-clamp-2 text-xs text-muted-foreground">{summary}</p>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(report.status)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <Button variant="outline" size="sm" asChild className="h-8">
                                                        <Link href={route('maintenance.show', report.id)}>
                                                            <Eye className="size-3.5" />
                                                            <span>Detail</span>
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() => setDeleteTarget(report)}
                                                        aria-label="Hapus laporan"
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
                            links={reports.links}
                            from={reports.from}
                            to={reports.to}
                            total={reports.total}
                            prevUrl={reports.prev_page_url}
                            nextUrl={reports.next_page_url}
                        />
                    </CardContent>
                </Card>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Laporan Maintenance?"
                description="Apakah Anda yakin ingin menghapus laporan servis ini beserta foto dokumentasinya?"
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
