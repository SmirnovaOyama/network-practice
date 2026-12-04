import React from 'react';
import type { Block } from '../data/types';
import { Figure } from './figures';

/** 题干或答案的正文：段落、小问、表格和图依次排下去 */
export const Blocks: React.FC<{ blocks: Block[] }> = ({ blocks }) => (
    <div className="flex flex-col gap-3 text-sm leading-[1.625rem]">
        {blocks.map((b, i) => {
            if (typeof b === 'string') return <p key={i}>{b}</p>;
            if ('items' in b)
                return (
                    <ul key={i} className="flex flex-col gap-1.5">
                        {b.items.map((t) => (
                            <li key={t}>{t}</li>
                        ))}
                    </ul>
                );
            if ('fig' in b)
                return (
                    <div key={i} className="py-2">
                        <Figure id={b.fig} />
                    </div>
                );
            return (
                <div key={i} className="overflow-x-auto -mx-1 px-1">
                    <table className="data-table">
                        <thead>
                            <tr>
                                {b.table.head.map((h) => (
                                    <th key={h}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {b.table.rows.map((r, k) => (
                                <tr key={k}>
                                    {r.map((c, n) => (
                                        <td key={n}>{c}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        })}
    </div>
);
