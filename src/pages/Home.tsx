import React from 'react';
import { chapters, inChapter, isChoice, questions } from '../data/questions';
import { go } from '../lib/router';
import { firstUndone, startRun, wrongIds } from '../lib/run';
import { resetAll, useSaved } from '../lib/store';
import { Progress, Row, TabBar } from '../components/ui';

export const Home: React.FC = () => {
    const saved = useSaved();
    const [confirming, setConfirming] = React.useState(false);
    const done = questions.filter((x) => saved.q[x.id]).length;
    const right = questions.filter((x) => saved.q[x.id]?.ok).length;
    const wrong = wrongIds(saved);
    const choices = questions.filter(isChoice);

    return (
        <>
        <main className="page-column fade-in pt-[calc(env(safe-area-inset-top,0px)+2.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)]">
            <h1 className="sr-only">计算机网络习题</h1>

            <section>
                <p className="ui-text flex items-baseline gap-2">
                    <span className="font-display tabular text-[3.25rem] leading-none font-light tracking-[-0.035em]">{done}</span>
                    <span className="text-sm text-muted">/ {questions.length} 题已做{done > 0 && `，答对 ${right} 题`}</span>
                </p>
                <Progress value={done / questions.length} className="mt-4" />
                <button
                    className="btn-primary btn-lg mt-6"
                    onClick={() => startRun('all', { from: firstUndone(questions.map((x) => x.id), saved) })}
                >
                    {done === 0 ? '开始练习' : done === questions.length ? '从头再做一遍' : '继续练习'}
                </button>
            </section>

            <section className="mt-12">
                <h2 className="group-heading mb-1">章节</h2>
                <div className="rows flex flex-col">
                    {chapters.map((c) => {
                        const qs = inChapter(c.no);
                        const n = qs.filter((x) => saved.q[x.id]).length;
                        return (
                            <Row
                                key={c.no}
                                onClick={() => go(`c/${c.no}`)}
                                title={`第 ${c.no} 章 ${c.title}`}
                                detail={c.topics}
                                trail={`${n} / ${qs.length}`}
                            />
                        );
                    })}
                </div>
            </section>

            <section className="mt-10">
                <h2 className="group-heading mb-1">专项</h2>
                <div className="rows flex flex-col">
                    <Row onClick={() => startRun('choice')} title="选择题" trail={`${choices.length} 题`} />
                    {wrong.length > 0 && <Row onClick={() => startRun('wrong')} title="错题" trail={`${wrong.length} 题`} />}
                    {done > 0 && <Row onClick={() => startRun('done')} title="做过的题" trail={`${done} 题`} />}
                    {done < questions.length && <Row onClick={() => startRun('todo')} title="没做的题" trail={`${questions.length - done} 题`} />}
                </div>
            </section>

            <section className="mt-10">
                <h2 className="group-heading mb-1">做题记录</h2>
                <div className="rows flex flex-col">
                    {done > 0 && <Row onClick={() => go('export')} title="导出" />}
                    <Row onClick={() => go('scan')} title="导入" />
                </div>
            </section>

            <footer className="ui-text mt-12 text-xs text-muted">
                {confirming ? (
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span>
                            <span className="tone-danger">清除全部做题记录？</span>此操作无法撤销。
                        </span>
                        <span className="flex gap-2">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    resetAll();
                                    setConfirming(false);
                                }}
                            >
                                清除
                            </button>
                            <button className="btn-ghost" onClick={() => setConfirming(false)}>
                                取消
                            </button>
                        </span>
                    </p>
                ) : (
                    <p>
                        做题记录只保存在此浏览器。
                        {done > 0 && (
                            <button className="underline underline-offset-2 hover:text-[var(--text)]" onClick={() => setConfirming(true)}>
                                清除记录
                            </button>
                        )}
                    </p>
                )}
            </footer>
        </main>
        <TabBar current="practice" />
        </>
    );
};
