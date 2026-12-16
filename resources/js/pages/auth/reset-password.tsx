import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { KeyRound, Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

type ResetPasswordForm = {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
};

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm<Required<ResetPasswordForm>>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Atur Ulang Kata Sandi" description="Silakan masukkan kata sandi baru untuk akun Anda di bawah ini.">
            <Head title="Atur Ulang Kata Sandi" />

            <form className="flex flex-col gap-4" onSubmit={submit}>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="email">Alamat Email</Label>
                    <Input id="email" type="email" name="email" autoComplete="email" value={data.email} readOnly className="h-10 bg-muted text-muted-foreground" />
                    <InputError message={errors.email} />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="password">Kata Sandi Baru</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        required
                        autoComplete="new-password"
                        value={data.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="h-10"
                        aria-invalid={Boolean(errors.password)}
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="password_confirmation">Konfirmasi Kata Sandi Baru</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        required
                        autoComplete="new-password"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        placeholder="Ulangi kata sandi baru"
                        className="h-10"
                        aria-invalid={Boolean(errors.password_confirmation)}
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <Button type="submit" size="lg" className="mt-2 w-full" disabled={processing}>
                    {processing ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                    <span>{processing ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}</span>
                </Button>
            </form>
        </AuthLayout>
    );
}
