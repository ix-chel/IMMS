import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type PaginatedData, type User } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, CalendarClock, Clock, Pencil, Plus, RotateCcw, Store, Trash2, UserCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface StoreSimple {
    id: number;
    name: string;
}

interface ScheduleData {
    id: number;
    store?: { id?: number; name: string };
    scheduled_at: string;
    status: 'scheduled' | 'in_progress' | 'pending' | 'completed' | 'cancelled' | string;
    notes: string | null;
    technician?: { id?: number; name: string };
}

type StatusEntry = string | { value: string; label: string };

interface IndexProps extends PageProps {
    schedules: PaginatedData<ScheduleData>;
    filters: {
        status?: string;
        store_id?: string;
        technician_id?: string;
        date_from?: string;
        date_to?: string;
    };
    stores: StoreSimple[];
    technicians: User[];
    statuses: StatusEntry[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Jadwal Maintenance', href: '/schedules' },
];

const STATUS_LABELS: Record<string, string> = {
    scheduled: 'Terjadwal',
    pending: 'Menunggu',
    in_progress: 'Sedang Dikerjakan',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

function getScheduleBadge(status: string) {
    switch (status) {
        case 'completed':
            return <Badge variant="success">{STATUS_LABELS[status] ?? status}</Badge>;
        case 'in_progress':
            return <Badge variant="info">{STATUS_LABELS[status] ?? status}</Badge>;
        case 'cancelled':
            return <Badge variant="destructive">{STATUS_LABELS[status] ?? status}</Badge>;
        default:
            return <Badge variant="warning">{STATUS_LABELS[status] ?? status}</Badge>;
    }
}

export default function Index({ auth, schedules, filters, stores = [], technicians = [], statuses = [] }: IndexProps) {
    const [selectedStatus, setSelectedStatus] = useState(filters?.status || '');
    const [selectedStore, setSelectedStore] = useState(filters?.store_id ? String(filters.store_id) : '');
    const [selectedTechnician, setSelectedTechnician] = useState(filters?.technician_id ? String(filters.technician_id) : '');
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [deleteTarget, setDeleteTarget] = useState<ScheduleData | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    const normalizedStatuses = useMemo(
        () =>
            statuses.map((s) =>
                typeof s === 'string' ? { value: s, label: STATUS_LABELS[s] ?? s } : { value: s.value, label: STATUS_LABELS[s.value] ?? s.label },
            ),
        [statuses],
    );

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('schedules.index'),
                {
                    status: selectedStatus || undefined,
                    store_id: selectedStore || undefined,
                    technician_id: selectedTechnician || undefined,
                    date_from: dateFrom || undefined,
                    date_to: dateTo || undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [selectedStatus, selectedStore, selectedTechnician, dateFrom, dateTo]);

    const hasFilters = Boolean(selectedStatus || selectedStore || selectedTechnician || dateFrom || dateTo);

    const resetFilters = () => {
        setSelectedStatus('');
        setSelectedStore('');
        setSelectedTechnician('');
        setDateFrom('');
        setDateTo('');
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('schedules.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Jadwal Maintenance" />

            <PageHeader
                title="Jadwal Kunjungan Maintenance"
                description="Atur penugasan teknisi dan pantau ketepatan jadwal perawatan berkala di setiap cabang."
                actions={
                    <Button asChild>
                        <Link href={route('schedules.create')}>
                            <Plus className="size-4" />
                            <span>Tambah Jadwal</span>
                        </Link>
                    </Button>
                }
            />

            {/* Clean Structured Filter Card */}
            <Card className="py-4">
                <CardContent className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs text-muted-foreground">Cabang / Toko</Label>
                            <Select value={selectedStore || 'all'} onValueChange={(val) => setSelectedStore(val === 'all' ? '' : val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Cabang" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">Semua Cabang</SelectItem>
                                        {stores.map((store) => (
                                            <SelectItem key={store.id} value={String(store.id)}>
                                                {store.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs text-muted-foreground">Teknisi</Label>
                            <Select value={selectedTechnician || 'all'} onValueChange={(val) => setSelectedTechnician(val === 'all' ? '' : val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Teknisi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">Semua Teknisi</SelectItem>
                                        {technicians.map((tech) => (
                                            <SelectItem key={tech.id} value={String(tech.id)}>
                                                {tech.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs text-muted-foreground">Status</Label>
                            <Select value={selectedStatus || 'all'} onValueChange={(val) => setSelectedStatus(val === 'all' ? '' : val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {normalizedStatuses.map((st) => (
                                            <SelectItem key={st.value} value={st.value}>
                                                {st.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="date_from" className="text-xs text-muted-foreground">
                                Dari Tanggal
                            </Label>
                            <Input id="date_from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="date_to" className="text-xs text-muted-foreground">
                                Sampai Tanggal
                            </Label>
                            <div className="flex items-center gap-2">
                                <Input id="date_to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                                {hasFilters && (
                                    <Button type="button" variant="ghost" size="icon" onClick={resetFilters} aria-label="Reset filter">
                                        <RotateCcw className="size-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {schedules.data.length === 0 ? (
                <EmptyState
                    icon={CalendarClock}
                    title="Belum ada jadwal maintenance"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan jadwal servis yang cocok dengan kriteria filter di atas.'
                            : 'Buat jadwal perawatan rutin pertama untuk menugaskan teknisi ke cabang.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('schedules.create')}>
                                    <Plus className="size-4" />
                                    <span>Tambah Jadwal</span>
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {schedules.data.map((schedule) => {
                            const dt = new Date(schedule.scheduled_at);
                            const dateStr = dt.toLocaleDateString('id-ID', {
                                weekday: 'short',
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                            });
                            const timeStr = dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

                            return (
                                <Card key={schedule.id} className="hover-lift flex flex-col justify-between">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                                    <Store className="size-4.5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <CardTitle className="truncate text-base">
                                                        <Link
                                                            href={route('schedules.edit', schedule.id)}
                                                            className="hover:text-primary hover:underline"
                                                        >
                                                            {schedule.store?.name || 'Cabang'}
                                                        </Link>
                                                    </CardTitle>
                                                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                        <UserCheck className="size-3.5 shrink-0" />
                                                        <span className="truncate">{schedule.technician?.name || 'Teknisi belum ditunjuk'}</span>
                                                    </p>
                                                </div>
                                            </div>
                                            {getScheduleBadge(schedule.status)}
                                        </div>
                                    </CardHeader>

                                    <CardContent className="flex flex-1 flex-col gap-3 pb-2">
                                        <div className="flex items-center justify-between rounded-lg bg-muted/35 px-3 py-2 text-xs">
                                            <span className="flex items-center gap-1.5 font-medium text-foreground">
                                                <Calendar className="size-3.5 text-primary" />
                                                {dateStr}
                                            </span>
                                            <span className="flex items-center gap-1 font-mono text-muted-foreground">
                                                <Clock className="size-3.5" />
                                                {timeStr}
                                            </span>
                                        </div>

                                        {schedule.notes && (
                                            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{schedule.notes}</p>
                                        )}
                                    </CardContent>

                                    <CardFooter className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-4">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('schedules.edit', schedule.id)}>
                                                <Pencil className="size-3.5" />
                                                <span>Edit Jadwal</span>
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => setDeleteTarget(schedule)}
                                            aria-label="Hapus jadwal"
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    <PaginationBar
                        links={schedules.links}
                        from={schedules.from}
                        to={schedules.to}
                        total={schedules.total}
                        prevUrl={schedules.prev_page_url}
                        nextUrl={schedules.next_page_url}
                    />
                </>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Jadwal Maintenance?"
                description={`Apakah Anda yakin ingin menghapus jadwal kunjungan untuk "${deleteTarget?.store?.name || 'cabang ini'}"?`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
