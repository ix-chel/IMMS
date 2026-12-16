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
import { CalendarClock, Loader2, Save } from 'lucide-react';
import React from 'react';

interface StoreSimple {
    id: number;
    name: string;
}

interface ScheduleData {
    id: number;
    scheduled_at: string;
    status: string;
    notes?: string;
    completed_at?: string;
    store_id: number;
    user_id?: number;
    store?: StoreSimple;
    technician?: User;
}

interface EditProps extends PageProps {
    schedule: ScheduleData;
    stores: StoreSimple[];
    technicians: User[];
    statuses: string[];
}

const STATUS_LABELS: Record<string, string> = {
    scheduled: 'Terjadwal',
    in_progress: 'Sedang Dikerjakan',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

export default function Edit({ auth, schedule, stores = [], technicians = [], statuses = [] }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Jadwal Maintenance', href: '/schedules' },
        { title: `Edit Jadwal #${schedule.id}`, href: `/schedules/${schedule.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        store_id: schedule.store_id ? String(schedule.store_id) : '',
        user_id: schedule.user_id ? String(schedule.user_id) : '',
        scheduled_at: schedule.scheduled_at ? schedule.scheduled_at.substring(0, 16) : '',
        notes: schedule.notes || '',
        status: schedule.status || 'scheduled',
        completed_at: schedule.completed_at ? schedule.completed_at.substring(0, 16) : '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(route('schedules.update', schedule.id));
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title={`Edit Jadwal — ${schedule.store?.name || `#${schedule.id}`}`} />

            <PageHeader
                title={`Edit Jadwal: ${schedule.store?.name || `#${schedule.id}`}`}
                description="Perbarui waktu kunjungan, penugasan teknisi, atau status penyelesaian servis."
                backHref={route('schedules.index')}
                backLabel="Kembali ke Jadwal"
            />

            <form onSubmit={handleSubmit} className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <CalendarClock className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Perbarui Penjadwalan</CardTitle>
                                <CardDescription>Jika status diubah ke Selesai, waktu selesai akan tercatat otomatis bila dikosongkan.</CardDescription>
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
                            <Label htmlFor="user_id">Teknisi Pelaksana</Label>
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

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="scheduled_at">Waktu Kunjungan Terjadwal *</Label>
                            <Input
                                id="scheduled_at"
                                type="datetime-local"
                                value={data.scheduled_at}
                                onChange={(e) => setData('scheduled_at', e.target.value)}
                                required
                                aria-invalid={Boolean(errors.scheduled_at)}
                            />
                            <InputError message={errors.scheduled_at} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="status">Status Pelaksanaan *</Label>
                            <Select value={data.status} onValueChange={(val) => setData('status', val)}>
                                <SelectTrigger id="status" aria-invalid={Boolean(errors.status)}>
                                    <SelectValue placeholder="Pilih Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {statuses.map((st) => (
                                            <SelectItem key={st} value={st}>
                                                {STATUS_LABELS[st] ?? st}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.status} />
                        </div>

                        {data.status === 'completed' && (
                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="completed_at">Waktu Selesai Aktual (Opsional)</Label>
                                <Input
                                    id="completed_at"
                                    type="datetime-local"
                                    value={data.completed_at}
                                    onChange={(e) => setData('completed_at', e.target.value)}
                                    className="max-w-sm"
                                    aria-invalid={Boolean(errors.completed_at)}
                                />
                                <InputError message={errors.completed_at} />
                            </div>
                        )}

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="notes">Catatan Pekerjaan</Label>
                            <Textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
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
                            <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
