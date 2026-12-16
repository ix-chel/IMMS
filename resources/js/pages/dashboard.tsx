import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import AppLayout from '@/layouts/app-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    Calendar as CalendarIcon,
    ChevronDown,
    ClipboardPlus,
    Package as PackageIcon,
    QrCode,
    Store,
    TrendingUp,
} from 'lucide-react';
import * as React from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type ActivityType = 'inventory' | 'schedule' | 'company' | 'qr' | 'store';

const breadcrumbs = [{ title: 'Dashboard', href: '/dashboard' }];

const activityData = [
    { day: 'Sen', perusahaan: 12, toko: 34, maintenance: 20 },
    { day: 'Sel', perusahaan: 13, toko: 36, maintenance: 24 },
    { day: 'Rab', perusahaan: 14, toko: 39, maintenance: 19 },
    { day: 'Kam', perusahaan: 14, toko: 41, maintenance: 28 },
    { day: 'Jum', perusahaan: 15, toko: 43, maintenance: 32 },
    { day: 'Sab', perusahaan: 15, toko: 44, maintenance: 16 },
    { day: 'Min', perusahaan: 15, toko: 45, maintenance: 12 },
];

const qrData = [
    { day: 'Sen', total: 30 },
    { day: 'Sel', total: 45 },
    { day: 'Rab', total: 50 },
    { day: 'Kam', total: 60 },
    { day: 'Jum', total: 55 },
    { day: 'Sab', total: 25 },
    { day: 'Min', total: 20 },
];

const cityData = [
    { name: 'Jakarta', value: 45 },
    { name: 'Bandung', value: 30 },
    { name: 'Surabaya', value: 20 },
    { name: 'Medan', value: 15 },
    { name: 'Bekasi', value: 10 },
    { name: 'Tangerang', value: 5 },
    { name: 'Depok', value: 3 },
];

const chartPalette = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
    'var(--chart-1)',
    'var(--chart-2)',
];

const storeHealthRows = [
    { name: 'Cabang Kemayoran Pusat', status: 'Aktif', stockLevel: 85, variant: 'success' as const },
    { name: 'Cabang Bandung Dago', status: 'Perlu Perhatian', stockLevel: 45, variant: 'warning' as const },
    { name: 'Cabang Surabaya Gubeng', status: 'Aktif', stockLevel: 92, variant: 'success' as const },
    { name: 'Cabang Bekasi Barat', status: 'Aktif', stockLevel: 70, variant: 'success' as const },
    { name: 'Cabang Medan Baru', status: 'Perlu Perhatian', stockLevel: 52, variant: 'warning' as const },
];

const recentActivities: {
    title: string;
    description: string;
    time: string;
    type: ActivityType;
}[] = [
    { title: 'Cabang Baru Terdaftar', description: 'Store Kemayoran ditambahkan ke sistem', time: 'Baru saja', type: 'store' },
    { title: 'Pembaruan Stok Inventori', description: 'Membran RO 4040 & cartridge filter diperbarui', time: '2 jam lalu', type: 'inventory' },
    { title: 'Jadwal Servis Dibuat', description: 'Kunjungan perawatan rutin minggu ini dijadwalkan', time: '4 jam lalu', type: 'schedule' },
    { title: 'Registrasi QR Unit', description: 'Kode QR unit filter baru diaktifkan untuk cabang', time: '6 jam lalu', type: 'qr' },
    { title: 'Klien Perusahaan Baru', description: 'Akun korporat baru terverifikasi di platform', time: '1 hari lalu', type: 'company' },
];

export default function Dashboard() {
    const [chartView, setChartView] = React.useState<'qr' | 'city'>('city');
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name;
    const isAdmin = !roleName || roleName === 'super-admin' || roleName === 'admin';
    const canOperate = isAdmin || roleName === 'technician';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <PageHeader
                title={`Selamat Datang, ${props.auth?.user?.name || 'Pengguna'}`}
                description="Ringkasan operasional perawatan filter air, status cabang, dan performa jadwal teknisi."
                actions={
                    <>
                        {canOperate && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/schedules">
                                    <CalendarIcon className="size-4" />
                                    <span>Lihat Jadwal</span>
                                </Link>
                            </Button>
                        )}
                        <Button size="sm" asChild>
                            <Link href={isAdmin ? '/maintenancereport' : '/feedback/create'}>
                                <ClipboardPlus className="size-4" />
                                <span>{isAdmin ? 'Laporan Servis' : 'Kirim Feedback'}</span>
                            </Link>
                        </Button>
                    </>
                }
            />

            {/* KPI Cards Grid (No nested interactive controls inside <a>!) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Perusahaan"
                    value="15"
                    subtitle="Klien B2B terdaftar"
                    trend="+2 bulan ini"
                    href={isAdmin ? '/companies' : undefined}
                    icon={Building2}
                />
                <StatCard
                    title="Total Cabang & Toko"
                    value="45"
                    subtitle="Titik instalasi aktif"
                    trend="+5 cabang"
                    href={isAdmin ? '/stores' : undefined}
                    icon={Store}
                />
                <BreakdownStatCard
                    title="Total Inventori"
                    value="1.234"
                    subtitle="Unit sparepart & media"
                    href={canOperate ? '/inventory' : undefined}
                    icon={PackageIcon}
                    items={[
                        { label: 'Item Stok Rendah', value: '10 item', tone: 'warning' },
                        { label: 'Pipa & Fitting Cadangan', value: '5 set' },
                        { label: 'Membran & Cartridge Sisa', value: '8 unit' },
                    ]}
                />
                <BreakdownStatCard
                    title="Jadwal Maintenance"
                    value="20"
                    subtitle="Siklus servis bulan ini"
                    href={canOperate ? '/schedules' : undefined}
                    icon={CalendarIcon}
                    items={[
                        { label: 'Terjadwal Aktif', value: '8 jadwal' },
                        { label: 'Sedang Dikerjakan', value: '5 jadwal', tone: 'info' },
                        { label: 'Selesai Tepat Waktu', value: '4 jadwal', tone: 'success' },
                        { label: 'Dibatalkan', value: '3 jadwal' },
                    ]}
                />
            </div>

            {/* Row 1: Operational Trend Chart & Activity Timeline */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-7">
                    <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-base">Tren Aktivitas Operasional</CardTitle>
                            <CardDescription>Perbandingan pertumbuhan cabang & eksekusi servis mingguan</CardDescription>
                        </div>
                        <Badge variant="outline" className="w-fit gap-1">
                            <TrendingUp className="size-3 text-primary" />
                            <span>Senin – Minggu</span>
                        </Badge>
                    </CardHeader>
                    <CardContent className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activityData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="gradToko" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.32} />
                                        <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="gradMaint" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.32} />
                                        <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="day" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--popover)',
                                        borderColor: 'var(--border)',
                                        color: 'var(--popover-foreground)',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.8125rem',
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                                <Area
                                    type="monotone"
                                    name="Cabang Aktif"
                                    dataKey="toko"
                                    stroke="var(--chart-1)"
                                    strokeWidth={2}
                                    fill="url(#gradToko)"
                                />
                                <Area
                                    type="monotone"
                                    name="Servis Maintenance"
                                    dataKey="maintenance"
                                    stroke="var(--chart-2)"
                                    strokeWidth={2}
                                    fill="url(#gradMaint)"
                                />
                                <Area
                                    type="monotone"
                                    name="Perusahaan"
                                    dataKey="perusahaan"
                                    stroke="var(--chart-3)"
                                    strokeWidth={2}
                                    fill="transparent"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-5">
                    <CardHeader>
                        <CardTitle className="text-base">Aktivitas Sistem Terbaru</CardTitle>
                        <CardDescription>Log pembaruan data cabang, QR, dan perawatan</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col divide-y divide-border/60">
                            {recentActivities.map((item, index) => (
                                <ActivityRow key={`${item.title}-${index}`} {...item} />
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Row 2: Store Health Table & City / QR Distribution */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-7">
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <div>
                            <CardTitle className="text-base">Status Kesiapan Cabang</CardTitle>
                            <CardDescription>Kondisi perangkat filtrasi dan ketersediaan media filter</CardDescription>
                        </div>
                        {isAdmin && (
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/stores">
                                    <span>Semua Toko</span>
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Cabang</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Kesiapan Media</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {storeHealthRows.map((row) => (
                                    <TableRow key={row.name}>
                                        <TableCell className="font-medium text-foreground">{row.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={row.variant}>{row.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="ml-auto flex w-28 items-center justify-end gap-2">
                                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className={`h-full rounded-full ${
                                                            row.variant === 'success' ? 'bg-emerald-500' : 'bg-amber-500'
                                                        }`}
                                                        style={{ width: `${row.stockLevel}%` }}
                                                    />
                                                </div>
                                                <span className="w-9 font-mono text-xs text-muted-foreground">{row.stockLevel}%</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card className="flex flex-col lg:col-span-5">
                    <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-base">
                                {chartView === 'city' ? 'Sebaran Kota Klien' : 'Pemindaian QR per Hari'}
                            </CardTitle>
                            <CardDescription>
                                {chartView === 'city' ? 'Jumlah titik instalasi aktif per wilayah' : 'Frekuensi scan QR unit oleh teknisi'}
                            </CardDescription>
                        </div>
                        <ToggleGroup
                            type="single"
                            size="sm"
                            variant="outline"
                            value={chartView}
                            onValueChange={(val) => {
                                if (val === 'city' || val === 'qr') setChartView(val);
                            }}
                            aria-label="Pilih tampilan grafik"
                        >
                            <ToggleGroupItem value="city" className="px-2.5 text-xs">
                                Kota
                            </ToggleGroupItem>
                            <ToggleGroupItem value="qr" className="px-2.5 text-xs">
                                QR Harian
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </CardHeader>

                    <CardContent className="flex flex-1 items-center justify-center">
                        {chartView === 'qr' ? (
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={qrData} margin={{ top: 8, left: -16, right: 8, bottom: 0 }}>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                                    <Tooltip
                                        cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                                        contentStyle={{
                                            backgroundColor: 'var(--popover)',
                                            borderColor: 'var(--border)',
                                            color: 'var(--popover-foreground)',
                                            borderRadius: '0.5rem',
                                            fontSize: '0.8125rem',
                                        }}
                                    />
                                    <Bar dataKey="total" name="Total Scan QR" radius={[6, 6, 0, 0]}>
                                        {qrData.map((_, i) => (
                                            <Cell key={i} fill={chartPalette[i % chartPalette.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={cityData} layout="vertical" margin={{ top: 4, left: 4, right: 12, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        axisLine={false}
                                        tickLine={false}
                                        width={84}
                                        tick={{ fill: 'var(--foreground)', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                                        contentStyle={{
                                            backgroundColor: 'var(--popover)',
                                            borderColor: 'var(--border)',
                                            color: 'var(--popover-foreground)',
                                            borderRadius: '0.5rem',
                                            fontSize: '0.8125rem',
                                        }}
                                    />
                                    <Bar dataKey="value" name="Jumlah Cabang" radius={[0, 6, 6, 0]}>
                                        {cityData.map((_, i) => (
                                            <Cell key={i} fill={chartPalette[i % chartPalette.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

// ———— Dashboard Subcomponents ————

function StatCard({
    title,
    value,
    subtitle,
    trend,
    href,
    icon: Icon,
}: {
    title: string;
    value: string;
    subtitle: string;
    trend: string;
    href?: string;
    icon: React.ElementType;
}) {
    return (
        <Card className="hover-lift gap-4 py-5">
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <Badge variant="success">{trend}</Badge>
                </div>
                <div>
                    <p className="text-2xl font-bold tracking-tight text-foreground">{value}</p>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground/90">{title}</p>
                        {href && (
                            <Link
                                href={href}
                                className="inline-flex items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                            >
                                <span>Buka</span>
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">{subtitle}</p>
                </div>
            </CardContent>
        </Card>
    );
}

function BreakdownStatCard({
    title,
    value,
    subtitle,
    href,
    icon: Icon,
    items,
}: {
    title: string;
    value: string;
    subtitle: string;
    href?: string;
    icon: React.ElementType;
    items: { label: string; value: string; tone?: 'warning' | 'success' | 'info' }[];
}) {
    return (
        <Card className="hover-lift gap-4 py-5">
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-7 gap-1 px-2.5 text-xs">
                                <span>Rincian</span>
                                <ChevronDown className="size-3.5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            {items.map((item) => (
                                <DropdownMenuItem key={item.label} className="flex items-center justify-between gap-3 text-xs">
                                    <span className="text-muted-foreground">{item.label}</span>
                                    <Badge variant={item.tone ?? 'secondary'} className="text-[11px]">
                                        {item.value}
                                    </Badge>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div>
                    <p className="text-2xl font-bold tracking-tight text-foreground">{value}</p>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground/90">{title}</p>
                        {href && (
                            <Link
                                href={href}
                                className="inline-flex items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                            >
                                <span>Buka</span>
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">{subtitle}</p>
                </div>
            </CardContent>
        </Card>
    );
}

function ActivityRow({
    title,
    description,
    time,
    type,
}: {
    title: string;
    description: string;
    time: string;
    type: ActivityType;
}) {
    const iconConfig: Record<ActivityType, { icon: React.ElementType; className: string }> = {
        inventory: { icon: PackageIcon, className: 'bg-sky-500/12 text-sky-600 dark:text-sky-400' },
        schedule: { icon: CalendarIcon, className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' },
        company: { icon: Building2, className: 'bg-amber-500/12 text-amber-600 dark:text-amber-400' },
        qr: { icon: QrCode, className: 'bg-primary/12 text-primary' },
        store: { icon: Store, className: 'bg-teal-500/12 text-teal-600 dark:text-teal-400' },
    };

    const { icon: Icon, className } = iconConfig[type];

    return (
        <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <div className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${className}`}>
                <Icon className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <h4 className="truncate text-sm font-medium text-foreground">{title}</h4>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{time}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
