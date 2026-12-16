import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type FeedbackData, type PageProps, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { MessageSquareReply, Pencil, Store, User } from 'lucide-react';

interface ShowProps extends PageProps {
    feedback: Pick<FeedbackData, 'id' | 'title' | 'comment' | 'type' | 'status' | 'user' | 'store' | 'admin_response'> & {
        created_at?: string;
    };
}

const TYPE_LABELS: Record<string, string> = {
    suggestion: 'Saran',
    complaint: 'Keluhan',
    praise: 'Apresiasi',
};

const STATUS_LABELS: Record<string, string> = {
    pending: 'Menunggu',
    in_progress: 'Diproses',
    resolved: 'Selesai',
    closed: 'Ditutup',
};

export default function FeedbackShow({ auth, feedback }: ShowProps) {
    const { props } = usePage<SharedData>();
    const roleName = props.auth?.role_name;
    const canModerate = !roleName || roleName === 'super-admin' || roleName === 'admin';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Feedback & Tiket', href: '/feedback' },
        { title: `Tiket #${feedback.id}`, href: `/feedback/${feedback.id}` },
    ];

    const statusVariant =
        feedback.status === 'resolved'
            ? 'success'
            : feedback.status === 'in_progress'
              ? 'info'
              : feedback.status === 'closed'
                ? 'secondary'
                : 'warning';

    return (
        <AppLayout user={auth?.user} breadcrumbs={breadcrumbs}>
            <Head title={`Detail Feedback #${feedback.id}`} />

            <PageHeader
                title={feedback.title || `Detail Feedback #${feedback.id}`}
                description={
                    feedback.created_at
                        ? `Dikirim pada ${new Date(feedback.created_at).toLocaleString('id-ID')}`
                        : 'Rincian pesan masukan dan balasan tim operasional.'
                }
                backHref={route('feedback.index')}
                backLabel="Kembali ke Daftar Feedback"
                badge={<Badge variant={statusVariant}>{STATUS_LABELS[feedback.status] ?? feedback.status}</Badge>}
                actions={
                    canModerate ? (
                        <Button asChild>
                            <Link href={route('feedback.edit', feedback.id)}>
                                <Pencil className="size-4" />
                                <span>Tanggapi / Ubah Status</span>
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            <div className="flex max-w-3xl flex-col gap-5">
                <Card>
                    <CardHeader className="border-b border-border/60 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1.5 font-medium text-foreground">
                                    <User className="size-3.5 text-primary" />
                                    {feedback.user?.name || 'Anonim'}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Store className="size-3.5 text-primary" />
                                    {feedback.store?.name || 'Cabang Umum'}
                                </span>
                            </div>
                            <Badge variant={feedback.type === 'complaint' ? 'destructive' : feedback.type === 'praise' ? 'success' : 'info'}>
                                {TYPE_LABELS[feedback.type] ?? feedback.type}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-1">
                        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{feedback.comment}</p>
                    </CardContent>
                </Card>

                <Card className={feedback.admin_response ? 'border-primary/30 bg-primary/5' : 'border-dashed bg-muted/20'}>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <MessageSquareReply className="size-4 text-primary" />
                            <CardTitle className="text-sm">Tanggapan Tim Operasional</CardTitle>
                        </div>
                        {!feedback.admin_response && <CardDescription>Belum ada tanggapan untuk tiket ini.</CardDescription>}
                    </CardHeader>
                    {feedback.admin_response && (
                        <CardContent>
                            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{feedback.admin_response}</p>
                        </CardContent>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
