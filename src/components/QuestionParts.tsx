import React from 'react';
import type { Question, Tag } from '../data/types';

export const LETTERS = 'ABCD';

/** 题号旁的出处：「来源于原题 40，课件的第 57 页」。出处栏只写了题型的（选择题、简答题），只说课件页码 */
export function sourceLine(q: Question): string {
    const slides = `课件的第 ${q.slides} 页`;
    if (/^[^\d]*题$/.test(q.source) && !q.source.startsWith('课')) return `来源于${slides}`;
    return `来源于${/^[\dA-Za-z]/.test(q.source) ? ' ' : ''}${q.source}，${slides}`;
}

export const TAG_NOTE: Record<Tag, string> = {
    校注: '校注：原课件此处有误，已按题干更正。',
    补充: '补充：课件没有给出答案，以下为另行推算。',
};

/** 选项的字：顿号隔开的几项各自不拆行，要换行就在顿号后面换 */
export const OptionText: React.FC<{ text: string }> = ({ text }) => (
    <span className="min-w-0 flex-1 text-sm leading-[1.5rem] break-words">
        {text.split(/(?<=、)/).map((part, n) => (
            <span key={n} className="inline-block max-w-full">
                {part}
            </span>
        ))}
    </span>
);
