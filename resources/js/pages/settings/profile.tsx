import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Pengaturan Profil', href: '/settings/profile' },
];

type ProfileForm = {
    name: string;
    email: string;
};

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<Required<ProfileForm>>({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pengaturan Profil" />

            <SettingsLayout>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Informasi Profil</CardTitle>
                        <CardDescription>Perbarui nama lengkap dan alamat email akun Anda.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="flex flex-col gap-5">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="name">Nama Lengkap</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Nama lengkap"
                                    aria-invalid={Boolean(errors.name)}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="email">Alamat Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                    placeholder="Alamat email"
                                    aria-invalid={Boolean(errors.email)}
                                />
                                <InputError message={errors.email} />
                            </div>

                            {mustVerifyEmail && !auth.user.email_verified_at && (
                                <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200">
                                    <AlertDescription className="flex flex-col gap-2 text-sm">
                                        <span>
                                            Alamat email Anda belum diverifikasi.{' '}
                                            <Link
                                                href={route('verification.send')}
                                                method="post"
                                                as="button"
                                                className="cursor-pointer font-semibold underline underline-offset-4 hover:opacity-80"
                                            >
                                                Klik di sini untuk mengirim ulang email verifikasi.
                                            </Link>
                                        </span>
                                        {status === 'verification-link-sent' && (
                                            <span className="font-medium text-emerald-700 dark:text-emerald-300">
                                                Tautan verifikasi baru telah dikirim ke alamat email Anda.
                                            </span>
                                        )}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="flex items-center gap-4 pt-1">
                                <Button type="submit" disabled={processing}>
                                    {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                    <span>Simpan Perubahan</span>
                                </Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out duration-200"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out duration-200"
                                    leaveTo="opacity-0"
                                >
                                    <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="size-4" />
                                        Tersimpan
                                    </p>
                                </Transition>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
}
