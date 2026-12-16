import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type FeedbackData, type FeedbackStatus, type OptionType, type PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, MessageSquareReply, Save } from 'lucide-react';
import React from 'react';

interface EditProps extends PageProps {
    feedback: FeedbackData;
    feedbackStatuses: OptionType[];
}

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

export default function FeedbackEdit({ auth, feedback, feedbackStatuses = [] }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Feedback & Tiket', href: '/feedback' },
        { title: `Tanggapi #${feedback.id}`, href: `/feedback/${feedback.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        admin_response: feedback.admin_response || '',
        status: feedback.status,
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(route('feedback.update', feedback.id), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title={`Tanggapi Feedback #${feedback.id}`} />

            <PageHeader
                title={`Moderasi Feedback #${feedback.id}`}
                description="Berikan tanggapan resmi dan perbarui status penanganan tiket masukan."
                backHref={route('feedback.index')}
                backLabel="Kembali ke Daftar Feedback"
            />

            <div className="grid max-w-4xl grid-cols-1 gap-6">
                {/* Original Message Context */}
                <Card className="bg-muted/25">
                    <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <CardTitle className="text-base">{feedback.title || `Masukan dari ${feedback.user?.name || 'Pengguna'}`}</CardTitle>
                            <Badge variant={feedback.type === 'complaint' ? 'destructive' : feedback.type === 'praise' ? 'success' : 'info'}>
                                {TYPE_LABELS[feedback.type] ?? feedback.type}
                            </Badge>
                        </div>
                        <CardDescription>
                            Pengirim: {feedback.user?.name || 'Anonim'} • Cabang: {feedback.store?.name || 'Umum'} •{' '}
                            {new Date(feedback.created_at).toLocaleString('id-ID')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap rounded-lg border border-border/80 bg-card p-4 text-sm leading-relaxed text-foreground">
                            {feedback.comment}
                        </p>
                    </CardContent>
                </Card>

                {/* Moderation Response Form */}
                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                    <MessageSquareReply className="size-4.5" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Tanggapan & Status Tindak Lanjut</CardTitle>
                                    <CardDescription>Balasan ini akan dapat dilihat oleh pengirim feedback.</CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-5">
                            <div className="flex max-w-xs flex-col gap-2">
                                <Label htmlFor="status">Status Penanganan *</Label>
                                <Select value={data.status} onValueChange={(val) => setData('status', val as FeedbackStatus)}>
                                    <SelectTrigger id="status" aria-invalid={Boolean(errors.status)}>
                                        <SelectValue placeholder="Pilih Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {feedbackStatuses.map((statusOption) => (
                                                <SelectItem key={String(statusOption.value)} value={String(statusOption.value)}>
                                                    {STATUS_LABELS[String(statusOption.value)] ?? statusOption.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.status} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="admin_response">Balasan / Tindak Lanjut Admin</Label>
                                <Textarea
                                    id="admin_response"
                                    rows={4}
                                    value={data.admin_response}
                                    onChange={(e) => setData('admin_response', e.target.value)}
                                    placeholder="Tuliskan penjelasan atau jadwal kunjungan teknisi terkait masukan ini..."
                                    aria-invalid={Boolean(errors.admin_response)}
                                />
                                <InputError message={errors.admin_response} />
                            </div>
                        </CardContent>

                        <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                            <Button type="button" variant="outline" asChild disabled={processing}>
                                <Link href={route('feedback.index')}>Batal</Link>
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                <span>{processing ? 'Menyimpan...' : 'Simpan Tanggapan'}</span>
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
