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
import { type BreadcrumbItem, type FeedbackData, type FeedbackStatus, type FeedbackType, type OptionType, type PageProps, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, MessageSquarePlus, MessagesSquare, Pencil, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type FeedbackRow = Pick<FeedbackData, 'id' | 'user_id' | 'user' | 'store' | 'comment' | 'type' | 'status' | 'created_at'>;

interface IndexProps extends PageProps {
    feedbackItems: PaginatedData<FeedbackRow>;
    filters: Record<string, string>;
    feedbackTypes: OptionType[];
    feedbackStatuses: OptionType[];
    canCreate: boolean;
    canModerate: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Feedback & Tiket', href: '/feedback' },
];

const TYPE_LABELS: Record<string, string> = {
    suggestion: 'Saran',
    complaint: 'Keluhan',
    praise: 'Apresiasi',
};

const STATUS_LABELS: Record<string, string> = {
    pending: 'Menunggu',
    in_progress: 'Diproses',
    resolved: 'Selesai',
    closed: 'Ditutup',
};

function getTypeBadge(type: FeedbackType | string) {
    switch (type) {
        case 'complaint':
            return <Badge variant="destructive">{TYPE_LABELS[type] ?? type}</Badge>;
        case 'praise':
            return <Badge variant="success">{TYPE_LABELS[type] ?? type}</Badge>;
        default:
            return <Badge variant="info">{TYPE_LABELS[type] ?? type}</Badge>;
    }
}

function getStatusBadge(status: FeedbackStatus | string) {
    switch (status) {
        case 'resolved':
            return <Badge variant="success">{STATUS_LABELS[status] ?? status}</Badge>;
        case 'in_progress':
            return <Badge variant="info">{STATUS_LABELS[status] ?? status}</Badge>;
        case 'closed':
            return <Badge variant="secondary">{STATUS_LABELS[status] ?? status}</Badge>;
        default:
            return <Badge variant="warning">{STATUS_LABELS[status] ?? status}</Badge>;
    }
}

export default function FeedbackIndex({
    auth,
    feedbackItems,
    filters: initialFilters,
    feedbackTypes = [],
    feedbackStatuses = [],
    canCreate,
    canModerate,
}: IndexProps) {
    const [search, setSearch] = useState(initialFilters?.search || '');
    const [type, setType] = useState(initialFilters?.type || '');
    const [status, setStatus] = useState(initialFilters?.status || '');
    const [deleteTarget, setDeleteTarget] = useState<FeedbackRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('feedback.index'),
                {
                    search: search.trim() || undefined,
                    type: type || undefined,
                    status: status || undefined,
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, type, status]);

    const hasFilters = Boolean(search || type || status);

    const resetFilters = () => {
        setSearch('');
        setType('');
        setStatus('');
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('feedback.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Feedback & Tiket Layanan" />

            <PageHeader
                title="Feedback & Tiket Layanan"
                description="Kelola masukan, laporan kendala kualitas air, dan tanggapan tindak lanjut tim operasional."
                actions={
                    canCreate ? (
                        <Button asChild>
                            <Link href={route('feedback.create')}>
                                <MessageSquarePlus className="size-4" />
                                <span>Kirim Feedback</span>
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            {/* Filter Bar */}
            <Card className="py-4">
                <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="relative lg:col-span-5">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari isi pesan, pengirim, atau cabang..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="lg:col-span-3">
                        <Select value={type || 'all'} onValueChange={(val) => setType(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter tipe feedback">
                                <SelectValue placeholder="Semua Tipe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Tipe</SelectItem>
                                    {feedbackTypes.map((ft) => (
                                        <SelectItem key={String(ft.value)} value={String(ft.value)}>
                                            {TYPE_LABELS[String(ft.value)] ?? ft.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-2 lg:col-span-4">
                        <Select value={status || 'all'} onValueChange={(val) => setStatus(val === 'all' ? '' : val)}>
                            <SelectTrigger aria-label="Filter status feedback">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    {feedbackStatuses.map((fs) => (
                                        <SelectItem key={String(fs.value)} value={String(fs.value)}>
                                            {STATUS_LABELS[String(fs.value)] ?? fs.label}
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

            {feedbackItems.data.length === 0 ? (
                <EmptyState
                    icon={MessagesSquare}
                    title="Belum ada pesan feedback"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan pesan feedback yang sesuai dengan filter pencarian.'
                            : 'Kirimkan saran, keluhan, atau apresiasi terkait layanan perawatan filter air.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filter
                            </Button>
                        ) : canCreate ? (
                            <Button asChild>
                                <Link href={route('feedback.create')}>
                                    <MessageSquarePlus className="size-4" />
                                    <span>Kirim Feedback</span>
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />
            ) : (
                <Card>
                    <CardContent className="flex flex-col gap-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Pesan & Cabang</TableHead>
                                    <TableHead>Pengirim</TableHead>
                                    <TableHead>Tipe</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {feedbackItems.data.map((item) => {
                                    const canDelete = canModerate || auth?.user?.id === item.user_id;
                                    return (
                                        <TableRow key={item.id}>
                                            <TableCell className="max-w-xs whitespace-normal">
                                                <Link
                                                    href={route('feedback.show', item.id)}
                                                    className="line-clamp-2 font-medium text-foreground hover:text-primary hover:underline"
                                                >
                                                    {item.comment}
                                                </Link>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    Cabang: {item.store?.name || 'Umum'}
                                                </p>
                                            </TableCell>
                                            <TableCell className="text-sm text-foreground">{item.user?.name || 'Anonim'}</TableCell>
                                            <TableCell>{getTypeBadge(item.type)}</TableCell>
                                            <TableCell>{getStatusBadge(item.status)}</TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {new Date(item.created_at).toLocaleDateString('id-ID', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="size-8" asChild>
                                                        <Link href={route('feedback.show', item.id)} aria-label="Lihat detail feedback">
                                                            <Eye className="size-4" />
                                                        </Link>
                                                    </Button>
                                                    {canModerate && (
                                                        <Button variant="ghost" size="icon" className="size-8" asChild>
                                                            <Link href={route('feedback.edit', item.id)} aria-label="Tanggapi feedback">
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        </Button>
                                                    )}
                                                    {canDelete && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            onClick={() => setDeleteTarget(item)}
                                                            aria-label="Hapus feedback"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        <PaginationBar
                            links={feedbackItems.links}
                            from={feedbackItems.from}
                            to={feedbackItems.to}
                            total={feedbackItems.total}
                            prevUrl={feedbackItems.prev_page_url}
                            nextUrl={feedbackItems.next_page_url}
                        />
                    </CardContent>
                </Card>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Feedback?"
                description="Apakah Anda yakin ingin menghapus pesan feedback ini?"
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
