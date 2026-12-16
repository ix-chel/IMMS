import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Power, QrCode } from 'lucide-react';
import { useState } from 'react';

export interface QRCodeData {
    id: number;
    status: 'active' | 'inactive';
    created_at: string;
    scan_count: number;
    qr_path: string;
}

interface QRCodeCardProps {
    qr: QRCodeData;
    onToggleStatus: (qr: QRCodeData) => void;
    onDownload: (qr: QRCodeData) => void;
}

export function QRCodeCard({ qr, onToggleStatus, onDownload }: QRCodeCardProps) {
    const [imageError, setImageError] = useState(false);
    const isActive = qr.status === 'active';

    return (
        <Card className="hover-lift flex flex-col justify-between">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="font-mono text-sm">QR #{qr.id}</CardTitle>
                <Badge variant={isActive ? 'success' : 'secondary'}>{isActive ? 'Aktif' : 'Nonaktif'}</Badge>
            </CardHeader>

            <CardContent className="flex flex-col items-center gap-4">
                <div className="flex size-40 items-center justify-center rounded-xl border border-border bg-white p-3 shadow-2xs">
                    {!imageError ? (
                        <img
                            src={qr.qr_path.startsWith('http') || qr.qr_path.startsWith('/') ? qr.qr_path : `/storage/${qr.qr_path}`}
                            alt={`QR Code #${qr.id}`}
                            className="h-full w-full object-contain"
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <QrCode className="size-14 text-slate-400" />
                    )}
                </div>

                <div className="w-full rounded-lg bg-muted/35 px-3 py-2 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                        <span>Dibuat:</span>
                        <span className="font-medium text-foreground">{new Date(qr.created_at).toLocaleDateString('id-ID')}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                        <span>Total Scan:</span>
                        <span className="font-medium text-foreground">{qr.scan_count}x</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => onToggleStatus(qr)}>
                    <Power className="size-3.5" />
                    <span>{isActive ? 'Nonaktifkan' : 'Aktifkan'}</span>
                </Button>
                <Button variant="default" size="sm" className="flex-1" onClick={() => onDownload(qr)}>
                    <Download className="size-3.5" />
                    <span>Unduh</span>
                </Button>
            </CardFooter>
        </Card>
    );
}
