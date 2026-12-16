import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Calendar, Droplets, Loader2, MapPin, QrCode, Store as StoreIcon } from 'lucide-react';
import { useState } from 'react';

interface StoreOption {
    id: number;
    name: string;
    address: string;
    contact_person: string;
    contact_phone: string;
    contact_email: string;
}

interface FilterOption {
    id: number;
    name: string;
    type: string;
}

interface Props {
    stores: StoreOption[];
    filters: FilterOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'QR Code Filter', href: '/FilterQR' },
    { title: 'Buat QR Baru', href: '/FilterQR/create' },
];

export default function CreateFilterQR({ stores, filters }: Props) {
    const [clientErrors, setClientErrors] = useState<{ store_id?: string; filter_id?: string }>({});

    const { data, setData, post, processing, errors } = useForm({
        store_id: '',
        filter_id: '',
        installation_date: '',
        expiry_date: '',
        notes: '',
        contact_person: '',
        contact_phone: '',
        contact_email: '',
    });

    const handleStoreChange = (value: string) => {
        setClientErrors((prev) => ({ ...prev, store_id: undefined }));
        const selectedStore = stores.find((store) => store.id.toString() === value);
        setData((prev) => ({
            ...prev,
            store_id: value,
            contact_person: selectedStore?.contact_person || prev.contact_person || '',
            contact_phone: selectedStore?.contact_phone || prev.contact_phone || '',
            contact_email: selectedStore?.contact_email || prev.contact_email || '',
        }));
    };

    const handleFilterChange = (value: string) => {
        setClientErrors((prev) => ({ ...prev, filter_id: undefined }));
        setData('filter_id', value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const nextErrors: { store_id?: string; filter_id?: string } = {};
        if (!data.store_id) nextErrors.store_id = 'Silakan pilih lokasi toko terlebih dahulu.';
        if (!data.filter_id) nextErrors.filter_id = 'Silakan pilih unit filter terlebih dahulu.';

        if (Object.keys(nextErrors).length > 0) {
            setClientErrors(nextErrors);
            return;
        }

        post(route('FilterQR.store'));
    };

    const selectedStore = stores.find((store) => store.id.toString() === data.store_id);
    const selectedFilter = filters.find((filter) => filter.id.toString() === data.filter_id);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat QR Code Filter" />

            <PageHeader
                title="Buat QR Code Unit Filter Baru"
                description="Hubungkan unit mesin filtrasi air ke lokasi cabang untuk mencetak label QR pemantauan."
                backHref={route('FilterQR.index')}
                backLabel="Kembali ke Daftar QR"
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form onSubmit={handleSubmit} className="lg:col-span-7">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Konfigurasi Unit & Lokasi</CardTitle>
                            <CardDescription>Pilih cabang dan tipe filter, lalu tentukan jadwal instalasi serta kedaluwarsa media.</CardDescription>
                        </CardHeader>

                        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="store_id">Cabang / Toko *</Label>
                                <Select value={data.store_id || undefined} onValueChange={handleStoreChange}>
                                    <SelectTrigger id="store_id" aria-invalid={Boolean(errors.store_id || clientErrors.store_id)}>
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
                                <InputError message={errors.store_id || clientErrors.store_id} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="filter_id">Unit Filter Inventori *</Label>
                                <Select value={data.filter_id || undefined} onValueChange={handleFilterChange}>
                                    <SelectTrigger id="filter_id" aria-invalid={Boolean(errors.filter_id || clientErrors.filter_id)}>
                                        <SelectValue placeholder="Pilih Unit Filter" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {filters.map((filter) => (
                                                <SelectItem key={filter.id} value={filter.id.toString()}>
                                                    {filter.name} ({filter.type})
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.filter_id || clientErrors.filter_id} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="installation_date">Tanggal Instalasi</Label>
                                <Input
                                    id="installation_date"
                                    type="date"
                                    value={data.installation_date}
                                    onChange={(e) => setData('installation_date', e.target.value)}
                                    aria-invalid={Boolean(errors.installation_date)}
                                />
                                <InputError message={errors.installation_date} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="expiry_date">Estimasi Ganti Media / Kedaluwarsa</Label>
                                <Input
                                    id="expiry_date"
                                    type="date"
                                    value={data.expiry_date}
                                    onChange={(e) => setData('expiry_date', e.target.value)}
                                    aria-invalid={Boolean(errors.expiry_date)}
                                />
                                <InputError message={errors.expiry_date} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="contact_person">Nama PIC Cabang</Label>
                                <Input
                                    id="contact_person"
                                    value={data.contact_person}
                                    onChange={(e) => setData('contact_person', e.target.value)}
                                    placeholder="Nama penanggung jawab"
                                />
                                <InputError message={errors.contact_person} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="contact_phone">No. Telepon PIC</Label>
                                <Input
                                    id="contact_phone"
                                    value={data.contact_phone}
                                    onChange={(e) => setData('contact_phone', e.target.value)}
                                    placeholder="08xxxxxxxxxx"
                                />
                                <InputError message={errors.contact_phone} />
                            </div>

                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="contact_email">Email PIC</Label>
                                <Input
                                    id="contact_email"
                                    type="email"
                                    value={data.contact_email}
                                    onChange={(e) => setData('contact_email', e.target.value)}
                                    placeholder="pic@cabang.co.id"
                                />
                                <InputError message={errors.contact_email} />
                            </div>

                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="notes">Catatan Instalasi</Label>
                                <Textarea
                                    id="notes"
                                    rows={3}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Titik penempatan unit (misal: ruang dapur belakang, dekat tandon utama)..."
                                />
                                <InputError message={errors.notes} />
                            </div>
                        </CardContent>

                        <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                            <Button type="button" variant="outline" asChild disabled={processing}>
                                <Link href={route('FilterQR.index')}>Batal</Link>
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? <Loader2 className="size-4 animate-spin" /> : <QrCode className="size-4" />}
                                <span>{processing ? 'Membuat QR...' : 'Generate QR Code'}</span>
                            </Button>
                        </CardFooter>
                    </Card>
                </form>

                {/* Live Summary Preview Card */}
                <div className="lg:col-span-5">
                    <Card className="sticky top-20">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">Pratinjau Label Unit</CardTitle>
                                <Badge variant="info">Draft QR</Badge>
                            </div>
                            <CardDescription>Ringkasan informasi yang akan ditautkan ke kode QR.</CardDescription>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-4">
                            {!selectedStore && !selectedFilter ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/25 px-6 py-10 text-center">
                                    <QrCode className="mb-2.5 size-10 text-muted-foreground/60" />
                                    <p className="text-sm font-medium text-foreground">Belum ada unit dipilih</p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Pilih cabang dan unit filter di sebelah kiri untuk melihat pratinjau informasi QR.
                                    </p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/25 p-4 text-sm">
                                    {selectedStore && (
                                        <div className="flex items-start gap-2.5">
                                            <StoreIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                                            <div>
                                                <p className="font-semibold text-foreground">{selectedStore.name}</p>
                                                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                    <MapPin className="size-3 shrink-0" />
                                                    <span>{selectedStore.address || 'Alamat belum diisi'}</span>
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {selectedFilter && (
                                        <div className="flex items-start gap-2.5 border-t border-border/60 pt-3">
                                            <Droplets className="mt-0.5 size-4 shrink-0 text-primary" />
                                            <div>
                                                <p className="font-semibold text-foreground">{selectedFilter.name}</p>
                                                <p className="text-xs text-muted-foreground">Tipe: {selectedFilter.type}</p>
                                            </div>
                                        </div>
                                    )}

                                    {(data.installation_date || data.expiry_date) && (
                                        <div className="flex items-start gap-2.5 border-t border-border/60 pt-3 text-xs">
                                            <Calendar className="mt-0.5 size-4 shrink-0 text-primary" />
                                            <div className="flex flex-col gap-0.5">
                                                {data.installation_date && <span>Instalasi: {data.installation_date}</span>}
                                                {data.expiry_date && <span>Kedaluwarsa: {data.expiry_date}</span>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
