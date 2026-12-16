import TextLink from '@/components/text-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Loader2, MailCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout
            title="Verifikasi Alamat Email"
            description="Kami telah mengirimkan tautan verifikasi ke alamat email Anda. Silakan klik tautan tersebut untuk mengaktifkan akun."
        >
            <Head title="Verifikasi Email" />

            {status === 'verification-link-sent' && (
                <Alert className="mb-5 border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    <AlertDescription>Tautan verifikasi baru telah dikirim ke alamat email yang Anda daftarkan.</AlertDescription>
                </Alert>
            )}

            <form onSubmit={submit} className="flex flex-col items-center gap-4">
                <Button type="submit" variant="default" className="w-full" disabled={processing}>
                    {processing ? <Loader2 className="size-4 animate-spin" /> : <MailCheck className="size-4" />}
                    <span>{processing ? 'Mengirim Ulang...' : 'Kirim Ulang Email Verifikasi'}</span>
                </Button>

                <TextLink href={route('logout')} method="post" as="button" className="cursor-pointer text-sm">
                    Keluar dari Akun
                </TextLink>
            </form>
        </AuthLayout>
    );
}
