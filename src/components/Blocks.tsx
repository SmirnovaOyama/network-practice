import React from 'react';
import type { Block } from '../data/types';
import { Bits, ChainFig, ChartFig, FieldsFig, RangesFig, SeqFig, StackFig, WaveFig } from './diagrams';
import { Figure } from './figures';

/** 一段字：==…== 之间的是重点，和课件里标红一样用陶土色加粗 */
export const Inline: React.FC<{ text: string }> = ({ text }) => {
    if (!text.includes('==')) return <>{text}</>;
    return (
        <>
            {text.split('==').map((part, i) =>
                i % 2 ? (
                    <mark key={i} className="key">
                        {part}
                    </mark>
                ) : (
                    part
                ),
            )}
        </>
    );
};

/** 一块里除段落和条目以外的部分：表、等宽块、二进制和图 */
export const BlockView: React.FC<{ block: Exclude<Block, string | { items: string[] } | { h: string }> }> = ({ block: b }) => {
    if ('mono' in b)
        return (
            <pre className="mono-block">
                {b.mono.map((line, i) => (
                    <React.Fragment key={i}>
                        {i > 0 && '\n'}
                        <Inline text={line} />
                    </React.Fragment>
                ))}
            </pre>
        );
    if ('bits' in b) return <Bits rows={b.bits} />;
    if ('table' in b)
        return (
            <div className="overflow-x-auto -mx-1 px-1">
                <table className="data-table">
                    <thead>
                        <tr>
                            {b.table.head.map((h, n) => (
                                <th key={n}>
                                    <Inline text={h} />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {b.table.rows.map((r, k) => (
                            <tr key={k}>
                                {r.map((c, n) => (
                                    <td key={n}>
                                        <Inline text={c} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    return (
        <div className="py-2">
            {'fig' in b ? (
                <Figure id={b.fig} />
            ) : 'seq' in b ? (
                <SeqFig seq={b.seq} />
            ) : 'fields' in b ? (
                <FieldsFig fields={b.fields} />
            ) : 'chart' in b ? (
                <ChartFig chart={b.chart} />
            ) : 'stack' in b ? (
                <StackFig columns={b.stack} />
            ) : 'ranges' in b ? (
                <RangesFig ranges={b.ranges} />
            ) : 'wave' in b ? (
                <WaveFig wave={b.wave} />
            ) : (
                <ChainFig chain={b.chain} />
            )}
        </div>
    );
};

/** 题干或答案的正文：段落、小问、表格和图依次排下去 */
export const Blocks: React.FC<{ blocks: Block[] }> = ({ blocks }) => (
    <div className="flex flex-col gap-3 text-sm leading-[1.625rem]">
        {blocks.map((b, i) => {
            if (typeof b === 'string')
                return (
                    <p key={i}>
                        <Inline text={b} />
                    </p>
                );
            if ('h' in b)
                return (
                    <h4 key={i} className="note-heading">
                        {b.h}
                    </h4>
                );
            if ('items' in b)
                return (
                    <ul key={i} className="flex flex-col gap-1.5">
                        {b.items.map((t, k) => (
                            <li key={k}>
                                <Inline text={t} />
                            </li>
                        ))}
                    </ul>
                );
            return <BlockView key={i} block={b} />;
        })}
    </div>
);
