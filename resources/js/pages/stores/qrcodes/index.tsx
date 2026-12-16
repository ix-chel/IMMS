import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type Store } from '@/types';
import { Head } from '@inertiajs/react';
import { Download, QrCode, Store as StoreIcon } from 'lucide-react';

interface StoreCode {
    id: number;
    store: Store;
    status: 'active' | 'inactive';
    created_at: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Cabang & Toko', href: '/stores' },
    { title: 'QR Code Toko', href: '/stores/qrcodes' },
];

export default function StoreQrIndex({ qrs }: { qrs: PaginatedData<StoreCode> }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="QR Code Toko" />

            <PageHeader
                title="Kode QR Identitas Toko"
                description="Unduh label QR Code resmi untuk ditempelkan pada area instalasi filter masing-masing cabang."
                backHref={route('stores.index')}
                backLabel="Kembali ke Daftar Cabang"
            />

            {qrs.data.length === 0 ? (
                <EmptyState
                    icon={QrCode}
                    title="Belum ada kode QR toko"
                    description="Kode QR toko akan muncul secara otomatis setelah data cabang dan unit QR dibuat."
                />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {qrs.data.map((qr) => {
                            const isActive = qr.status === 'active';
                            return (
                                <Card key={qr.id} className="hover-lift">
                                    <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                                                <StoreIcon className="size-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <CardTitle className="truncate text-base">{qr.store?.name ?? `Toko #${qr.id}`}</CardTitle>
                                                <p className="mt-0.5 font-mono text-xs text-muted-foreground">ID QR #{qr.id}</p>
                                            </div>
                                        </div>
                                        <Badge variant={isActive ? 'success' : 'secondary'}>{isActive ? 'Aktif' : 'Nonaktif'}</Badge>
                                    </CardHeader>
                                    <CardContent className="flex items-center justify-between border-t border-border/60 pt-4">
                                        <span className="text-xs text-muted-foreground">
                                            Dibuat {new Date(qr.created_at).toLocaleDateString('id-ID')}
                                        </span>
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={route('store-qrcodes.download', qr.id)}>
                                                <Download className="size-3.5" />
                                                <span>Unduh PNG</span>
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    <PaginationBar
                        links={qrs.links}
                        from={qrs.from}
                        to={qrs.to}
                        total={qrs.total}
                        prevUrl={qrs.prev_page_url}
                        nextUrl={qrs.next_page_url}
                    />
                </>
            )}
        </AppLayout>
    );
}
