import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { api } from '@/lib/api';
import { Head, router } from '@inertiajs/react';
import { ImagePlus, Loader2, Send, Wrench, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface StoreData {
    id: number | string;
    name: string;
}

interface ReportFormData {
    equipment_status: 'good' | 'needs_attention' | 'broken' | '';
    filter_changed: boolean;
    filter_type: string;
    notes: string;
    photos: File[];
}

interface Props {
    store?: StoreData | null;
    storeId?: number | string;
}

export default function MaintenanceReportForm({ store: initialStore = null, storeId: propStoreId }: Props) {
    const resolvedStoreId =
        propStoreId ??
        initialStore?.id ??
        (typeof window !== 'undefined' ? window.location.pathname.match(/\/stores\/(\d+)/)?.[1] : undefined);

    const [store, setStore] = useState<StoreData | null>(initialStore);
    const [loading, setLoading] = useState(!initialStore && Boolean(resolvedStoreId));
    const [submitting, setSubmitting] = useState(false);
    const [previews, setPreviews] = useState<string[]>([]);
    const [formData, setFormData] = useState<ReportFormData>({
        equipment_status: '',
        filter_changed: false,
        filter_type: '',
        notes: '',
        photos: [],
    });

    useEffect(() => {
        if (initialStore || !resolvedStoreId) return;
        let active = true;
        setLoading(true);
        api.get<{ data: StoreData }>(`/stores/${resolvedStoreId}`)
            .then((response: { data: { data?: StoreData } }) => {
                if (active) setStore(response.data.data ?? (response.data as unknown as StoreData));
            })
            .catch(() => {
                if (active) toast.error('Gagal memuat informasi cabang.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [initialStore, resolvedStoreId]);

    useEffect(() => {
        const urls = formData.photos.map((photo) => URL.createObjectURL(photo));
        setPreviews(urls);
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [formData.photos]);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newPhotos = Array.from(e.target.files);
            setFormData((prev) => ({
                ...prev,
                photos: [...prev.photos, ...newPhotos].slice(0, 5),
            }));
        }
    };

    const removePhoto = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!resolvedStoreId) {
            toast.error('ID cabang tidak ditemukan.');
            return;
        }
        setSubmitting(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('equipment_status', formData.equipment_status);
            formDataToSend.append('filter_changed', formData.filter_changed ? '1' : '0');
            if (formData.filter_changed) {
                formDataToSend.append('filter_type', formData.filter_type);
            }
            formDataToSend.append('notes', formData.notes);
            formData.photos.forEach((photo, index) => {
                formDataToSend.append(`photos[${index}]`, photo);
            });

            await api.post(`/stores/${resolvedStoreId}/maintenancereports`, formDataToSend, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Laporan maintenance berhasil dikirim.');
            router.visit(route('schedules.index'));
        } catch {
            toast.error('Gagal mengirim laporan maintenance.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Jadwal Maintenance', href: '/schedules' },
                { title: 'Form Laporan Teknisi', href: '#' },
            ]}
        >
            <Head title="Laporan Servis Teknisi" />

            <PageHeader
                title="Formulir Laporan Teknisi Lapangan"
                description={store ? `Lokasi Kunjungan: ${store.name}` : 'Isi laporan kondisi unit filter setelah perawatan selesai.'}
                backHref="/schedules"
                backLabel="Kembali ke Jadwal"
            />

            {loading ? (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-72" />
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </CardContent>
                </Card>
            ) : (
                <form onSubmit={handleSubmit} className="max-w-2xl">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                    <Wrench className="size-4.5" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">{store?.name || 'Pemeriksaan Unit Filter'}</CardTitle>
                                    <CardDescription>Lengkapi status perangkat dan unggah foto dokumentasi lapangan.</CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-5">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="equipment_status">Status Perangkat Filter *</Label>
                                <Select
                                    value={formData.equipment_status || undefined}
                                    onValueChange={(value) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            equipment_status: value as ReportFormData['equipment_status'],
                                        }))
                                    }
                                >
                                    <SelectTrigger id="equipment_status">
                                        <SelectValue placeholder="Pilih kondisi perangkat" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="good">Normal / Optimal</SelectItem>
                                            <SelectItem value="needs_attention">Perlu Perhatian</SelectItem>
                                            <SelectItem value="broken">Rusak / Gangguan</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/25 p-3.5">
                                <Checkbox
                                    id="filter_changed"
                                    checked={formData.filter_changed}
                                    onCheckedChange={(checked) =>
                                        setFormData((prev) => ({ ...prev, filter_changed: checked === true }))
                                    }
                                />
                                <Label htmlFor="filter_changed" className="cursor-pointer text-sm font-medium">
                                    Komponen filter / media diganti pada kunjungan ini
                                </Label>
                            </div>

                            {formData.filter_changed && (
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="filter_type">Tipe Filter yang Diganti</Label>
                                    <Input
                                        id="filter_type"
                                        value={formData.filter_type}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, filter_type: e.target.value }))}
                                        placeholder="Masukkan spesifikasi cartridge / membran"
                                    />
                                </div>
                            )}

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="notes">Catatan Pekerjaan & Pengukuran TDS</Label>
                                <Textarea
                                    id="notes"
                                    rows={4}
                                    value={formData.notes}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Tuliskan hasil pengukuran TDS, tekanan air, dan tindakan yang dilakukan..."
                                />
                            </div>

                            <div className="flex flex-col gap-3">
                                <Label htmlFor="photos">Foto Dokumentasi (Maks. 5 Foto)</Label>
                                <Input
                                    id="photos"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handlePhotoUpload}
                                    disabled={formData.photos.length >= 5}
                                    className="cursor-pointer"
                                />
                                {previews.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        {previews.map((src, index) => (
                                            <div
                                                key={src}
                                                className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                                            >
                                                <img src={src} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removePhoto(index)}
                                                    aria-label={`Hapus foto ${index + 1}`}
                                                    className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm hover:bg-destructive hover:text-destructive-foreground"
                                                >
                                                    <X className="size-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-3.5 py-3 text-xs text-muted-foreground">
                                        <ImagePlus className="size-4 shrink-0 text-primary" />
                                        <span>Belum ada foto diunggah.</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>

                        <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitting}
                                onClick={() => router.visit(route('schedules.index'))}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submitting || !formData.equipment_status}>
                                {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                                <span>{submitting ? 'Mengirim...' : 'Kirim Laporan'}</span>
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            )}
        </AppLayout>
    );
}
