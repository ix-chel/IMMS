import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, MapPin, Package, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface InventoryData {
    id: number;
    name: string;
    sku?: string | null;
    type?: string | null;
    unit?: string | null;
    location?: string | null;
    quantity: number;
    low_stock_threshold: number | null;
    lastUpdater?: { name: string } | null;
}

interface IndexProps extends PageProps {
    inventoryItems: PaginatedData<InventoryData>;
    filters: {
        search?: string;
        show_low_stock?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Inventori Sparepart', href: '/inventory' },
];

export default function Index({ auth, inventoryItems, filters }: IndexProps) {
    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [showLowStock, setShowLowStock] = useState(Boolean(filters?.show_low_stock));
    const [deleteTarget, setDeleteTarget] = useState<InventoryData | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route('inventory.index'),
                {
                    search: searchTerm.trim() || undefined,
                    show_low_stock: showLowStock ? '1' : undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, showLowStock]);

    const hasFilters = Boolean(searchTerm || showLowStock);

    const resetFilters = () => {
        setSearchTerm('');
        setShowLowStock(false);
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('inventory.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title="Inventori Sparepart" />

            <PageHeader
                title="Inventori Sparepart & Media Filter"
                description="Pantau ketersediaan membran RO, cartridge, media karbon, dan komponen pendukung perawatan."
                actions={
                    <Button asChild>
                        <Link href={route('inventory.create')}>
                            <Plus className="size-4" />
                            <span>Tambah Barang</span>
                        </Link>
                    </Button>
                }
            />

            {/* Search & Low Stock Toggle Bar */}
            <Card className="py-4">
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Cari nama barang, SKU, atau lokasi..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant={showLowStock ? 'default' : 'outline'}
                            size="sm"
                            aria-pressed={showLowStock}
                            onClick={() => setShowLowStock((prev) => !prev)}
                        >
                            <AlertTriangle className="size-4" />
                            <span>{showLowStock ? 'Menampilkan Stok Rendah' : 'Filter Stok Rendah'}</span>
                        </Button>

                        {hasFilters && (
                            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                                <RotateCcw className="size-3.5" />
                                <span>Reset</span>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {inventoryItems.data.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="Tidak ada item inventori"
                    description={
                        hasFilters
                            ? 'Tidak ditemukan barang yang sesuai dengan filter pencarian atau stok rendah.'
                            : 'Mulai catat stok sparepart, membran, dan media filter ke dalam inventori.'
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={resetFilters}>
                                Tampilkan Semua Barang
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={route('inventory.create')}>
                                    <Plus className="size-4" />
                                    <span>Tambah Barang</span>
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {inventoryItems.data.map((item) => {
                            const isLowStock =
                                item.low_stock_threshold !== null && item.quantity <= item.low_stock_threshold;

                            return (
                                <Card
                                    key={item.id}
                                    className={`hover-lift flex flex-col justify-between ${isLowStock ? 'border-amber-500/40' : ''}`}
                                >
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <CardTitle className="truncate text-base">{item.name}</CardTitle>
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                                    {item.sku && <span className="font-mono">SKU: {item.sku}</span>}
                                                    {item.type && (
                                                        <Badge variant="outline" className="text-[10px] capitalize">
                                                            {item.type}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <Badge variant={isLowStock ? 'warning' : 'success'}>
                                                {isLowStock ? 'Stok Menipis' : 'Tersedia'}
                                            </Badge>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="flex flex-col gap-3 pb-2">
                                        <div className="flex items-baseline justify-between rounded-lg bg-muted/35 px-3.5 py-2.5">
                                            <span className="text-xs text-muted-foreground">Jumlah Stok</span>
                                            <div className="text-right">
                                                <span className="text-xl font-bold text-foreground">{item.quantity}</span>{' '}
                                                <span className="text-xs font-medium text-muted-foreground">{item.unit || 'unit'}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                                            {item.low_stock_threshold !== null && (
                                                <div className="flex items-center justify-between">
                                                    <span>Batas minimum:</span>
                                                    <span className="font-medium text-foreground">
                                                        {item.low_stock_threshold} {item.unit || 'unit'}
                                                    </span>
                                                </div>
                                            )}
                                            {item.location && (
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin className="size-3.5 shrink-0 text-primary" />
                                                    <span className="truncate">{item.location}</span>
                                                </div>
                                            )}
                                            {item.lastUpdater?.name && (
                                                <p className="pt-0.5 text-[11px]">Diperbarui oleh {item.lastUpdater.name}</p>
                                            )}
                                        </div>
                                    </CardContent>

                                    <CardFooter className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-4">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('inventory.edit', item.id)}>
                                                <Pencil className="size-3.5" />
                                                <span>Edit Stok</span>
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => setDeleteTarget(item)}
                                            aria-label={`Hapus ${item.name}`}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    <PaginationBar
                        links={inventoryItems.links}
                        from={inventoryItems.from}
                        to={inventoryItems.to}
                        total={inventoryItems.total}
                        prevUrl={inventoryItems.prev_page_url}
                        nextUrl={inventoryItems.next_page_url}
                    />
                </>
            )}

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Item Inventori?"
                description={`Apakah Anda yakin ingin menghapus "${deleteTarget?.name}" dari daftar inventori?`}
                isProcessing={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
