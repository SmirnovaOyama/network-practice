import React from 'react';
import { byId, isChoice } from '../data/questions';
import type { Question } from '../data/types';
import { go } from '../lib/router';
import { ensureRun, grade, pickOption, setHome, setLabel, showAnswer, useRun, type Mark } from '../lib/run';
import { Blocks } from '../components/Blocks';
import { Icon, Progress, TopBar } from '../components/ui';

const LETTERS = 'ABCD';

/** 题号旁的出处：「来源于原题 40，课件的第 57 页」。出处栏只写了题型的（选择题、简答题），只说课件页码 */
function sourceLine(q: Question): string {
    const slides = `课件的第 ${q.slides} 页`;
    if (/^[^\d]*题$/.test(q.source) && !q.source.startsWith('课')) return `来源于${slides}`;
    return `来源于${/^[\dA-Za-z]/.test(q.source) ? ' ' : ''}${q.source}，${slides}`;
}

const Options: React.FC<{ q: Question; mark: Mark | undefined }> = ({ q, mark }) => {
    const judged = mark?.ok !== undefined;
    return (
        <div className="flex flex-col gap-2.5 mt-6" role="group" aria-label="选项">
            {q.options!.map((text, i) => {
                const state = !judged ? undefined : i === q.correct ? 'right' : i === mark!.pick ? 'wrong' : 'dim';
                return (
                    <button
                        key={i}
                        className="option-card"
                        disabled={judged}
                        data-state={state}
                        onClick={() => pickOption(q.id, i, i === q.correct)}
                    >
                        <span className="option-key">{LETTERS[i]}</span>
                        <span className="min-w-0 flex-1 text-sm leading-[1.5rem] break-words">
                            {/* 顿号隔开的几项各自不拆行，要换行就在顿号后面换 */}
                            {text.split(/(?<=、)/).map((part, n) => (
                                <span key={n} className="inline-block max-w-full">
                                    {part}
                                </span>
                            ))}
                        </span>
                        {(state === 'right' || state === 'wrong') && (
                            <span className="option-mark stroke-draw">{state === 'right' ? <Icon.check /> : <Icon.cross />}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
};

const TAG_NOTE = { 校注: '校注：原课件此处有误，已按题干更正。', 补充: '补充：课件没有给出答案，以下为另行推算。' } as const;

const Answer: React.FC<{ q: Question; mark: Mark }> = ({ q, mark }) => {
    // 题干长的时候答案在屏幕下面：刚翻开就把它滚进来；翻回已经看过的题不滚
    const ref = React.useRef<HTMLElement>(null);
    React.useEffect(() => {
        const el = ref.current;
        if (!el || Date.now() - (mark.at ?? 0) > 1000) return;
        if (el.getBoundingClientRect().top < innerHeight - 200) return;
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    }, [mark.at]);
    return (
    <section ref={ref} className="fade-in mt-8 scroll-mt-28" aria-live="polite">
        {isChoice(q) ? (
            <p className={`text-sm font-semibold ${mark.ok ? 'tone-right' : 'tone-wrong'}`}>
                {mark.ok ? '答对了' : `没答对，正确答案是 ${LETTERS[q.correct!]}`}
            </p>
        ) : (
            <h3 className="group-heading">参考答案</h3>
        )}
        {q.tag && <p className="text-xs tone-accent mt-2">{TAG_NOTE[q.tag]}</p>}
        {q.answer.length > 0 && (
            <div className="mt-2">
                <Blocks blocks={q.answer} />
            </div>
        )}
    </section>
    );
};

export const Practice: React.FC<{ set: string; id: string }> = ({ set, id }) => {
    const live = useRun();
    const run = live?.set === set ? live : null;
    const index = run ? run.ids.indexOf(id) : -1;

    // 直接打开一道题的地址：补上这一轮；这组题里没有它就去第一道，一道题都没有就回首页
    React.useEffect(() => {
        if (index >= 0) return;
        const r = ensureRun(set);
        if (!r) go('', true);
        else if (!r.ids.includes(id)) go(`p/${set}/${r.ids[0]}`, true);
    }, [set, id, index]);

    const q = byId[id];
    const mark = run?.marks[id];
    const choice = q ? isChoice(q) : false;
    const judged = mark?.ok !== undefined;
    const shown = choice ? judged : !!mark?.shown;
    const last = run ? index === run.ids.length - 1 : false;

    const move = React.useCallback(
        (step: number) => {
            if (!run) return;
            const to = run.ids[index + step];
            if (to) go(`p/${set}/${to}`, true);
            else if (step > 0) go(`done/${set}`, true);
        },
        [run, index, set],
    );
    const gradeAndGo = (ok: boolean) => {
        grade(id, ok);
        move(1);
    };

    // 键盘：A 到 D 或 1 到 4 选项，回车看答案或下一题，左右方向键换题
    React.useEffect(() => {
        if (!q || index < 0) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const k = e.key.toLowerCase();
            const pick = k.length === 1 ? Math.max('abcd'.indexOf(k), '1234'.indexOf(k)) : -1;
            if (choice && !judged && pick >= 0 && pick < q.options!.length) pickOption(q.id, pick, pick === q.correct);
            else if (k === 'enter') {
                e.preventDefault();
                if (!choice && !shown) showAnswer(q.id);
                else if (choice || judged) move(1);
            } else if (k === 'arrowright') move(1);
            else if (k === 'arrowleft') move(-1);
        };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, [q, index, choice, judged, shown, move]);

    if (!q || !run || index < 0) return null;

    return (
        <>
            <TopBar title={setLabel(set)} onBack={() => go(setHome(set))} trail={`${index + 1} / ${run.ids.length}`}>
                <div className="page-column pb-3">
                    <Progress value={(index + (judged ? 1 : 0)) / run.ids.length} />
                </div>
            </TopBar>

            <main key={id} className="page-column fade-in pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+7rem)]">
                <p className="flex flex-wrap items-baseline gap-x-3 text-xs">
                    <span className="font-semibold tabular tone-accent">{q.id}</span>
                    <span className="text-muted">{sourceLine(q)}</span>
                </p>
                <h2 className="text-xl leading-7 font-semibold tracking-[-0.015em] mt-1.5 mb-4">{q.title}</h2>
                <Blocks blocks={q.stem} />
                {q.note && <p className="text-xs text-muted mt-3">{q.note}</p>}
                {choice && <Options q={q} mark={mark} />}
                {shown && mark && <Answer q={q} mark={mark} />}
            </main>

            <nav className="bar bar-bottom fixed inset-x-0 bottom-0 z-20" aria-label="换题">
                <div className="page-column flex items-center gap-2 py-3">
                    <button className="btn-ghost btn-lg" onClick={() => move(-1)} disabled={index === 0}>
                        上一题
                    </button>
                    <span className="flex-1" />
                    {!choice && shown && !judged ? (
                        <>
                            <button className="btn-secondary btn-lg" onClick={() => gradeAndGo(false)}>
                                没答对
                            </button>
                            <button className="btn-primary btn-lg" onClick={() => gradeAndGo(true)}>
                                答对了
                            </button>
                        </>
                    ) : !choice && !shown ? (
                        <>
                            <button className="btn-ghost btn-lg" onClick={() => move(1)}>
                                跳过
                            </button>
                            <button className="btn-primary btn-lg" onClick={() => showAnswer(id)}>
                                看答案
                            </button>
                        </>
                    ) : judged ? (
                        <button className="btn-primary btn-lg" onClick={() => move(1)}>
                            {last ? '完成' : '下一题'}
                        </button>
                    ) : (
                        <button className="btn-secondary btn-lg" onClick={() => move(1)}>
                            跳过
                        </button>
                    )}
                </div>
            </nav>
        </>
    );
};
