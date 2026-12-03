import { useState } from 'react';
import { formatCompact, formatNumber } from '@/lib/cms';
import { cn } from '@/lib/utils';

type Point = { label: string; mobile: number; desktop: number };

const SERIES = [
    { key: 'mobile', label: 'Seluler', color: 'bg-chart-1' },
    { key: 'desktop', label: 'Desktop', color: 'bg-chart-2' },
] as const;

/** Batas atas sumbu yang bulat dan habis dibagi empat. */
function axisMax(value: number): number {
    const step = Math.max(1, value / 4);
    const power = 10 ** Math.floor(Math.log10(step));
    const nice = [1, 2, 2.5, 3, 4, 5, 10].find((n) => n * power >= step) ?? 10;

    return Math.max(4, nice * power * 4);
}

/** Grafik batang bertumpuk: pembaca per hari menurut perangkat. */
export default function ReadersChart({
    points,
    table,
}: {
    points: Point[];
    table: boolean;
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const totals = points.map((point) => point.mobile + point.desktop);
    const max = axisMax(Math.max(...totals, 0));
    const labelEvery = Math.ceil(points.length / 12);
    const sum = (key: 'mobile' | 'desktop') =>
        points.reduce((total, point) => total + point[key], 0);

    return (
        <div>
            <ul className="flex flex-wrap gap-6 text-[13px]">
                {SERIES.map((series) => (
                    <li key={series.key} className="flex items-center gap-2">
                        <span
                            className={cn('size-2.5 rounded-sm', series.color)}
                        />
                        {series.label}
                        <span className="font-medium">
                            {formatNumber(sum(series.key))}
                        </span>
                    </li>
                ))}
            </ul>

            {table ? (
                <div className="mt-4 max-h-72 overflow-auto rounded-md border">
                    <table className="w-full text-[13px]">
                        <thead className="sticky top-0 bg-muted text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    Tanggal
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Seluler
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Desktop
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody className="tabular-nums">
                            {points.map((point, index) => (
                                <tr key={point.label} className="border-t">
                                    <td className="px-3 py-1.5">
                                        {point.label}
                                    </td>
                                    <td className="px-3 py-1.5 text-right">
                                        {formatNumber(point.mobile)}
                                    </td>
                                    <td className="px-3 py-1.5 text-right">
                                        {formatNumber(point.desktop)}
                                    </td>
                                    <td className="px-3 py-1.5 text-right">
                                        {formatNumber(totals[index])}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="mt-5 flex gap-3">
                    <div
                        aria-hidden="true"
                        className="relative h-[190px] w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums"
                    >
                        {[0, 1, 2, 3, 4].map((tick) => (
                            <span
                                key={tick}
                                className="absolute right-0 translate-y-1/2"
                                style={{ bottom: `${tick * 25}%` }}
                            >
                                {formatCompact((max / 4) * tick)}
                            </span>
                        ))}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="relative h-[190px]">
                            {[0, 1, 2, 3, 4].map((tick) => (
                                <span
                                    key={tick}
                                    className={cn(
                                        'absolute inset-x-0 border-t',
                                        tick > 0 && 'border-border/60',
                                    )}
                                    style={{ bottom: `${tick * 25}%` }}
                                />
                            ))}
                            <ol className="absolute inset-0 flex">
                                {points.map((point, index) => {
                                    const total = totals[index];
                                    const last = index === points.length - 1;

                                    return (
                                        <li
                                            key={point.label}
                                            tabIndex={0}
                                            aria-label={`${point.label}: ${formatNumber(total)} pembaca, seluler ${formatNumber(point.mobile)}, desktop ${formatNumber(point.desktop)}`}
                                            className="relative flex h-full flex-1 items-end justify-center rounded outline-none hover:bg-accent/50 focus-visible:bg-accent/50"
                                            onMouseEnter={() =>
                                                setHovered(index)
                                            }
                                            onMouseLeave={() =>
                                                setHovered(null)
                                            }
                                            onFocus={() => setHovered(index)}
                                            onBlur={() => setHovered(null)}
                                        >
                                            <span
                                                className="flex w-3/5 max-w-5 flex-col justify-end gap-0.5"
                                                style={{
                                                    height: `${(total / max) * 100}%`,
                                                }}
                                            >
                                                {point.desktop > 0 && (
                                                    <span
                                                        className="min-h-0 rounded-t bg-chart-2"
                                                        style={{
                                                            flexGrow:
                                                                point.desktop,
                                                        }}
                                                    />
                                                )}
                                                {point.mobile > 0 && (
                                                    <span
                                                        className={cn(
                                                            'min-h-0 bg-chart-1',
                                                            point.desktop ===
                                                                0 &&
                                                                'rounded-t',
                                                        )}
                                                        style={{
                                                            flexGrow:
                                                                point.mobile,
                                                        }}
                                                    />
                                                )}
                                            </span>
                                            {last &&
                                                total > 0 &&
                                                hovered === null && (
                                                    <span
                                                        className="absolute text-xs whitespace-nowrap"
                                                        style={{
                                                            bottom: `calc(${(total / max) * 100}% + 4px)`,
                                                        }}
                                                    >
                                                        {formatCompact(total)}
                                                    </span>
                                                )}
                                            {hovered === index && (
                                                <span
                                                    role="tooltip"
                                                    className={cn(
                                                        'pointer-events-none absolute top-0 z-10 rounded-md border bg-popover px-3 py-2 text-left text-xs whitespace-nowrap shadow-md',
                                                        index >
                                                            points.length / 2
                                                            ? 'right-1/2'
                                                            : 'left-1/2',
                                                    )}
                                                >
                                                    <span className="block font-medium">
                                                        {point.label} ·{' '}
                                                        {formatNumber(total)}
                                                    </span>
                                                    <span className="block text-muted-foreground">
                                                        Seluler{' '}
                                                        {formatNumber(
                                                            point.mobile,
                                                        )}
                                                    </span>
                                                    <span className="block text-muted-foreground">
                                                        Desktop{' '}
                                                        {formatNumber(
                                                            point.desktop,
                                                        )}
                                                    </span>
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                        <ol
                            aria-hidden="true"
                            className="mt-2 flex text-xs text-muted-foreground"
                        >
                            {points.map((point, index) => (
                                <li
                                    key={point.label}
                                    className="flex flex-1 justify-center whitespace-nowrap"
                                >
                                    {(points.length - 1 - index) %
                                        labelEvery ===
                                    0
                                        ? point.label
                                        : ''}
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            )}
        </div>
    );
}
