import React from 'react';
import { chapters, inChapter, isChoice } from '../data/questions';
import type { Question } from '../data/types';
import { go } from '../lib/router';
import { firstUndone, startRun } from '../lib/run';
import { useSaved } from '../lib/store';
import { Icon, TopBar } from '../components/ui';

/** 题型和出处。出处本身就是题型的（选择题、简答题、计算题）不再重复一遍 */
function kindLine(x: Question): string {
    if (/^[^\d]*题$/.test(x.source)) return x.source;
    return `${isChoice(x) ? '选择题' : '问答题'}，${x.source}`;
}

export const ChapterPage: React.FC<{ no: number }> = ({ no }) => {
    const saved = useSaved();
    const chapter = chapters[no - 1];
    const qs = inChapter(no);
    const ids = qs.map((x) => x.id);
    const done = qs.filter((x) => saved.q[x.id]).length;
    const next = firstUndone(ids, saved);
    const set = `c${no}`;

    return (
        <>
            <TopBar title={`第 ${no} 章 ${chapter.title}`} onBack={() => go('')} trail={`${done} / ${qs.length}`} />
            <main className="page-column fade-in pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+7rem)]">
                <div className="rows flex flex-col">
                    {qs.map((x) => {
                        const stat = saved.q[x.id];
                        return (
                            <button key={x.id} onClick={() => startRun(set, { from: x.id })} className="row-button row-bleed">
                                <span className="w-10 shrink-0 text-xs font-semibold tabular tone-accent">{x.id}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium">{x.title}</span>
                                    <span className="block text-xs text-muted mt-0.5">{kindLine(x)}</span>
                                </span>
                                {stat && (
                                    <span className={`shrink-0 ${stat.ok ? 'tone-right' : 'tone-wrong'}`}>
                                        {stat.ok ? <Icon.check /> : <Icon.cross />}
                                        <span className="sr-only">{stat.ok ? '上次答对' : '上次没答对'}</span>
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </main>
            <nav className="bar bar-bottom fixed inset-x-0 bottom-0 z-20">
                <div className="page-column flex justify-end py-3">
                    <button className="btn-primary btn-lg" onClick={() => startRun(set, { from: next })}>
                        {done === 0 ? '开始练习' : done === qs.length ? '从头再做一遍' : `从 ${next} 继续`}
                    </button>
                </div>
            </nav>
        </>
    );
};
