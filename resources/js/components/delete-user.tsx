import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { FormEventHandler, useRef, useState } from 'react';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm<Required<{ password: string }>>({ password: '' });

    const closeModal = () => {
        setOpen(false);
        clearErrors();
        reset();
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            closeModal();
        } else {
            setOpen(true);
        }
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader>
                <div className="flex items-center gap-2.5 text-destructive">
                    <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
                    <CardTitle className="text-base">Zona Berbahaya — Hapus Akun</CardTitle>
                </div>
                <CardDescription>
                    Tindakan ini bersifat permanen. Seluruh data terkait akun Anda akan dihapus dan tidak dapat dipulihkan kembali.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Dialog open={open} onOpenChange={handleOpenChange}>
                    <DialogTrigger asChild>
                        <Button variant="destructive">
                            <Trash2 className="size-4" />
                            <span>Hapus Akun</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Apakah Anda yakin ingin menghapus akun?</DialogTitle>
                            <DialogDescription>
                                Setelah akun dihapus, seluruh data dan akses Anda akan hilang secara permanen. Masukkan kata sandi Anda untuk
                                mengonfirmasi penghapusan akun.
                            </DialogDescription>
                        </DialogHeader>
                        <form className="flex flex-col gap-5" onSubmit={deleteUser}>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="password">Kata Sandi</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    ref={passwordInput}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Masukkan kata sandi Anda"
                                    autoComplete="current-password"
                                    aria-invalid={Boolean(errors.password)}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <DialogFooter className="gap-2">
                                <Button type="button" variant="outline" onClick={closeModal} disabled={processing}>
                                    Batal
                                </Button>
                                <Button type="submit" variant="destructive" disabled={processing}>
                                    {processing && <Loader2 className="size-4 animate-spin" />}
                                    <span>Hapus Akun Permanen</span>
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
