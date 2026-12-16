import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Building2, MapPin, Pencil, Phone, QrCode, Store, UserCheck } from 'lucide-react';

interface StoreData {
    id: number;
    name: string;
    address?: string | null;
    city?: string | null;
    phone?: string | null;
    contact_person?: string | null;
    status?: string;
    company?: { id: number; name: string } | null;
}

interface ShowProps extends PageProps {
    store: StoreData;
}

export default function Show({ auth, store }: ShowProps) {
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name;
    const isAdmin = !roleName || roleName === 'super-admin' || roleName === 'admin';
    const isActive = !store.status || store.status === 'active';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        ...(isAdmin ? [{ title: 'Cabang & Toko', href: '/stores' }] : []),
        { title: store.name, href: `/stores/${store.id}` },
    ];

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title={`Detail Cabang — ${store.name}`} />

            <PageHeader
                title={store.name}
                description={store.company?.name ? `Bagian dari ${store.company.name}` : 'Informasi detail titik instalasi cabang.'}
                backHref={isAdmin ? route('stores.index') : route('dashboard')}
                backLabel={isAdmin ? 'Kembali ke Daftar Cabang' : 'Kembali ke Dashboard'}
                badge={<Badge variant={isActive ? 'success' : 'secondary'}>{isActive ? 'Aktif' : 'Nonaktif'}</Badge>}
                actions={
                    isAdmin ? (
                        <>
                            <Button variant="outline" asChild>
                                <Link href={route('stores.qrcodes.store', store.id)}>
                                    <QrCode className="size-4" />
                                    <span>QR Cabang</span>
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={route('stores.edit', store.id)}>
                                    <Pencil className="size-4" />
                                    <span>Edit Cabang</span>
                                </Link>
                            </Button>
                        </>
                    ) : undefined
                }
            />

            <div className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                                <Store className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-base">Profil Lokasi & Kontak</CardTitle>
                                <CardDescription>Detail alamat fisik dan penanggung jawab di lokasi.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-border/70 bg-muted/25 p-4">
                            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <Building2 className="size-3.5" />
                                Perusahaan Induk
                            </p>
                            <p className="mt-1 text-sm font-semibold text-foreground">{store.company?.name || 'Tidak tercatat'}</p>
                        </div>

                        <div className="rounded-xl border border-border/70 bg-muted/25 p-4">
                            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <Phone className="size-3.5" />
                                Nomor Telepon
                            </p>
                            <p className="mt-1 text-sm font-semibold text-foreground">{store.phone || 'Belum dicantumkan'}</p>
                        </div>

                        {store.contact_person && (
                            <div className="rounded-xl border border-border/70 bg-muted/25 p-4 sm:col-span-2">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                    <UserCheck className="size-3.5" />
                                    Penanggung Jawab (PIC)
                                </p>
                                <p className="mt-1 text-sm font-semibold text-foreground">{store.contact_person}</p>
                            </div>
                        )}

                        <div className="rounded-xl border border-border/70 bg-muted/25 p-4 sm:col-span-2">
                            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <MapPin className="size-3.5" />
                                Alamat Lengkap
                            </p>
                            <p className="mt-1 text-sm leading-relaxed font-medium text-foreground">
                                {store.address || 'Alamat belum dicantumkan'}
                                {store.city ? `, ${store.city}` : ''}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
