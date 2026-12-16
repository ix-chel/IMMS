import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import gambar1 from '@/pages/1.jpg';
import gambar2 from '@/pages/2.jpg';
import gambar3 from '@/pages/3.jpg';
import gambar4 from '@/pages/4.jpg';
import logo from '@/pages/toya.png';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CalendarCheck2,
    CheckCircle2,
    ClipboardCheck,
    Droplets,
    Factory,
    MapPin,
    MessageCircle,
    QrCode,
    ShieldCheck,
    Store,
} from 'lucide-react';

const filtrationSystems = [
    {
        title: 'Reverse Osmosis Sea Water (ROSW)',
        category: 'Desalinasi Industri',
        description: 'Sistem pemurnian air laut bertekanan tinggi untuk kebutuhan industri pesisir, perhotelan, dan fasilitas komersial.',
        image: gambar1,
        alt: 'Unit sistem filtrasi Reverse Osmosis Sea Water Toya Bumi Bersih',
    },
    {
        title: 'Ready To Drink System (RTD)',
        category: 'Air Siap Minum',
        description: 'Instalasi pemurnian air siap minum higienis untuk jaringan ritel, restoran, perkantoran, dan waralaba.',
        image: gambar2,
        alt: 'Unit sistem filtrasi air siap minum Ready To Drink Toya Bumi Bersih',
    },
    {
        title: 'Multi-Stage Tabung Filter',
        category: 'Pra-Filtrasi Komersial',
        description: 'Penyaringan sedimen, besi, mangan, dan karbon aktif berkapasitas besar untuk menjaga kualitas air baku.',
        image: gambar3,
        alt: 'Unit tabung filter multi-stage Toya Bumi Bersih',
    },
    {
        title: 'Reverse Osmosis Brackish Water (ROBW)',
        category: 'Pengolahan Air Payau',
        description: 'Solusi filtrasi membran presisi untuk menurunkan kadar TDS tinggi pada sumber air tanah dan kawasan industri.',
        image: gambar4,
        alt: 'Unit sistem Reverse Osmosis Brackish Water Toya Bumi Bersih',
    },
];

const features = [
    {
        icon: CalendarCheck2,
        title: 'Jadwal Servis Terukur',
        description: 'Penjadwalan berkala setiap titik filter cabang agar pergantian media dan membran selalu tepat waktu.',
    },
    {
        icon: QrCode,
        title: 'Identitas QR per Unit Filter',
        description: 'Setiap unit filter dan cabang memiliki kode QR unik untuk pemindaian cepat serta pelacakan riwayat instalasi.',
    },
    {
        icon: ClipboardCheck,
        title: 'Laporan Teknisi Terverifikasi',
        description: 'Dokumentasi foto lapangan, kondisi perangkat, dan penggantian komponen tercatat langsung dan ditinjau admin.',
    },
    {
        icon: ShieldCheck,
        title: 'Kontrol Multi-Cabang Terpusat',
        description: 'Pantau status perangkat seluruh toko, stok sparepart, dan tiket masukan dalam satu dashboard terintegrasi.',
    },
];

const workflowSteps = [
    {
        step: '01',
        title: 'Registrasi & Pemetaan Cabang',
        description: 'Daftarkan perusahaan beserta seluruh lokasi toko atau fasilitas produksi yang menggunakan sistem filter air.',
    },
    {
        step: '02',
        title: 'Pemasangan & Registrasi QR',
        description: 'Tim teknis memasang unit filtrasi dan menempelkan QR Code terenkripsi pada setiap titik perangkat.',
    },
    {
        step: '03',
        title: 'Inspeksi & Perawatan Berkala',
        description: 'Teknisi mengunjungi lokasi sesuai jadwal, memindai QR unit, mengganti media filter, dan mengunggah bukti kerja.',
    },
    {
        step: '04',
        title: 'Verifikasi Mutu & Riwayat Digital',
        description: 'Manajemen memantau hasil pengecekan kualitas air, status persetujuan laporan, dan histori perawatan kapan saja.',
    },
];

const sectors = [
    {
        icon: Store,
        title: 'Jaringan Ritel & F&B',
        description: 'Standarisasi kualitas air baku untuk ratusan gerai kopi, restoran, dan minimarket dengan kontrol terpusat.',
    },
    {
        icon: Droplets,
        title: 'Depot & Bisnis Air Minum',
        description: 'Pemeliharaan membran RO dan sterilisasi UV rutin guna menjaga higienitas air minum setiap hari.',
    },
    {
        icon: Factory,
        title: 'Pabrik & Manufaktur',
        description: 'Pengolahan air proses industri skala besar dari sumber air tanah, air payau, hingga desalinasi air laut.',
    },
    {
        icon: Building2,
        title: 'Gedung & Properti Komersial',
        description: 'Solusi pengolahan air bersih terpadu untuk kawasan ruko, perhotelan, apartemen, dan fasilitas publik.',
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props || {};

    return (
        <>
            <Head title="Toya Bumi Bersih — Sistem Manajemen & Perawatan Filter Air Bisnis">
                <meta
                    name="description"
                    content="Instalasi dan manajemen perawatan filter air B2B berbasis QR Code untuk jaringan ritel, pabrik, dan properti komersial oleh PT Toya Bumi Bersih."
                />
            </Head>

            <div className="min-h-svh bg-background text-foreground">
                {/* Header Navigation */}
                <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-md">
                    <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
                        <Link href={route('home')} className="flex items-center gap-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-md">
                            <img src={logo} alt="Logo Toya Bumi Bersih" className="h-10 w-auto object-contain" />
                            <div className="hidden flex-col leading-tight sm:flex">
                                <span className="text-sm font-bold tracking-tight text-foreground">Toya Bumi Bersih</span>
                                <span className="text-[11px] font-medium text-muted-foreground">IMMS Water Filtration</span>
                            </div>
                        </Link>

                        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
                            <a href="#sistem" className="transition-colors hover:text-foreground">
                                Sistem Filter
                            </a>
                            <a href="#layanan" className="transition-colors hover:text-foreground">
                                Keunggulan IMMS
                            </a>
                            <a href="#alur-kerja" className="transition-colors hover:text-foreground">
                                Cara Kerja
                            </a>
                            <a href="#kontak" className="transition-colors hover:text-foreground">
                                Lokasi & Kontak
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            <AppearanceToggleDropdown />
                            {auth?.user ? (
                                <Button asChild size="sm">
                                    <Link href={route('dashboard')}>
                                        <span>Buka Dashboard</span>
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={route('login')}>Masuk</Link>
                                    </Button>
                                    <Button size="sm" asChild>
                                        <Link href={route('register')}>Daftar Akun</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Screen 1: Hero Section */}
                    <section className="flex min-h-[calc(100svh-4rem)] items-center border-b border-border/60 py-14 lg:py-20">
                        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
                            <div className="flex flex-col gap-6 lg:col-span-6">
                                <div className="flex items-center gap-2">
                                    <Badge variant="info" className="px-3 py-1 text-xs">
                                        4 Sistem Filtrasi Industri & Komersial
                                    </Badge>
                                </div>

                                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.14]">
                                    Instalasi & Perawatan Filter Air Bisnis dengan Pelacakan QR Terpusat
                                </h1>

                                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    Toya Bumi Bersih memadukan rekayasa pemurnian air (ROSW, ROBW, RTD, Multi-Stage) dengan platform IMMS untuk
                                    memastikan kualitas air setiap cabang Anda terjaga tanpa jeda operasional.
                                </p>

                                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                                    {auth?.user ? (
                                        <Button size="lg" asChild>
                                            <Link href={route('dashboard')}>
                                                <span>Masuk ke Dashboard IMMS</span>
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button size="lg" asChild>
                                            <Link href={route('register')}>
                                                <span>Daftar Akun Bisnis</span>
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                    )}
                                    <Button size="lg" variant="outline" asChild>
                                        <a href="https://wa.me/6289524874998" target="_blank" rel="noopener noreferrer">
                                            <MessageCircle className="size-4" />
                                            <span>Konsultasi Tim Teknis</span>
                                        </a>
                                    </Button>
                                </div>

                                <div className="grid grid-cols-3 gap-4 border-t border-border/70 pt-6">
                                    <div>
                                        <p className="text-xl font-bold text-foreground sm:text-2xl">QR Unit</p>
                                        <p className="text-xs text-muted-foreground">Identitas per cabang</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-foreground sm:text-2xl">Real-Time</p>
                                        <p className="text-xs text-muted-foreground">Laporan & foto teknisi</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-foreground sm:text-2xl">Multi-Site</p>
                                        <p className="text-xs text-muted-foreground">Monitoring terpusat</p>
                                    </div>
                                </div>
                            </div>

                            {/* Live Product UI Frame (design-taste-frontend software/service app-frame pattern) */}
                            <div className="lg:col-span-6">
                                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                                    <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className="size-2.5 rounded-full bg-border" />
                                            <span className="size-2.5 rounded-full bg-border" />
                                            <span className="size-2.5 rounded-full bg-border" />
                                            <span className="ml-2 font-mono text-xs text-muted-foreground">imms.toyabumibersih / monitoring</span>
                                        </div>
                                        <Badge variant="success">Sistem Aktif</Badge>
                                    </div>

                                    <div className="flex flex-col gap-4 p-5 sm:p-6">
                                        <div className="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-background p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                                                    <QrCode className="size-5" aria-hidden="true" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-foreground">Unit RTD-04 • Cabang Kemayoran</p>
                                                    <p className="text-xs text-muted-foreground">Inspeksi rutin membran RO & karbon aktif</p>
                                                </div>
                                            </div>
                                            <Badge variant="success">Disetujui</Badge>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5">
                                                <p className="text-xs text-muted-foreground">Kondisi Perangkat</p>
                                                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                    Optimal (TDS Stabil)
                                                </p>
                                            </div>
                                            <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5">
                                                <p className="text-xs text-muted-foreground">Jadwal Berikutnya</p>
                                                <p className="mt-1 text-sm font-semibold text-foreground">Terjadwal Otomatis</p>
                                            </div>
                                        </div>

                                        <div className="overflow-hidden rounded-xl border border-border/80 bg-muted/30">
                                            <img
                                                src={gambar2}
                                                alt="Instalasi unit sistem filtrasi air Toya Bumi Bersih"
                                                className="h-52 w-full object-cover object-center"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Screen 2: Real Water Filtration Systems Grid (No carousels, no bare captions under images) */}
                    <section id="sistem" className="border-b border-border/60 bg-muted/25 py-20">
                        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
                            <div className="mb-12 flex flex-col gap-3 sm:max-w-2xl">
                                <Badge variant="secondary" className="w-fit">
                                    Unit & Teknologi Filtrasi
                                </Badge>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                    Empat Sistem Pengolahan Air Sesuai Karakteristik Sumber Air
                                </h2>
                                <p className="text-base text-muted-foreground">
                                    Setiap unit dirancang dan dirawat sesuai spesifikasi kapasitas harian serta parameter kualitas air di lokasi Anda.
                                </p>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                {filtrationSystems.map((item) => (
                                    <Card key={item.title} className="group hover-lift overflow-hidden py-0 gap-0">
                                        <div className="aspect-16/10 w-full overflow-hidden border-b border-border/60 bg-muted">
                                            <img
                                                src={item.image}
                                                alt={item.alt}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                                            />
                                        </div>
                                        <CardHeader className="pt-5 pb-2">
                                            <div className="mb-1">
                                                <Badge variant="outline" className="text-[11px]">
                                                    {item.category}
                                                </Badge>
                                            </div>
                                            <CardTitle className="text-lg">{item.title}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="pb-6">
                                            <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Screen 3: IMMS Platform Capabilities */}
                    <section id="layanan" className="border-b border-border/60 py-20">
                        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
                            <div className="mb-12 flex flex-col gap-3 sm:max-w-2xl">
                                <Badge variant="secondary" className="w-fit">
                                    Platform IMMS
                                </Badge>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                    Kontrol Penuh Perawatan Filter Air di Seluruh Cabang
                                </h2>
                                <p className="text-base text-muted-foreground">
                                    Tidak ada lagi jadwal servis terlewat atau catatan kertas yang hilang. Seluruh aktivitas teknisi terdokumentasi
                                    transparan.
                                </p>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {features.map((feature) => {
                                    const Icon = feature.icon;
                                    return (
                                        <Card key={feature.title} className="hover-lift">
                                            <CardHeader>
                                                <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
                                                    <Icon className="size-5" aria-hidden="true" />
                                                </div>
                                                <CardTitle className="text-base">{feature.title}</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <CardDescription className="text-sm leading-relaxed">{feature.description}</CardDescription>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Screen 4: Workflow & Industry Sectors */}
                    <section id="alur-kerja" className="border-b border-border/60 bg-muted/25 py-20">
                        <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-5 sm:px-8">
                            <div>
                                <div className="mb-10 flex flex-col gap-3 sm:max-w-2xl">
                                    <Badge variant="secondary" className="w-fit">
                                        Alur Operasional
                                    </Badge>
                                    <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                        Cara Kerja Sistem Perawatan Terintegrasi
                                    </h2>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                    {workflowSteps.map((item) => (
                                        <Card key={item.step} className="relative">
                                            <CardHeader>
                                                <span className="font-mono text-xs font-semibold tracking-wider text-primary">
                                                    LANGKAH {item.step}
                                                </span>
                                                <CardTitle className="pt-1 text-base">{item.title}</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="mb-8 flex flex-col gap-2">
                                    <h3 className="text-xl font-bold tracking-tight text-foreground">Sektor Bisnis yang Kami Layani</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Solusi skala cabang tunggal hingga jaringan nasional multi-kota.
                                    </p>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                    {sectors.map((sector) => {
                                        const Icon = sector.icon;
                                        return (
                                            <div
                                                key={sector.title}
                                                className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-5 shadow-2xs"
                                            >
                                                <Icon className="size-5 text-primary" aria-hidden="true" />
                                                <h4 className="text-sm font-semibold text-foreground">{sector.title}</h4>
                                                <p className="text-xs leading-relaxed text-muted-foreground">{sector.description}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Screen 5: Office Visit & Closing CTA */}
                    <section id="kontak" className="py-20">
                        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-12">
                            <Card className="lg:col-span-5">
                                <CardHeader>
                                    <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                                        <MapPin className="size-5" aria-hidden="true" />
                                    </div>
                                    <CardTitle className="text-xl">Kantor Operasional Kami</CardTitle>
                                    <CardDescription>
                                        Jadwalkan kunjungan survei lokasi atau diskusi kebutuhan sistem filtrasi air bersama engineer kami.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-5">
                                    <div className="rounded-lg border border-border/80 bg-muted/30 p-4 text-sm">
                                        <p className="font-semibold text-foreground">PT Toya Bumi Bersih</p>
                                        <p className="mt-1 text-muted-foreground">Jl. Berlian Raya, Sumur Batu, Kemayoran, Jakarta Pusat</p>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        <Button variant="outline" size="sm" asChild>
                                            <a
                                                href="https://www.openstreetmap.org/search?query=Jl+Berlian+Raya+Kemayoran+Jakarta+Pusat"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <MapPin className="size-4" />
                                                <span>Lihat Peta Area</span>
                                            </a>
                                        </Button>
                                        <Button variant="outline" size="sm" asChild>
                                            <a href="https://wa.me/6289524874998" target="_blank" rel="noopener noreferrer">
                                                <MessageCircle className="size-4" />
                                                <span>Hubungi via WhatsApp</span>
                                            </a>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="flex flex-col justify-between border-primary/25 bg-primary/5 lg:col-span-7">
                                <CardHeader>
                                    <Badge variant="default" className="mb-2 w-fit">
                                        Mulai Digitalisasi Maintenance
                                    </Badge>
                                    <CardTitle className="text-2xl sm:text-3xl">
                                        Siap Menjaga Kualitas Air Bersih di Seluruh Cabang Bisnis Anda?
                                    </CardTitle>
                                    <CardDescription className="pt-1 text-base">
                                        Buat akun client sekarang untuk menghubungkan cabang toko, menjadwalkan perawatan berkala, dan memantau laporan
                                        teknisi secara langsung.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-wrap items-center gap-3">
                                    {auth?.user ? (
                                        <Button size="lg" asChild>
                                            <Link href={route('dashboard')}>
                                                <span>Buka Dashboard IMMS</span>
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                    ) : (
                                        <>
                                            <Button size="lg" asChild>
                                                <Link href={route('register')}>
                                                    <span>Daftar Akun Gratis</span>
                                                    <ArrowRight className="size-4" />
                                                </Link>
                                            </Button>
                                            <Button size="lg" variant="outline" asChild>
                                                <Link href={route('login')}>Masuk ke Akun</Link>
                                            </Button>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-border bg-card py-12 text-card-foreground">
                    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col gap-3 sm:col-span-2">
                                <div className="flex items-center gap-3">
                                    <img src={logo} alt="Logo Toya Bumi Bersih" className="h-10 w-auto object-contain" />
                                    <span className="text-base font-bold tracking-tight">Toya Bumi Bersih</span>
                                </div>
                                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                                    Layanan instalasi pengolahan air bersih dan sistem manajemen perawatan filter air berbasis QR Code untuk perusahaan
                                    komersial maupun industri.
                                </p>
                            </div>

                            <div className="flex flex-col gap-2.5 text-sm">
                                <h3 className="font-semibold text-foreground">Navigasi</h3>
                                <a href="#sistem" className="text-muted-foreground transition-colors hover:text-foreground">
                                    Sistem Filtrasi Air
                                </a>
                                <a href="#layanan" className="text-muted-foreground transition-colors hover:text-foreground">
                                    Keunggulan Platform IMMS
                                </a>
                                <a href="#alur-kerja" className="text-muted-foreground transition-colors hover:text-foreground">
                                    Alur Kerja Servis
                                </a>
                            </div>

                            <div className="flex flex-col gap-2.5 text-sm">
                                <h3 className="font-semibold text-foreground">Akses Sistem</h3>
                                {auth?.user ? (
                                    <Link href={route('dashboard')} className="text-muted-foreground transition-colors hover:text-foreground">
                                        Dashboard Utama
                                    </Link>
                                ) : (
                                    <>
                                        <Link href={route('login')} className="text-muted-foreground transition-colors hover:text-foreground">
                                            Masuk Akun
                                        </Link>
                                        <Link href={route('register')} className="text-muted-foreground transition-colors hover:text-foreground">
                                            Registrasi Client
                                        </Link>
                                    </>
                                )}
                                <a
                                    href="https://wa.me/6289524874998"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    Kontak WhatsApp Teknis
                                </a>
                            </div>
                        </div>

                        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
                            <p>© {new Date().getFullYear()} PT Toya Bumi Bersih. Seluruh hak cipta dilindungi.</p>
                            <p>Kemayoran, Jakarta Pusat</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
