import React from 'react';
import type { BitRow, Chain, Chart, Fields, NodeKind, Ranges, Seq, StackColumn, Wave } from '../data/types';
import { Arrow, Cloud, Fig, Host, Hub, INK, Router, Server, Switch, WASH, Wire } from './figures';

/* 详解里按数据画的图：和题图同一套线和色，画布同样宽 360。
   字放不下一格时缩小字号，不折行。 */

const SHADE = 'var(--illustration-shade)';

/* 这里的字号要按格子的宽窄来定，写在 style 里才压得过 .figure text 的默认字号 */
const T: React.FC<{ x: number; y: number; a?: 'start' | 'middle' | 'end'; muted?: boolean; size?: number; halo?: boolean; children: React.ReactNode }> = ({
    x,
    y,
    a = 'middle',
    muted,
    size = 11,
    halo,
    children,
}) => (
    <text x={x} y={y} textAnchor={a} style={{ fontSize: size }} className={`${muted ? 'fig-muted' : ''} ${halo ? 'fig-halo' : ''}`}>
        {children}
    </text>
);
const box = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' } as const;

/** 一行字大约多宽，以字号为单位：汉字算 1，其余算 0.56 */
const units = (s: string) => [...s].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e7f ? 1 : 0.56), 0);
const fit = (s: string, room: number, size = 10.5) => Math.max(6.5, Math.min(size, room / Math.max(units(s), 1)));

/* 时序图：两条时间线，一来一回的报文斜着往下走 */
export const SeqFig: React.FC<{ seq: Seq }> = ({ seq }) => {
    const L = 92;
    const R = 268;
    let y = 30;
    const rows = seq.steps.map((s) => {
        const top = y;
        y += 'note' in s ? 24 : 38;
        return { s, top };
    });
    const said = seq.steps.map((s) => ('note' in s ? s.note : `${s.from === 'left' ? seq.left : seq.right}发出 ${s.text}${s.lost ? '，丢失' : ''}`));
    return (
        <Fig h={y + 14} label={`时序图：${said.join('；')}`}>
            <T x={L} y={15}>
                {seq.left}
            </T>
            <T x={R} y={15}>
                {seq.right}
            </T>
            <Arrow x1={L} y1={24} x2={L} y2={y + 6} color="var(--text-muted)" />
            <Arrow x1={R} y1={24} x2={R} y2={y + 6} color="var(--text-muted)" />
            {rows.map(({ s, top }, i) => {
                if ('note' in s) {
                    const x = s.on === 'left' ? L : R;
                    const dir = s.on === 'left' ? 1 : -1;
                    return (
                        <g key={i}>
                            <path d={`M${x - 4} ${top + 10}h8`} stroke="var(--text-muted)" strokeWidth={1.4} strokeLinecap="round" />
                            <T x={x + dir * 12} y={top + 14} a={s.on === 'left' ? 'start' : 'end'} size={fit(s.note, 160)} muted>
                                {s.note}
                            </T>
                        </g>
                    );
                }
                const [x1, x2] = s.from === 'left' ? [L, R] : [R, L];
                const k = s.lost ? 0.62 : 1;
                const ex = x1 + (x2 - x1) * k;
                const ey = top + 6 + 22 * k;
                const side = (x: number) => ({ x: x === L ? L - 9 : R + 9, a: x === L ? ('end' as const) : ('start' as const) });
                return (
                    <g key={i}>
                        <Arrow x1={x1} y1={top + 6} x2={ex} y2={ey} color={INK} />
                        {s.lost && (
                            <path
                                d={`M${ex - 5} ${ey + 4}l10 10M${ex + 5} ${ey + 4}l-10 10`}
                                stroke="var(--wrong)"
                                strokeWidth={1.6}
                                strokeLinecap="round"
                                transform={`translate(${x2 > x1 ? 8 : -8} -9)`}
                            />
                        )}
                        <T x={(x1 + ex) / 2} y={(top + 6 + ey) / 2 + 4} size={fit(s.text, s.lost ? 96 : 160)} halo>
                            {s.text}
                        </T>
                        {s.at && (
                            <T {...side(x1)} y={top + 10} size={fit(s.at, 78, 10)} muted>
                                {s.at}
                            </T>
                        )}
                        {s.to && !s.lost && (
                            <T {...side(x2)} y={top + 32} size={fit(s.to, 78, 10)} muted>
                                {s.to}
                            </T>
                        )}
                    </g>
                );
            })}
        </Fig>
    );
};

/* 首部或帧：一行行圆角的格子，宽度按所占的份数 */
export const FieldsFig: React.FC<{ fields: Fields }> = ({ fields }) => {
    const W = 352;
    let y = 2;
    const rows = fields.rows.map((cells) => {
        const h = cells.some((c) => c.value) ? 38 : 26;
        const top = y;
        y += h + 2;
        return { cells, h, top };
    });
    return (
        <Fig h={y + 2} label={`各字段：${fields.rows.flat().map((c) => (c.value ? `${c.name} ${c.value}` : c.name)).join('，')}`}>
            {rows.map(({ cells, h, top }, r) => {
                let at = 0;
                return cells.map((c, i) => {
                    const x = 4 + (at / fields.total) * W;
                    const w = (c.span / fields.total) * W - 2;
                    at += c.span;
                    return (
                        <g key={`${r}-${i}`}>
                            <rect x={x} y={top} width={w} height={h} rx={4} fill={c.mark ? SHADE : WASH} {...box} />
                            <T x={x + w / 2} y={top + (c.value ? 15 : h / 2 + 4)} size={fit(c.name, w - 6)}>
                                {c.name}
                            </T>
                            {c.value && (
                                <T x={x + w / 2} y={top + 29} size={fit(c.value, w - 6, 10)} muted>
                                    {c.value}
                                </T>
                            )}
                        </g>
                    );
                });
            })}
        </Fig>
    );
};

/* 一行行二进制，前缀和后面的位分开 */
export const Bits: React.FC<{ rows: BitRow[] }> = ({ rows }) => (
    <div className="overflow-x-auto">
        <table className="bits">
            <tbody>
                {rows.map((r, i) => {
                    const [head, rest] = r.bits.split('|');
                    return (
                        <tr key={i}>
                            <th scope="row">{r.label}</th>
                            <td>
                                {head}
                                {rest !== undefined && <span className="bits-rest">{rest}</span>}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

/* 折线图 */
export const ChartFig: React.FC<{ chart: Chart }> = ({ chart }) => {
    const { points, first = 1, lines = [] } = chart;
    const x0 = 30;
    const x1 = 344;
    const y0 = 150;
    const y1 = 26;
    const top = Math.max(...points, ...lines.map((l) => l.y)) * 1.08;
    const px = (i: number) => x0 + 12 + ((x1 - x0 - 24) * i) / Math.max(points.length - 1, 1);
    const py = (v: number) => y0 - ((y0 - y1) * v) / top;
    const every = points.length > 16 ? 2 : 1;
    return (
        <Fig h={182} label={`${chart.y}随${chart.x}的变化：${points.join('、')}`}>
            <T x={x0 - 4} y={14} a="start" size={10} muted>
                {chart.y}
            </T>
            <T x={x1} y={176} a="end" size={10} muted>
                {chart.x}
            </T>
            <Wire d={`M${x0} ${y1 - 6}V${y0}H${x1}`} />
            {lines.map((l) => (
                <g key={l.text}>
                    <path d={`M${x0} ${py(l.y)}H${x1}`} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="3 4" />
                    <T x={l.at === undefined ? x0 + 8 : px(l.at)} y={py(l.y) - 5} a={l.at === undefined ? 'start' : 'middle'} size={10} muted halo>
                        {l.text}
                    </T>
                </g>
            ))}
            <path d={`M${points.map((v, i) => `${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join('L')}`} fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((v, i) => (
                <g key={i}>
                    <circle cx={px(i)} cy={py(v)} r={2.6} fill={INK} />
                    {(i % every === 0 || i === points.length - 1) && (
                        <T x={px(i)} y={py(v) - 7} size={9.5} halo>
                            {v}
                        </T>
                    )}
                    {i % every === 0 && (
                        <T x={px(i)} y={y0 + 13} size={9.5} muted>
                            {chart.labels?.[i] ?? first + i}
                        </T>
                    )}
                </g>
            ))}
        </Fig>
    );
};

/* 几摞层并排，底部对齐 */
export const StackFig: React.FC<{ columns: StackColumn[] }> = ({ columns }) => {
    const n = columns.length;
    const gap = 10;
    const w = Math.min(120, (352 - gap * (n - 1)) / n);
    const left = (360 - (w * n + gap * (n - 1))) / 2;
    const most = Math.max(...columns.map((c) => c.layers.length));
    return (
        <Fig h={most * 27 + 24} label={columns.map((c) => `${c.name}：${c.layers.join('、')}`).join('；')}>
            {columns.map((c, i) => {
                const x = left + i * (w + gap);
                return (
                    <g key={i}>
                        {c.layers.map((name, j) => {
                            const y = 2 + (most - c.layers.length + j) * 27;
                            return (
                                <g key={j}>
                                    <rect x={x} y={y} width={w} height={24} rx={5} fill={c.mark?.includes(name) ? SHADE : WASH} {...box} />
                                    <T x={x + w / 2} y={y + 16} size={fit(name, w - 8)}>
                                        {name}
                                    </T>
                                </g>
                            );
                        })}
                        <T x={x + w / 2} y={most * 27 + 16} size={fit(c.name, w, 10.5)} muted>
                            {c.name}
                        </T>
                    </g>
                );
            })}
        </Fig>
    );
};

/* 一条轴上的几段，每段占一行 */
export const RangesFig: React.FC<{ ranges: Ranges }> = ({ ranges }) => {
    const { total, ticks = [], rows } = ranges;
    const x0 = 88;
    const W = 180;
    const top = ticks.length ? 22 : 4;
    const px = (v: number) => x0 + (v / total) * W;
    const h = top + rows.length * 22 + 4;
    return (
        <Fig h={h} label={rows.map((r) => `${r.name}${r.note ? ` ${r.note}` : ''}`).join('；')}>
            {ticks.map((t) => (
                <g key={t.text}>
                    <path d={`M${px(t.at)} ${top - 4}V${h - 4}`} stroke="var(--border)" strokeWidth={1} />
                    <T x={px(t.at)} y={11} size={9.5} muted>
                        {t.text}
                    </T>
                </g>
            ))}
            {rows.map((r, i) => {
                const y = top + i * 22;
                return (
                    <g key={i}>
                        <T x={4} y={y + 15} a="start" size={fit(r.name, 80)}>
                            {r.name}
                        </T>
                        <path d={`M${x0} ${y + 11}H${x0 + W}`} stroke="var(--border)" strokeWidth={1} />
                        <rect x={px(r.start)} y={y + 5} width={Math.max(3, px(r.start + r.size) - px(r.start))} height={12} rx={3} fill={r.mark ? 'var(--illustration-deep)' : WASH} {...box} />
                        {r.note && (
                            <T x={x0 + W + 8} y={y + 15} a="start" size={fit(r.note, 80, 10)} muted>
                                {r.note}
                            </T>
                        )}
                    </g>
                );
            })}
        </Fig>
    );
};

/* 波形：一个码元一级台阶 */
export const WaveFig: React.FC<{ wave: Wave }> = ({ wave }) => {
    const { values, levels, group = 1, labels = [] } = wave;
    const x0 = 34;
    const x1 = 352;
    const yTop = 12;
    const H = levels > 2 ? 84 : 36;
    const step = (x1 - x0) / values.length;
    const py = (v: number) => yTop + H - (v / (levels - 1)) * H;
    const d = values.map((v, i) => `${i ? 'L' : 'M'}${(x0 + i * step).toFixed(1)} ${py(v).toFixed(1)}H${(x0 + (i + 1) * step).toFixed(1)}`).join('');
    const groups = Math.ceil(values.length / group);
    const shown = levels <= 4 ? Array.from({ length: levels }, (_, i) => i) : [0, levels - 1];
    return (
        <Fig h={yTop + H + (labels.length ? 26 : 10)} label={`波形，${levels} 种电平，各码元依次为 ${values.join('、')}`}>
            {shown.map((v) => (
                <g key={v}>
                    <path d={`M${x0} ${py(v)}H${x1}`} stroke="var(--border)" strokeWidth={1} />
                    <T x={x0 - 6} y={py(v) + 4} a="end" size={9.5} muted>
                        {v}
                    </T>
                </g>
            ))}
            {Array.from({ length: groups + 1 }, (_, g) => (
                <path key={g} d={`M${x0 + g * group * step} ${yTop - 6}V${yTop + H + 6}`} stroke="var(--border-strong)" strokeWidth={1} strokeDasharray="2 4" />
            ))}
            <path d={d} fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
            {labels.map((t, g) => (
                <T key={g} x={x0 + (g + 0.5) * group * step} y={yTop + H + 20} size={fit(t, group * step - 4)}>
                    {t}
                </T>
            ))}
        </Fig>
    );
};

const NODES: Record<NodeKind, React.FC<{ x: number; y: number }>> = { host: Host, switch: Switch, hub: Hub, router: Router, server: Server, cloud: Cloud };

/* 一串设备连成一行 */
export const ChainFig: React.FC<{ chain: Chain }> = ({ chain }) => {
    const { nodes, links = [] } = chain;
    const slot = 360 / nodes.length;
    const cx = (i: number) => slot * (i + 0.5);
    const y = links.length ? 34 : 22;
    const noted = nodes.some((n) => n.note);
    return (
        <Fig h={y + (noted ? 50 : 36)} label={`连成一行的设备：${nodes.map((n) => n.name ?? n.kind).join('、')}`}>
            {nodes.slice(1).map((_, i) => (
                <g key={i}>
                    <Wire d={`M${cx(i)} ${y}H${cx(i + 1)}`} />
                    {links[i] && (
                        <T x={(cx(i) + cx(i + 1)) / 2} y={y - 12} size={fit(links[i], slot - 10, 10)} muted>
                            {links[i]}
                        </T>
                    )}
                </g>
            ))}
            {nodes.map((n, i) => {
                const Node = NODES[n.kind];
                return (
                    <g key={i}>
                        <Node x={cx(i)} y={y} />
                        {n.name && (
                            <T x={cx(i)} y={y + 30} size={fit(n.name, slot - 6)}>
                                {n.name}
                            </T>
                        )}
                        {n.note && (
                            <T x={cx(i)} y={y + 44} size={fit(n.note, slot - 6, 9.5)} muted>
                                {n.note}
                            </T>
                        )}
                    </g>
                );
            })}
        </Fig>
    );
};
