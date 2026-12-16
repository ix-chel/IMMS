import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { AlertCircle, Building2, Calendar, CheckCircle2, Loader2, RotateCcw, User as UserIcon, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';

interface MaintenanceReportDetail {
    id: number;
    store_name?: string;
    technician_name?: string;
    store?: { id: number; name: string; address?: string };
    technician?: { id: number; name: string };
    status: 'pending' | 'approved' | 'revision' | 'revision_needed' | string;
    equipment_status?: 'good' | 'needs_attention' | 'broken' | string;
    filter_changed?: boolean;
    filter_type?: string | null;
    created_at: string;
    notes?: string | null;
    filter_condition_notes?: string | null;
    admin_notes?: string | null;
    description?: string | null;
    maintenance_type?: string | null;
    findings?: string | null;
    actions_taken?: string | null;
    recommendations?: string | null;
    photo_paths?: string | string[] | null;
    photo_path?: string | null;
    images?: string[];
}

interface Props {
    report: MaintenanceReportDetail;
    canApprove?: boolean;
}

export default function ShowMaintenanceReport({ report, canApprove }: Props) {
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name;
    const allowApprove = canApprove ?? (!roleName || roleName === 'super-admin' || roleName === 'admin');

    const [isApproving, setIsApproving] = useState(false);
    const [revisionOpen, setRevisionOpen] = useState(false);
    const [revisionNotes, setRevisionNotes] = useState('');
    const [isRequestingRevision, setIsRequestingRevision] = useState(false);

    const storeLabel = report.store?.name || report.store_name || `Cabang #${report.id}`;
    const techLabel = report.technician?.name || report.technician_name || 'Teknisi';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Laporan Maintenance', href: '/maintenancereport' },
        { title: `Laporan #${report.id}`, href: `/maintenancereport/${report.id}` },
    ];

    const photos = useMemo(() => {
        if (Array.isArray(report.images) && report.images.length > 0) return report.images;
        if (Array.isArray(report.photo_paths)) return report.photo_paths.map((p) => (p.startsWith('http') || p.startsWith('/') ? p : `/storage/${p}`));
        if (typeof report.photo_paths === 'string') {
            try {
                const parsed = JSON.parse(report.photo_paths);
                if (Array.isArray(parsed)) {
                    return parsed.map((p: string) => (p.startsWith('http') || p.startsWith('/') ? p : `/storage/${p}`));
                }
            } catch {
                return [`/storage/${report.photo_paths}`];
            }
        }
        if (report.photo_path) {
            return [report.photo_path.startsWith('/') ? report.photo_path : `/storage/${report.photo_path}`];
        }
        return [];
    }, [report]);

    const statusBadge =
        report.status === 'approved' ? (
            <Badge variant="success">Disetujui</Badge>
        ) : report.status === 'revision' || report.status === 'revision_needed' ? (
            <Badge variant="destructive">Perlu Revisi</Badge>
        ) : (
            <Badge variant="warning">Menunggu Review</Badge>
        );

    const handleApprove = () => {
        setIsApproving(true);
        router.post(
            route('maintenance.approve', report.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsApproving(false),
            },
        );
    };

    const handleRequestRevision = (e: React.FormEvent) => {
        e.preventDefault();
        setIsRequestingRevision(true);
        router.post(
            route('maintenance.revision', report.id),
            { notes: revisionNotes },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRevisionOpen(false);
                    setRevisionNotes('');
                },
                onFinish: () => setIsRequestingRevision(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Laporan Maintenance #${report.id}`} />

            <PageHeader
                title={`Laporan Servis #${report.id} — ${storeLabel}`}
                description={`Dilaporkan oleh ${techLabel} pada ${new Date(report.created_at).toLocaleString('id-ID')}`}
                backHref={route('maintenance.index')}
                backLabel="Kembali ke Daftar Laporan"
                badge={statusBadge}
                actions={
                    allowApprove && report.status === 'pending' ? (
                        <>
                            <Button variant="outline" onClick={() => setRevisionOpen(true)} disabled={isApproving}>
                                <RotateCcw className="size-4" />
                                <span>Minta Revisi</span>
                            </Button>
                            <Button onClick={handleApprove} disabled={isApproving}>
                                {isApproving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                                <span>Setujui Laporan</span>
                            </Button>
                        </>
                    ) : undefined
                }
            />

            {report.admin_notes && (
                <Card className="border-amber-500/40 bg-amber-500/10 py-4">
                    <CardContent className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div className="text-sm">
                            <p className="font-semibold text-foreground">Catatan Revisi Admin</p>
                            <p className="mt-0.5 text-muted-foreground">{report.admin_notes}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Summary Metadata Card */}
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle className="text-base">Informasi Kunjungan</CardTitle>
                        <CardDescription>Ringkasan unit dan petugas lapangan.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4 text-sm">
                        <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
                            <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Lokasi Cabang</p>
                                <p className="font-semibold text-foreground">{storeLabel}</p>
                                {report.store?.address && <p className="mt-0.5 text-xs text-muted-foreground">{report.store.address}</p>}
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
                            <UserIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Teknisi Pelaksana</p>
                                <p className="font-semibold text-foreground">{techLabel}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
                            <Wrench className="mt-0.5 size-4 shrink-0 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Kondisi & Penggantian Filter</p>
                                <p className="font-semibold text-foreground">
                                    {report.equipment_status === 'good'
                                        ? 'Normal / Optimal'
                                        : report.equipment_status === 'needs_attention'
                                          ? 'Perlu Perhatian'
                                          : report.equipment_status === 'broken'
                                            ? 'Rusak'
                                            : report.maintenance_type || 'Pemeriksaan Rutin'}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {report.filter_changed
                                        ? `Ganti Filter: ${report.filter_type || 'Ya'}`
                                        : 'Tidak ada penggantian komponen'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
                            <Calendar className="mt-0.5 size-4 shrink-0 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Waktu Pelaporan</p>
                                <p className="font-semibold text-foreground">{new Date(report.created_at).toLocaleString('id-ID')}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Findings, Notes & Photo Documentation */}
                <Card className="lg:col-span-8">
                    <CardHeader>
                        <CardTitle className="text-base">Rincian Pemeriksaan & Dokumentasi</CardTitle>
                        <CardDescription>Catatan teknis hasil pengecekan kualitas air dan bukti foto lapangan.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-6">
                        <div className="grid gap-4">
                            {(report.filter_condition_notes || report.findings) && (
                                <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                                    <h3 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                                        Temuan Kondisi Filter
                                    </h3>
                                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                                        {report.filter_condition_notes || report.findings}
                                    </p>
                                </div>
                            )}

                            <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                                <h3 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                                    Catatan Tindakan & Pekerjaan
                                </h3>
                                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                                    {report.notes || report.actions_taken || report.description || 'Tidak ada catatan tambahan.'}
                                </p>
                            </div>

                            {report.recommendations && (
                                <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                                    <h3 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Rekomendasi</h3>
                                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">{report.recommendations}</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <h3 className="mb-3 text-sm font-semibold text-foreground">Foto Dokumentasi ({photos.length})</h3>
                            {photos.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                                    {photos.map((src, idx) => (
                                        <a
                                            key={`${src}-${idx}`}
                                            href={src}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group aspect-4/3 overflow-hidden rounded-xl border border-border bg-muted"
                                        >
                                            <img
                                                src={src}
                                                alt={`Dokumentasi perawatan ${idx + 1}`}
                                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-xs text-muted-foreground">
                                    Tidak ada lampiran foto pada laporan ini.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={revisionOpen} onOpenChange={setRevisionOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Minta Revisi Laporan</DialogTitle>
                        <DialogDescription>
                            Tuliskan catatan perbaikan agar teknisi dapat melengkapi data atau foto dokumentasi.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRequestRevision} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="revision_notes">Catatan untuk Teknisi</Label>
                            <Textarea
                                id="revision_notes"
                                rows={4}
                                value={revisionNotes}
                                onChange={(e) => setRevisionNotes(e.target.value)}
                                placeholder="Contoh: Mohon lampirkan foto pembacaan TDS meter sesudah penggantian membran..."
                                required
                            />
                        </div>
                        <DialogFooter className="gap-2">
                            <Button type="button" variant="outline" onClick={() => setRevisionOpen(false)} disabled={isRequestingRevision}>
                                Batal
                            </Button>
                            <Button type="submit" variant="destructive" disabled={isRequestingRevision}>
                                {isRequestingRevision && <Loader2 className="size-4 animate-spin" />}
                                <span>Kirim Permintaan Revisi</span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
