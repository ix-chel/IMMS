import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type FeedbackType, type OptionType, type PageProps, type Store } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, MessageSquarePlus, Send } from 'lucide-react';
import React from 'react';

interface CreateProps extends PageProps {
    stores: Store[];
    feedbackTypes: OptionType[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Feedback & Tiket', href: '/feedback' },
    { title: 'Kirim Feedback', href: '/feedback/create' },
];

const TYPE_LABELS: Record<string, string> = {
    suggestion: 'Saran Perbaikan',
    complaint: 'Keluhan / Kendala',
    praise: 'Apresiasi Layanan',
};

export default function FeedbackCreate({ auth, stores = [], feedbackTypes = [] }: CreateProps) {
    const { data, setData, post, processing, errors, reset } = useForm<{
        store_id: string;
        type: FeedbackType | '';
        comment: string;
    }>({
        store_id: '',
        type: '',
        comment: '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(route('feedback.store'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Kirim Feedback" />

            <PageHeader
                title="Kirim Feedback & Laporan Kendala"
                description="Sampaikan saran, laporan kualitas air di cabang, atau apresiasi terhadap pelayanan teknisi."
                backHref={route('feedback.index')}
                backLabel="Kembali ke Daftar Feedback"
            />

            <form onSubmit={handleSubmit} className="max-w-2xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <MessageSquarePlus className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Formulir Feedback</CardTitle>
                                <CardDescription>Pilih cabang terkait dan jelaskan pesan Anda secara rinci.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="store_id">Cabang / Toko *</Label>
                            <Select value={data.store_id || undefined} onValueChange={(val) => setData('store_id', val)}>
                                <SelectTrigger id="store_id" aria-invalid={Boolean(errors.store_id)}>
                                    <SelectValue placeholder="Pilih Cabang" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {stores.map((store) => (
                                            <SelectItem key={store.id} value={String(store.id)}>
                                                {store.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.store_id} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="type">Kategori Pesan *</Label>
                            <Select value={data.type || undefined} onValueChange={(val) => setData('type', val as FeedbackType)}>
                                <SelectTrigger id="type" aria-invalid={Boolean(errors.type)}>
                                    <SelectValue placeholder="Pilih Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {feedbackTypes.map((ft) => (
                                            <SelectItem key={String(ft.value)} value={String(ft.value)}>
                                                {TYPE_LABELS[String(ft.value)] ?? ft.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.type} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="comment">Uraian Pesan / Masukan *</Label>
                            <Textarea
                                id="comment"
                                rows={5}
                                value={data.comment}
                                onChange={(e) => setData('comment', e.target.value)}
                                placeholder="Tuliskan detail kondisi air, kinerja unit filter, atau masukan pelayanan..."
                                required
                                aria-invalid={Boolean(errors.comment)}
                            />
                            <InputError message={errors.comment} />
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('feedback.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                            <span>{processing ? 'Mengirim...' : 'Kirim Feedback'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
