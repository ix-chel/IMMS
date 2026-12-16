import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ClipboardCheck, ImagePlus, Loader2, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface StoreOption {
    id: number;
    name: string;
}

interface Props {
    stores?: StoreOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Laporan Maintenance', href: '/maintenancereport' },
    { title: 'Buat Laporan', href: '/maintenancereport/create' },
];

export default function CreateMaintenanceReport({ stores = [] }: Props) {
    const [previews, setPreviews] = useState<string[]>([]);

    const { data, setData, post, processing, errors } = useForm<{
        store_id: string;
        equipment_status: string;
        filter_changed: boolean;
        filter_type: string;
        notes: string;
        filter_condition_notes: string;
        photos: File[];
    }>({
        store_id: '',
        equipment_status: 'good',
        filter_changed: false,
        filter_type: '',
        notes: '',
        filter_condition_notes: '',
        photos: [],
    });

    useEffect(() => {
        const urls = data.photos.map((file) => URL.createObjectURL(file));
        setPreviews(urls);
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [data.photos]);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const incoming = Array.from(e.target.files);
            setData('photos', [...data.photos, ...incoming].slice(0, 5));
        }
    };

    const removePhoto = (idx: number) => {
        setData(
            'photos',
            data.photos.filter((_, i) => i !== idx),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('maintenance.store'), {
            forceFormData: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Laporan Maintenance" />

            <PageHeader
                title="Buat Laporan Servis & Maintenance"
                description="Catat kondisi perangkat filter air, penggantian media/cartridge, serta unggah foto bukti pekerjaan."
                backHref={route('maintenance.index')}
                backLabel="Kembali ke Daftar Laporan"
            />

            <form onSubmit={handleSubmit} className="max-w-4xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <ClipboardCheck className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Formulir Hasil Pemeriksaan</CardTitle>
                                <CardDescription>Maksimal 5 foto dokumentasi (masing-masing maks. 5 MB).</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="store_id">Lokasi Cabang / Toko *</Label>
                            <Select value={data.store_id || undefined} onValueChange={(value) => setData('store_id', value)}>
                                <SelectTrigger id="store_id" aria-invalid={Boolean(errors.store_id)}>
                                    <SelectValue placeholder="Pilih Cabang" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {stores.map((store) => (
                                            <SelectItem key={store.id} value={store.id.toString()}>
                                                {store.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.store_id} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="equipment_status">Kondisi Perangkat *</Label>
                            <Select value={data.equipment_status} onValueChange={(value) => setData('equipment_status', value)}>
                                <SelectTrigger id="equipment_status" aria-invalid={Boolean(errors.equipment_status)}>
                                    <SelectValue placeholder="Pilih kondisi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="good">Normal / Optimal</SelectItem>
                                        <SelectItem value="needs_attention">Perlu Perhatian</SelectItem>
                                        <SelectItem value="broken">Rusak / Gangguan</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.equipment_status} />
                        </div>

                        <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/25 p-3.5 sm:col-span-2">
                            <Checkbox
                                id="filter_changed"
                                checked={data.filter_changed}
                                onCheckedChange={(checked) => setData('filter_changed', checked === true)}
                            />
                            <Label htmlFor="filter_changed" className="cursor-pointer text-sm font-medium text-foreground">
                                Dilakukan penggantian komponen filter / media pada kunjungan ini
                            </Label>
                        </div>

                        {data.filter_changed && (
                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="filter_type">Tipe Filter / Komponen yang Diganti</Label>
                                <Input
                                    id="filter_type"
                                    value={data.filter_type}
                                    onChange={(e) => setData('filter_type', e.target.value)}
                                    placeholder="Contoh: Cartridge Sediment 5 Mikron + Karbon Aktif CTO"
                                    aria-invalid={Boolean(errors.filter_type)}
                                />
                                <InputError message={errors.filter_type} />
                            </div>
                        )}

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="filter_condition_notes">Temuan Kondisi Filter & Kualitas Air</Label>
                            <Textarea
                                id="filter_condition_notes"
                                rows={3}
                                value={data.filter_condition_notes}
                                onChange={(e) => setData('filter_condition_notes', e.target.value)}
                                placeholder="Nilai TDS input/output, tekanan pompa, kondisi housing..."
                                aria-invalid={Boolean(errors.filter_condition_notes)}
                            />
                            <InputError message={errors.filter_condition_notes} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="notes">Tindakan & Catatan Tambahan</Label>
                            <Textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Rincian pekerjaan pembersihan, backwash, dan rekomendasi kunjungan berikutnya..."
                                aria-invalid={Boolean(errors.notes)}
                            />
                            <InputError message={errors.notes} />
                        </div>

                        <div className="flex flex-col gap-3 sm:col-span-2">
                            <Label htmlFor="photos">Foto Dokumentasi (Maks. 5 Foto)</Label>
                            <div className="flex items-center gap-3">
                                <Input
                                    id="photos"
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    disabled={data.photos.length >= 5}
                                    className="max-w-md cursor-pointer"
                                />
                                <span className="text-xs text-muted-foreground">{data.photos.length}/5 foto dipilih</span>
                            </div>
                            <InputError message={errors.photos} />

                            {previews.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-5">
                                    {previews.map((src, index) => (
                                        <div key={src} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                                            <img src={src} alt={`Dokumentasi ${index + 1}`} className="h-full w-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removePhoto(index)}
                                                aria-label={`Hapus foto ${index + 1}`}
                                                className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
                                            >
                                                <X className="size-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
                                    <ImagePlus className="size-4 shrink-0 text-primary" />
                                    <span>Unggah foto kondisi sebelum dan sesudah perawatan unit filter.</span>
                                </div>
                            )}
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('maintenance.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                            <span>{processing ? 'Mengirim Laporan...' : 'Kirim Laporan'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
