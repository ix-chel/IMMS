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
import { Loader2, Save, Store } from 'lucide-react';
import React from 'react';

interface CompanySimple {
    id: number;
    name: string;
}

interface StoreData {
    id: number;
    name: string;
    address?: string;
    phone?: string;
    contact_person?: string;
    company_id: number;
    company?: CompanySimple;
}

interface EditProps extends PageProps {
    store: StoreData;
    companies: CompanySimple[];
}

export default function Edit({ auth, store, companies }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Cabang & Toko', href: '/stores' },
        { title: `Edit ${store.name}`, href: `/stores/${store.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: store.name || '',
        address: store.address || '',
        phone: store.phone || '',
        contact_person: store.contact_person || '',
        company_id: store.company_id ? String(store.company_id) : '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(route('stores.update', store.id));
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${store.name}`} />

            <PageHeader
                title={`Edit Cabang: ${store.name}`}
                description="Perbarui alamat, perusahaan induk, atau nomor kontak lokasi cabang."
                backHref={route('stores.index')}
                backLabel="Kembali ke Daftar Cabang"
            />

            <form onSubmit={handleSubmit} className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <Store className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Detail Lokasi Cabang</CardTitle>
                                <CardDescription>Pastikan alamat dan nomor telepon mudah dihubungi oleh teknisi lapangan.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Nama Cabang / Toko *</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                aria-invalid={Boolean(errors.name)}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="company_id">Perusahaan Induk *</Label>
                            <Select value={data.company_id || undefined} onValueChange={(val) => setData('company_id', val)}>
                                <SelectTrigger id="company_id" aria-invalid={Boolean(errors.company_id)}>
                                    <SelectValue placeholder="Pilih Perusahaan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {companies.map((company) => (
                                            <SelectItem key={company.id} value={String(company.id)}>
                                                {company.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.company_id} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="contact_person">Nama PIC Lokasi</Label>
                            <Input
                                id="contact_person"
                                value={data.contact_person}
                                onChange={(e) => setData('contact_person', e.target.value)}
                                placeholder="Nama kepala toko / PIC cabang"
                                aria-invalid={Boolean(errors.contact_person)}
                            />
                            <InputError message={errors.contact_person} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="phone">Nomor Telepon Cabang</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                aria-invalid={Boolean(errors.phone)}
                            />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <Label htmlFor="address">Alamat Lengkap Lokasi</Label>
                            <Textarea
                                id="address"
                                rows={3}
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                aria-invalid={Boolean(errors.address)}
                            />
                            <InputError message={errors.address} />
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('stores.index')}>Batal</Link>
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
