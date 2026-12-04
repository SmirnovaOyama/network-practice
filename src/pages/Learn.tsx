import React from 'react';
import { chapters, inChapter, isChoice } from '../data/questions';
import type { Question } from '../data/types';
import { go } from '../lib/router';
import { Blocks } from '../components/Blocks';
import { LETTERS, OptionText, TAG_NOTE, sourceLine } from '../components/QuestionParts';
import { Icon, Row, TabBar, TopBar } from '../components/ui';

/** 学习：按章把题和答案摊开来读，不计入做题记录 */
export const Learn: React.FC = () => (
    <>
        <main className="page-column fade-in pt-[calc(env(safe-area-inset-top,0px)+2.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)]">
            <h1 className="sr-only">学习</h1>
            <h2 className="group-heading mb-1">章节</h2>
            <div className="rows flex flex-col">
                {chapters.map((c) => (
                    <Row
                        key={c.no}
                        onClick={() => go(`learn/${c.no}`)}
                        title={`第 ${c.no} 章 ${c.title}`}
                        detail={c.topics}
                        trail={`${inChapter(c.no).length} 题`}
                    />
                ))}
            </div>
        </main>
        <TabBar current="learn" />
    </>
);

/** 一道题连同答案：选择题的正确选项描成浅蓝，其余选项照常看得清 */
const Solved: React.FC<{ q: Question }> = ({ q }) => (
    <article className="py-8">
        <p className="flex flex-wrap items-baseline gap-x-3 text-xs">
            <span className="font-semibold tabular tone-accent">{q.id}</span>
            <span className="text-muted">{sourceLine(q)}</span>
        </p>
        <h2 className="text-xl leading-7 font-semibold tracking-[-0.015em] mt-1.5 mb-4">{q.title}</h2>
        <Blocks blocks={q.stem} />
        {q.note && <p className="text-xs text-muted mt-3">{q.note}</p>}
        {q.options && (
            <ul className="flex flex-col gap-2.5 mt-6">
                {q.options.map((text, i) => (
                    <li key={i} className="option-card" data-state={i === q.correct ? 'right' : undefined}>
                        <span className="option-key">{LETTERS[i]}</span>
                        <OptionText text={text} />
                        {i === q.correct && (
                            <span className="option-mark">
                                <Icon.check />
                                <span className="sr-only">正确答案</span>
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        )}
        {(q.answer.length > 0 || q.tag) && (
            <section className="mt-6">
                <h3 className="group-heading">{isChoice(q) ? '答案' : '参考答案'}</h3>
                {q.tag && <p className="text-xs tone-accent mt-2">{TAG_NOTE[q.tag]}</p>}
                {q.answer.length > 0 && (
                    <div className="mt-2">
                        <Blocks blocks={q.answer} />
                    </div>
                )}
            </section>
        )}
        {q.explain.length > 0 && (
            <section className="mt-6">
                <h3 className="group-heading">详解</h3>
                <div className="mt-2">
                    <Blocks blocks={q.explain} />
                </div>
            </section>
        )}
    </article>
);

export const LearnChapter: React.FC<{ no: number }> = ({ no }) => {
    const qs = inChapter(no);
    return (
        <>
            <TopBar title={`第 ${no} 章 ${chapters[no - 1].title}`} onBack={() => go('learn')} trail={`${qs.length} 题`} />
            <main className="page-column fade-in pb-[calc(env(safe-area-inset-bottom,0px)+4rem)]">
                <div className="rows flex flex-col">
                    {qs.map((q) => (
                        <Solved key={q.id} q={q} />
                    ))}
                </div>
            </main>
        </>
    );
};
