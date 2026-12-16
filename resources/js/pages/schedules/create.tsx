import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type User } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { CalendarPlus, Loader2, Save } from 'lucide-react';
import React from 'react';

interface StoreSimple {
    id: number;
    name: string;
}

interface CreateProps extends PageProps {
    stores: StoreSimple[];
    technicians: User[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Jadwal Maintenance', href: '/schedules' },
    { title: 'Tambah Jadwal', href: '/schedules/create' },
];

export default function Create({ auth, stores = [], technicians = [] }: CreateProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        store_id: '',
        user_id: '',
        scheduled_at: '',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(route('schedules.store'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Buat Jadwal Maintenance" />

            <PageHeader
                title="Buat Jadwal Kunjungan Baru"
                description="Tentukan cabang tujuan, waktu pelaksanaan servis, dan teknisi yang bertugas."
                backHref={route('schedules.index')}
                backLabel="Kembali ke Jadwal"
            />

            <form onSubmit={handleSubmit} className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <CalendarPlus className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Rincian Penjadwalan Servis</CardTitle>
                                <CardDescription>Kolom bertanda bintang (*) wajib diisi.</CardDescription>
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
                            <Label htmlFor="user_id">Teknisi Pelaksana (Opsional)</Label>
                            <Select value={data.user_id || 'unassigned'} onValueChange={(val) => setData('user_id', val === 'unassigned' ? '' : val)}>
                                <SelectTrigger id="user_id" aria-invalid={Boolean(errors.user_id)}>
                                    <SelectValue placeholder="Pilih Teknisi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="unassigned">— Belum Ditentukan —</SelectItem>
                                        {technicians.map((tech) => (
                                            <SelectItem key={tech.id} value={String(tech.id)}>
                                                {tech.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.user_id} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="scheduled_at">Tanggal & Waktu Kunjungan *</Label>
                            <Input
                                id="scheduled_at"
                                type="datetime-local"
                                value={data.scheduled_at}
                                onChange={(e) => setData('scheduled_at', e.target.value)}
                                required
                                className="max-w-sm"
                                aria-invalid={Boolean(errors.scheduled_at)}
                            />
                            <InputError message={errors.scheduled_at} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="notes">Instruksi / Catatan Pekerjaan</Label>
                            <Textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Contoh: Bawa membran RO cadangan & cek tekanan pompa booster..."
                                aria-invalid={Boolean(errors.notes)}
                            />
                            <InputError message={errors.notes} />
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('schedules.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            <span>{processing ? 'Menyimpan...' : 'Simpan Jadwal'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
