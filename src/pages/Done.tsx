import React from 'react';
import { byId } from '../data/questions';
import { go } from '../lib/router';
import { setHome, setLabel, startRun, useRun } from '../lib/run';
import { TopBar } from '../components/ui';

/** 一轮做完：答了几道、对了几道，没答对的列在下面，可以马上再练 */
export const Done: React.FC<{ set: string }> = ({ set }) => {
    const live = useRun();
    const run = live?.set === set ? live : null;

    // 只在打开这一页时看一次：刷新后这一轮已经不在了，就回去。之后点「再练」会换成新的一轮，那时不该再跳
    const missing = React.useRef(!run).current;
    React.useEffect(() => {
        if (missing) go(setHome(set), true);
    }, [missing, set]);
    if (!run) return null;

    const answered = run.ids.filter((id) => run.marks[id]?.ok !== undefined);
    const missed = answered.filter((id) => !run.marks[id].ok);
    const skipped = run.ids.length - answered.length;

    return (
        <>
            <TopBar title={setLabel(set)} onBack={() => go(setHome(set))} />
            <main className="page-column fade-in pt-6 pb-16">
                <p className="ui-text flex items-baseline gap-2">
                    <span className="font-display tabular text-[3.25rem] leading-none font-light tracking-[-0.035em]">
                        {answered.length - missed.length}
                    </span>
                    <span className="text-sm text-muted">
                        / {answered.length} 题答对{skipped > 0 && `，跳过 ${skipped} 题`}
                    </span>
                </p>

                <div className="flex flex-wrap gap-2 mt-6">
                    {missed.length > 0 && (
                        <button className="btn-primary btn-lg" onClick={() => startRun('redo', { ids: missed })}>
                            再练没答对的 {missed.length} 题
                        </button>
                    )}
                    <button className={`${missed.length ? 'btn-secondary' : 'btn-primary'} btn-lg`} onClick={() => go(setHome(set))}>
                        返回
                    </button>
                </div>

                {missed.length > 0 && (
                    <section className="mt-10">
                        <h2 className="group-heading mb-1">没答对的题</h2>
                        <div className="rows flex flex-col">
                            {missed.map((id) => (
                                <button key={id} onClick={() => startRun('redo', { ids: missed, from: id })} className="row-button row-bleed">
                                    <span className="w-10 shrink-0 text-xs font-semibold tabular tone-accent">{id}</span>
                                    <span className="min-w-0 flex-1 text-sm font-medium">{byId[id].title}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </>
    );
};
