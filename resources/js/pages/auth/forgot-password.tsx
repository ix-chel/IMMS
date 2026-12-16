import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm<Required<{ email: string }>>({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthLayout title="Lupa Kata Sandi" description="Masukkan alamat email akun Anda untuk menerima tautan pengaturan ulang kata sandi.">
            <Head title="Lupa Kata Sandi" />

            {status && (
                <Alert className="mb-5 border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    <AlertDescription>{status}</AlertDescription>
                </Alert>
            )}

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="email">Alamat Email</Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        value={data.email}
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="nama@perusahaan.com"
                        className="h-10"
                        aria-invalid={Boolean(errors.email)}
                    />
                    <InputError message={errors.email} />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
                    <span>{processing ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Kata Sandi'}</span>
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Atau kembali ke halaman <TextLink href={route('login')}>masuk akun</TextLink>
                </p>
            </form>
        </AuthLayout>
    );
}
