import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Building2, Loader2, Save } from 'lucide-react';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Perusahaan', href: '/companies' },
    { title: 'Tambah Perusahaan', href: '/companies/create' },
];

export default function Create({ auth }: PageProps) {
    const { data, setData, post, processing, errors } = useForm<{
        name: string;
        email: string;
        phone: string;
        address: string;
        registration_number: string;
        contact_person_name: string;
        contact_person_email: string;
        contact_person_phone: string;
        redirect_to_store: boolean;
    }>({
        name: '',
        email: '',
        phone: '',
        address: '',
        registration_number: '',
        contact_person_name: '',
        contact_person_email: '',
        contact_person_phone: '',
        redirect_to_store: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('companies.store'));
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Tambah Perusahaan" />

            <PageHeader
                title="Tambah Perusahaan Baru"
                description="Lengkapi identitas perusahaan klien beserta informasi penanggung jawab (PIC)."
                backHref={route('companies.index')}
                backLabel="Kembali ke Daftar Perusahaan"
            />

            <form onSubmit={handleSubmit} className="max-w-4xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <Building2 className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Profil Korporat & Kontak PIC</CardTitle>
                                <CardDescription>Kolom bertanda bintang (*) wajib diisi.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="name">Nama Perusahaan *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="PT Contoh Sukses Mandiri"
                                    required
                                    aria-invalid={Boolean(errors.name)}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="registration_number">Nomor Registrasi / NIB</Label>
                                <Input
                                    id="registration_number"
                                    value={data.registration_number}
                                    onChange={(e) => setData('registration_number', e.target.value)}
                                    placeholder="Opsional (misal: NIB / SIUP)"
                                    aria-invalid={Boolean(errors.registration_number)}
                                />
                                <InputError message={errors.registration_number} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="email">Email Perusahaan</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="info@perusahaan.co.id"
                                    aria-invalid={Boolean(errors.email)}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="phone">Telepon Kantor</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="021-xxxxxxx"
                                    aria-invalid={Boolean(errors.phone)}
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="address">Alamat Kantor Pusat</Label>
                                <Textarea
                                    id="address"
                                    rows={3}
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="Nama jalan, gedung, kawasan, dan kota"
                                    aria-invalid={Boolean(errors.address)}
                                />
                                <InputError message={errors.address} />
                            </div>
                        </div>

                        <div className="border-t border-border/70 pt-5">
                            <h3 className="mb-4 text-sm font-semibold text-foreground">Penanggung Jawab (Contact Person / PIC)</h3>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="contact_person_name">Nama PIC</Label>
                                    <Input
                                        id="contact_person_name"
                                        value={data.contact_person_name}
                                        onChange={(e) => setData('contact_person_name', e.target.value)}
                                        placeholder="Nama lengkap PIC"
                                        aria-invalid={Boolean(errors.contact_person_name)}
                                    />
                                    <InputError message={errors.contact_person_name} />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="contact_person_email">Email PIC</Label>
                                    <Input
                                        id="contact_person_email"
                                        type="email"
                                        value={data.contact_person_email}
                                        onChange={(e) => setData('contact_person_email', e.target.value)}
                                        placeholder="pic@perusahaan.co.id"
                                        aria-invalid={Boolean(errors.contact_person_email)}
                                    />
                                    <InputError message={errors.contact_person_email} />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="contact_person_phone">No. WhatsApp / Telepon PIC</Label>
                                    <Input
                                        id="contact_person_phone"
                                        type="tel"
                                        value={data.contact_person_phone}
                                        onChange={(e) => setData('contact_person_phone', e.target.value)}
                                        placeholder="08xxxxxxxxxx"
                                        aria-invalid={Boolean(errors.contact_person_phone)}
                                    />
                                    <InputError message={errors.contact_person_phone} />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 rounded-lg border border-border/70 bg-muted/25 p-3.5">
                            <Checkbox
                                id="redirect_to_store"
                                checked={data.redirect_to_store}
                                onCheckedChange={(checked) => setData('redirect_to_store', checked === true)}
                            />
                            <Label htmlFor="redirect_to_store" className="cursor-pointer text-sm font-normal text-foreground">
                                Langsung lanjut tambah cabang/toko setelah perusahaan disimpan
                            </Label>
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('companies.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            <span>{processing ? 'Menyimpan...' : 'Simpan Perusahaan'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
