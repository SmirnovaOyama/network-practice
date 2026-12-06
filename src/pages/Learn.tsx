import React from 'react';
import { inChapter, isChoice } from '../data/questions';
import { noteChapter, notes } from '../data/notes';
import type { Block, NoteSection, Question } from '../data/types';
import { go } from '../lib/router';
import { markKey, toggleMark, useSaved } from '../lib/store';
import { BlockView, Inline } from '../components/Blocks';
import { LETTERS, OptionText, TAG_NOTE, sourceLine } from '../components/QuestionParts';
import { Blocks } from '../components/Blocks';
import { Icon, Row, TabBar, TopBar } from '../components/ui';

/** 学习：按章读课件的要点，每章末尾连着这一章的题和答案 */
export const Learn: React.FC = () => {
    const saved = useSaved();
    return (
        <>
            <main className="page-column fade-in pt-[calc(env(safe-area-inset-top,0px)+2.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)]">
                <h1 className="sr-only">学习</h1>
                <h2 className="group-heading mb-1">章节</h2>
                <div className="rows flex flex-col">
                    {notes.map((c) => {
                        const mine = Object.keys(saved.marks).filter((k) => k.startsWith(`${c.no}:`)).length;
                        return (
                            <Row
                                key={c.no}
                                onClick={() => go(`learn/${c.no}`)}
                                title={`第 ${c.no} 章 ${c.title}`}
                                detail={c.topics}
                                trail={mine > 0 ? `划了 ${mine} 处` : undefined}
                            />
                        );
                    })}
                </div>
            </main>
            <TabBar current="learn" />
        </>
    );
};

/* ---------- 一章的笔记 ---------- */

/** 一段话或一条要点是不是重点：带 ==…== 的，或者自己划过的 */
const isKey = (text: string, marked: boolean) => marked || text.includes('==');

type Shown = { block: Block; items?: string[] };

/** 只看重点时，一节里留下哪些块：段落和条目按上面的规则留，表里有重点就留，图都收起；
    小标题只在它下面还有东西时留 */
function keyBlocks(blocks: Block[], marked: (t: string) => boolean): Shown[] {
    const out: Shown[] = [];
    let heading: Shown | null = null;
    for (const b of blocks) {
        if (typeof b === 'object' && 'h' in b) {
            heading = { block: b };
            continue;
        }
        let kept: Shown | null = null;
        if (typeof b === 'string') {
            if (isKey(b, marked(b))) kept = { block: b };
        } else if ('items' in b) {
            const items = b.items.filter((t) => isKey(t, marked(t)));
            if (items.length) kept = { block: b, items };
        } else if ('table' in b) {
            if ([...b.table.head, ...b.table.rows.flat()].some((c) => c.includes('=='))) kept = { block: b };
        } else if ('mono' in b) {
            if (b.mono.some((l) => l.includes('=='))) kept = { block: b };
        }
        if (kept) {
            if (heading) out.push(heading);
            heading = null;
            out.push(kept);
        }
    }
    return out;
}

/** 可以点一下划上重点的一段话 */
const Point: React.FC<{ as: 'p' | 'li'; text: string; marked: boolean; onToggle: () => void }> = ({ as: Tag, text, marked, onToggle }) => (
    <Tag className="point" data-marked={marked || undefined} onClick={onToggle}>
        <span className="point-text">
            <Inline text={text} />
        </span>
    </Tag>
);

const Section: React.FC<{ ch: number; s: NoteSection; only: boolean; marks: Record<string, number> }> = ({ ch, s, only, marks }) => {
    const marked = (t: string) => Boolean(marks[markKey(ch, t)]);
    const toggle = (t: string) => () => {
        /* 选中文字时不算点一下 */
        if (getSelection()?.toString()) return;
        toggleMark(markKey(ch, t));
    };
    const shown: Shown[] = only ? keyBlocks(s.blocks, marked) : s.blocks.map((block) => ({ block }));
    if (only && shown.length === 0) return null;
    return (
        <section id={`s${s.no}`} className="py-8 scroll-mt-16">
            <p className="ui-text text-xs text-muted tabular">课件第 {s.slides} 页</p>
            <h2 className="text-xl leading-7 font-semibold tracking-[-0.015em] mt-1 mb-4">
                <span className="tone-accent tabular mr-2">{s.no}</span>
                {s.title}
            </h2>
            <div className="notes flex flex-col gap-3 text-sm leading-[1.625rem]">
                {shown.map(({ block: b, items }, i) => {
                    if (typeof b === 'string') return <Point key={i} as="p" text={b} marked={marked(b)} onToggle={toggle(b)} />;
                    if ('h' in b)
                        return (
                            <h3 key={i} className="note-heading">
                                {b.h}
                            </h3>
                        );
                    if ('items' in b)
                        return (
                            <ul key={i} className="note-list">
                                {(items ?? b.items).map((t, k) => (
                                    <Point key={k} as="li" text={t} marked={marked(t)} onToggle={toggle(t)} />
                                ))}
                            </ul>
                        );
                    return <BlockView key={i} block={b} />;
                })}
            </div>
            {s.questions && s.questions.length > 0 && !only && (
                <p className="ui-text text-xs text-muted mt-5">
                    本节的题：
                    {s.questions.map((id, k) => (
                        <React.Fragment key={id}>
                            {k > 0 && '、'}
                            <button className="link-inline tabular" onClick={() => go(`learn/${ch}/q/${id}`)}>
                                {id}
                            </button>
                        </React.Fragment>
                    ))}
                </p>
            )}
        </section>
    );
};

export const LearnChapter: React.FC<{ no: number }> = ({ no }) => {
    const ch = noteChapter(no)!;
    const saved = useSaved();
    const [only, setOnly] = React.useState(false);
    const mine = Object.keys(saved.marks).filter((k) => k.startsWith(`${no}:`)).length;
    const qs = inChapter(no);
    return (
        <>
            <TopBar title={`第 ${no} 章 ${ch.title}`} onBack={() => go('learn')} />
            <main className="page-column fade-in pb-[calc(env(safe-area-inset-bottom,0px)+6rem)]">
                <nav aria-label="本章各节" className="pt-2">
                    <ol className="flex flex-col">
                        {ch.sections.map((s) => (
                            <li key={s.no}>
                                <button
                                    className="row-button row-bleed !py-2"
                                    onClick={() => document.getElementById(`s${s.no}`)?.scrollIntoView({ behavior: 'smooth' })}
                                >
                                    <span className="w-10 shrink-0 text-xs font-semibold tabular tone-accent">{s.no}</span>
                                    <span className="min-w-0 flex-1 text-sm">{s.title}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </nav>
                <div className="rows flex flex-col">
                    {ch.sections.map((s) => (
                        <Section key={s.no} ch={no} s={s} only={only} marks={saved.marks} />
                    ))}
                </div>
                {qs.length > 0 && (
                    <div className="rows flex flex-col mt-2">
                        <Row onClick={() => go(`learn/${no}/q`)} title="本章的题和答案" trail={`${qs.length} 题`} />
                    </div>
                )}
            </main>
            <nav className="bar bar-bottom fixed inset-x-0 bottom-0 z-20">
                <div className="page-column flex items-center gap-3 py-3">
                    <p className="min-w-0 flex-1 text-xs text-muted">{mine > 0 ? `自己划了 ${mine} 处` : '点一段话即可划重点'}</p>
                    <button className={only ? 'btn-primary' : 'btn-secondary'} aria-pressed={only} onClick={() => setOnly(!only)}>
                        只看重点
                    </button>
                </div>
            </nav>
        </>
    );
};

/* ---------- 一章的题和答案 ---------- */

/** 一道题连同答案：选择题的正确选项描成浅蓝，其余选项照常看得清 */
const Solved: React.FC<{ q: Question }> = ({ q }) => (
    <article id={`q${q.id}`} className="py-8 scroll-mt-16">
        <p className="ui-text flex flex-wrap items-baseline gap-x-3 text-xs">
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

export const LearnQuestions: React.FC<{ no: number; id?: string }> = ({ no, id }) => {
    const qs = inChapter(no);
    React.useEffect(() => {
        if (id) document.getElementById(`q${id}`)?.scrollIntoView();
    }, [id]);
    return (
        <>
            <TopBar title={`第 ${no} 章的题`} onBack={() => go(`learn/${no}`)} trail={`${qs.length} 题`} />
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
