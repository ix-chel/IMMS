import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, Save, UserPlus } from 'lucide-react';
import React from 'react';

interface CreateProps extends PageProps {
    roles: { value: string; label: string }[];
    companies: { id: number; name: string }[];
    defaultCompanyId: number | null;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Pengguna & Akses', href: '/users' },
    { title: 'Tambah Pengguna', href: '/users/create' },
];

export default function Create({ auth, roles = [], companies = [], defaultCompanyId }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: '',
        company_id: defaultCompanyId === null ? '' : String(defaultCompanyId),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('users.store'));
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Tambah Pengguna Baru" />

            <PageHeader
                title="Tambah Akun Pengguna Baru"
                description="Buat kredensial akses untuk staf admin, teknisi servis, atau klien perusahaan."
                backHref={route('users.index')}
                backLabel="Kembali ke Daftar Pengguna"
            />

            <form onSubmit={handleSubmit} className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                <UserPlus className="size-4.5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Profil & Hak Akses Pengguna</CardTitle>
                                <CardDescription>Pastikan peran (role) sesuai dengan tanggung jawab pengguna.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Nama Lengkap *</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Nama lengkap pengguna"
                                required
                                aria-invalid={Boolean(errors.name)}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="email">Alamat Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.com"
                                required
                                aria-invalid={Boolean(errors.email)}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="password">Kata Sandi *</Label>
                            <Input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Minimal 8 karakter"
                                required
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password)}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="password_confirmation">Konfirmasi Kata Sandi *</Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="Ulangi kata sandi"
                                required
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password_confirmation)}
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="role">Peran (Role) *</Label>
                            <Select value={data.role || undefined} onValueChange={(val) => setData('role', val)}>
                                <SelectTrigger id="role" aria-invalid={Boolean(errors.role)}>
                                    <SelectValue placeholder="Pilih Peran" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {roles.map((role) => (
                                            <SelectItem key={role.value} value={role.value}>
                                                {role.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.role} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="company_id">Asosiasi Perusahaan (Opsional)</Label>
                            <Select
                                value={data.company_id || 'none'}
                                onValueChange={(val) => setData('company_id', val === 'none' ? '' : val)}
                            >
                                <SelectTrigger id="company_id" aria-invalid={Boolean(errors.company_id)}>
                                    <SelectValue placeholder="Tanpa Perusahaan (Internal)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="none">— Internal / Tidak Terikat —</SelectItem>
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
                    </CardContent>

                    <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                        <Button type="button" variant="outline" asChild disabled={processing}>
                            <Link href={route('users.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            <span>{processing ? 'Menyimpan...' : 'Simpan Pengguna'}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </AppLayout>
    );
}
