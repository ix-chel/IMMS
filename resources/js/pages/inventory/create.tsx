import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, PackagePlus, Save } from 'lucide-react';
import React from 'react';

interface CreateProps extends PageProps {
    stores?: { id: number | string; name: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Inventori Sparepart', href: '/inventory' },
    { title: 'Tambah Barang', href: '/inventory/create' },
];

export default function Create({ auth, stores = [] }: CreateProps) {
    const { data, setData, post, processing, errors, reset, transform } = useForm({
        name: '',
        type: '',
        store_id: '',
        sku: '',
        description: '',
        quantity: '0',
        unit: '',
        location: '',
        low_stock_threshold: '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        transform((current) => ({
            ...current,
            store_id: current.store_id || null,
            quantity: Number(current.quantity) || 0,
            low_stock_threshold: current.low_stock_threshold === '' ? null : Number(current.low_stock_threshold),
        }));
        post(route('inventory.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Tambah Item Inventori" />

            <PageHeader
                title="Tambah Barang Inventori"
                description="Catat komponen filter baru, jumlah stok awal, serta ambang peringatan stok minimum."
                backHref={route('inventory.index')}
                backLabel="Kembali ke Inventori"
            />

            <form onSubmit={handleSubmit} className="max-w-4xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <PackagePlus className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Detail Sparepart & Stok</CardTitle>
                                <CardDescription>Kolom bertanda bintang (*) wajib diisi.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Nama Barang *</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Contoh: Membran RO Filmtec 4040"
                                required
                                aria-invalid={Boolean(errors.name)}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="type">Kategori / Tipe *</Label>
                            <Select value={data.type || undefined} onValueChange={(val) => setData('type', val)}>
                                <SelectTrigger id="type" aria-invalid={Boolean(errors.type)}>
                                    <SelectValue placeholder="Pilih Kategori Barang" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="filter">Filter & Membran</SelectItem>
                                        <SelectItem value="mesin">Mesin & Pompa</SelectItem>
                                        <SelectItem value="alat">Alat & Instrumen</SelectItem>
                                        <SelectItem value="sparepart">Sparepart & Fitting</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.type} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="sku">Kode SKU (Opsional)</Label>
                            <Input
                                id="sku"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                placeholder="Contoh: FLT-RO-4040"
                                aria-invalid={Boolean(errors.sku)}
                            />
                            <InputError message={errors.sku} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="store_id">Alokasi Cabang / Gudang</Label>
                            <Select
                                value={data.store_id || 'central'}
                                onValueChange={(val) => setData('store_id', val === 'central' ? '' : val)}
                            >
                                <SelectTrigger id="store_id" aria-invalid={Boolean(errors.store_id)}>
                                    <SelectValue placeholder="Gudang Pusat (Semua Cabang)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="central">Gudang Pusat ( Umum )</SelectItem>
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
                            <Label htmlFor="quantity">Kuantitas Awal *</Label>
                            <Input
                                id="quantity"
                                type="number"
                                min={0}
                                value={data.quantity}
                                onChange={(e) => setData('quantity', e.target.value)}
                                required
                                aria-invalid={Boolean(errors.quantity)}
                            />
                            <InputError message={errors.quantity} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="unit">Satuan Unit *</Label>
                            <Input
                                id="unit"
                                value={data.unit}
                                onChange={(e) => setData('unit', e.target.value)}
                                placeholder="pcs, unit, sak, meter, liter"
                                required
                                aria-invalid={Boolean(errors.unit)}
                            />
                            <InputError message={errors.unit} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="low_stock_threshold">Ambang Peringatan Stok Rendah</Label>
                            <Input
                                id="low_stock_threshold"
                                type="number"
                                min={0}
                                value={data.low_stock_threshold}
                                onChange={(e) => setData('low_stock_threshold', e.target.value)}
                                placeholder="Contoh: 5"
                                aria-invalid={Boolean(errors.low_stock_threshold)}
                            />
                            <InputError message={errors.low_stock_threshold} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="location">Lokasi Rak / Penyimpanan</Label>
                            <Input
                                id="location"
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                placeholder="Contoh: Gudang Utama - Rak B2"
                                aria-invalid={Boolean(errors.location)}
                            />
                            <InputError message={errors.location} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="description">Catatan / Spesifikasi Teknis</Label>
                            <Textarea
                                id="description"
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Spesifikasi ukuran mikron, tekanan kerja, atau kompatibilitas mesin..."
                                aria-invalid={Boolean(errors.description)}
                            />
                            <InputError message={errors.description} />
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('inventory.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            <span>{processing ? 'Menyimpan...' : 'Simpan Barang'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
