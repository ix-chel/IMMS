import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type PaginationLink } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
    links?: PaginationLink[];
    from?: number | null;
    to?: number | null;
    total?: number;
    prevUrl?: string | null;
    nextUrl?: string | null;
    className?: string;
}

function cleanLabel(raw: string): { text: string; isPrev: boolean; isNext: boolean } {
    const normalized = raw
        .replace(/&laquo;/gi, '')
        .replace(/&raquo;/gi, '')
        .replace(/«/g, '')
        .replace(/»/g, '')
        .trim();
    const lower = normalized.toLowerCase();
    const isPrev = lower.includes('previous') || lower.includes('sebelumnya') || lower === 'prev';
    const isNext = lower.includes('next') || lower.includes('berikutnya') || lower.includes('selanjutnya');

    if (isPrev) return { text: 'Sebelumnya', isPrev: true, isNext: false };
    if (isNext) return { text: 'Berikutnya', isPrev: false, isNext: true };
    return { text: normalized, isPrev: false, isNext: false };
}

export function PaginationBar({ links, from, to, total, prevUrl, nextUrl, className }: PaginationBarProps) {
    const hasNumberedLinks = Array.isArray(links) && links.length > 3;
    const hasPrevNextOnly = !hasNumberedLinks && (Boolean(prevUrl) || Boolean(nextUrl));

    if (!hasNumberedLinks && !hasPrevNextOnly && (!total || total <= (to ?? 0))) {
        return null;
    }

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-4 sm:flex-row',
                className,
            )}
        >
            {typeof total === 'number' && total > 0 ? (
                <p className="text-xs text-muted-foreground sm:text-sm">
                    Menampilkan <span className="font-medium text-foreground">{from ?? 1}</span>–
                    <span className="font-medium text-foreground">{to ?? total}</span> dari{' '}
                    <span className="font-medium text-foreground">{total}</span> data
                </p>
            ) : (
                <div />
            )}

            {Array.isArray(links) && links.length > 0 ? (
                <nav aria-label="Navigasi halaman" className="flex flex-wrap items-center gap-1.5">
                    {links.map((link, idx) => {
                        const { text, isPrev, isNext } = cleanLabel(link.label);

                        if (!link.url) {
                            return (
                                <Button
                                    key={`${idx}-${text}`}
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled
                                    className={cn('h-8 min-w-8 px-2.5', !isPrev && !isNext && 'hidden sm:inline-flex')}
                                >
                                    {isPrev && <ChevronLeft className="size-4" />}
                                    <span>{text}</span>
                                    {isNext && <ChevronRight className="size-4" />}
                                </Button>
                            );
                        }

                        return (
                            <Button
                                key={`${idx}-${text}`}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                asChild
                                className={cn(
                                    'h-8 min-w-8 px-2.5',
                                    !isPrev && !isNext && !link.active && 'hidden sm:inline-flex',
                                )}
                            >
                                <Link href={link.url} preserveScroll preserveState>
                                    {isPrev && <ChevronLeft className="size-4" />}
                                    <span>{text}</span>
                                    {isNext && <ChevronRight className="size-4" />}
                                </Link>
                            </Button>
                        );
                    })}
                </nav>
            ) : (
                <nav aria-label="Navigasi halaman" className="flex items-center gap-2">
                    {prevUrl ? (
                        <Button variant="outline" size="sm" asChild className="h-8">
                            <Link href={prevUrl} preserveScroll>
                                <ChevronLeft className="size-4" />
                                <span>Sebelumnya</span>
                            </Link>
                        </Button>
                    ) : (
                        <Button variant="outline" size="sm" disabled className="h-8">
                            <ChevronLeft className="size-4" />
                            <span>Sebelumnya</span>
                        </Button>
                    )}
                    {nextUrl ? (
                        <Button variant="outline" size="sm" asChild className="h-8">
                            <Link href={nextUrl} preserveScroll>
                                <span>Berikutnya</span>
                                <ChevronRight className="size-4" />
                            </Link>
                        </Button>
                    ) : (
                        <Button variant="outline" size="sm" disabled className="h-8">
                            <span>Berikutnya</span>
                            <ChevronRight className="size-4" />
                        </Button>
                    )}
                </nav>
            )}
        </div>
    );
}
