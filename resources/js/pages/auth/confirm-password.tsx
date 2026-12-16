import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm<Required<{ password: string }>>({
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title="Konfirmasi Kata Sandi"
            description="Ini adalah area aman aplikasi. Mohon konfirmasi kata sandi Anda sebelum melanjutkan."
        >
            <Head title="Konfirmasi Kata Sandi" />

            <form onSubmit={submit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="password">Kata Sandi</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        required
                        placeholder="Masukkan kata sandi Anda"
                        autoComplete="current-password"
                        value={data.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                        className="h-10"
                        aria-invalid={Boolean(errors.password)}
                    />
                    <InputError message={errors.password} />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                    <span>{processing ? 'Memverifikasi...' : 'Konfirmasi Kata Sandi'}</span>
                </Button>
            </form>
        </AuthLayout>
    );
}
