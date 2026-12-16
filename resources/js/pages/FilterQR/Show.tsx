import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Download, Loader2, QrCode, Save } from 'lucide-react';
import { useState } from 'react';

interface StoreInfo {
    id: number;
    name: string;
    address: string;
    contact_person: string;
}

interface FilterInfo {
    id: number;
    name: string;
    type: string;
}

interface FilterQRDetail {
    id: number;
    qr_code: string;
    store_id: number;
    store?: StoreInfo;
    filter_id: number;
    filter?: FilterInfo;
    status: string;
    last_scan_at: string | null;
    installation_date: string | null;
    expiry_date: string | null;
    notes: string | null;
    contact_person?: string;
    contact_phone?: string;
    contact_email?: string;
    qr_path?: string;
}

export default function ShowFilterQR({ qr }: { qr: FilterQRDetail }) {
    const [imageError, setImageError] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'QR Code Filter', href: '/FilterQR' },
        { title: qr.qr_code, href: `/FilterQR/${qr.id}` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        status: qr.status || 'active',
        notes: qr.notes || '',
        contact_person: qr.contact_person || '',
        contact_phone: qr.contact_phone || '',
        contact_email: qr.contact_email || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('FilterQR.update', qr.id));
    };

    const qrImageUrl = qr.qr_path ? `/storage/${qr.qr_path}` : `/storage/qrcodes/${qr.id}.png`;

    const statusBadge =
        qr.status === 'active' ? (
            <Badge variant="success">Aktif</Badge>
        ) : qr.status === 'expired' ? (
            <Badge variant="destructive">Kedaluwarsa</Badge>
        ) : (
            <Badge variant="secondary">Nonaktif</Badge>
        );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Detail QR — ${qr.qr_code}`} />

            <PageHeader
                title={`Unit QR: ${qr.qr_code}`}
                description={`${qr.store?.name || 'Cabang'} • ${qr.filter?.name || 'Unit Filter'}`}
                backHref={route('FilterQR.index')}
                backLabel="Kembali ke Daftar QR"
                badge={statusBadge}
                actions={
                    <Button variant="outline" asChild>
                        <a href={route('FilterQR.download', { filterQR: qr.id })} target="_blank" rel="noopener noreferrer">
                            <Download className="size-4" />
                            <span>Unduh Label QR</span>
                        </a>
                    </Button>
                }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: High-Contrast Scannable QR Card & Metadata */}
                <Card className="lg:col-span-5">
                    <CardHeader>
                        <CardTitle className="text-base">Label QR & Spesifikasi</CardTitle>
                        <CardDescription>Latar putih dipertahankan agar kode QR tetap mudah dipindai kamera teknisi.</CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-5">
                        <div className="mx-auto flex flex-col items-center rounded-xl border border-border bg-white p-5 shadow-xs">
                            {!imageError ? (
                                <img
                                    src={qrImageUrl}
                                    alt={`QR Code ${qr.qr_code}`}
                                    className="size-48 object-contain"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <div className="flex size-48 flex-col items-center justify-center gap-2 text-slate-400">
                                    <QrCode className="size-16" />
                                    <span className="text-xs font-medium text-slate-500">Pratinjau gambar belum tersedia</span>
                                </div>
                            )}
                            <span className="mt-2 font-mono text-xs font-semibold text-slate-800">{qr.qr_code}</span>
                        </div>

                        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/25 p-4 text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-muted-foreground">Lokasi Cabang</dt>
                                <dd className="font-medium text-foreground">{qr.store?.name || '—'}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-muted-foreground">Unit Filter</dt>
                                <dd className="font-medium text-foreground">
                                    {qr.filter?.name || '—'} {qr.filter?.type ? `(${qr.filter.type})` : ''}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-muted-foreground">Tanggal Instalasi</dt>
                                <dd className="font-medium text-foreground">
                                    {qr.installation_date ? new Date(qr.installation_date).toLocaleDateString('id-ID') : '—'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-muted-foreground">Kedaluwarsa Media</dt>
                                <dd className="font-medium text-foreground">
                                    {qr.expiry_date ? new Date(qr.expiry_date).toLocaleDateString('id-ID') : '—'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-muted-foreground">Terakhir Dipindai</dt>
                                <dd className="font-medium text-foreground">
                                    {qr.last_scan_at ? new Date(qr.last_scan_at).toLocaleString('id-ID') : 'Belum pernah'}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                {/* Right Column: Update Status & Contact Form */}
                <form onSubmit={handleSubmit} className="lg:col-span-7">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Perbarui Status & Kontak Unit</CardTitle>
                            <CardDescription>Ubah status aktif QR Code atau perbarui kontak PIC di lokasi.</CardDescription>
                        </CardHeader>

                        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="status">Status QR Code</Label>
                                <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                    <SelectTrigger id="status">
                                        <SelectValue placeholder="Pilih status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="active">Aktif</SelectItem>
                                            <SelectItem value="inactive">Nonaktif</SelectItem>
                                            <SelectItem value="expired">Kedaluwarsa</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.status} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="contact_person">Nama PIC Lokasi</Label>
                                <Input
                                    id="contact_person"
                                    value={data.contact_person}
                                    onChange={(e) => setData('contact_person', e.target.value)}
                                />
                                <InputError message={errors.contact_person} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="contact_phone">Telepon PIC</Label>
                                <Input
                                    id="contact_phone"
                                    value={data.contact_phone}
                                    onChange={(e) => setData('contact_phone', e.target.value)}
                                />
                                <InputError message={errors.contact_phone} />
                            </div>

                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="contact_email">Email PIC</Label>
                                <Input
                                    id="contact_email"
                                    type="email"
                                    value={data.contact_email}
                                    onChange={(e) => setData('contact_email', e.target.value)}
                                />
                                <InputError message={errors.contact_email} />
                            </div>

                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <Label htmlFor="notes">Catatan Teknis</Label>
                                <Textarea
                                    id="notes"
                                    rows={4}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Tambahkan catatan kondisi instalasi atau posisi unit..."
                                />
                                <InputError message={errors.notes} />
                            </div>
                        </CardContent>

                        <CardFooter className="flex items-center justify-end gap-3 border-t border-border/60 pt-5">
                            <Button type="button" variant="outline" asChild disabled={processing}>
                                <Link href={route('FilterQR.index')}>Batal</Link>
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
