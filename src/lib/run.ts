import { useSyncExternalStore } from 'react';
import { chapters, inChapter, isChoice, questions } from '../data/questions';
import { getSaved, record, type Saved } from './store';
import { go } from './router';

/* 一轮练习：一组题和这一轮里每道题的作答。只留在内存里，刷新页面后从这组题重新开始，
   长期的对错记录在 store 里。 */

export interface Mark {
    /** 选择题选了哪一项 */
    pick?: number;
    /** 问答题有没有翻开答案 */
    shown?: boolean;
    ok?: boolean;
    /** 答案是什么时候翻开的 */
    at?: number;
}

export interface Run {
    set: string;
    ids: string[];
    marks: Record<string, Mark>;
}

let run: Run | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function useRun(): Run | null {
    return useSyncExternalStore(
        (f) => {
            subs.add(f);
            return () => subs.delete(f);
        },
        () => run,
    );
}

export const wrongIds = (saved: Saved) => questions.filter((x) => saved.q[x.id]?.ok === false).map((x) => x.id);

function idsOf(set: string): string[] {
    if (/^c\d$/.test(set)) return inChapter(Number(set[1])).map((x) => x.id);
    if (set === 'choice') return questions.filter(isChoice).map((x) => x.id);
    if (set === 'wrong') return wrongIds(getSaved());
    if (set === 'done') return questions.filter((x) => getSaved().q[x.id]).map((x) => x.id);
    if (set === 'todo') return questions.filter((x) => !getSaved().q[x.id]).map((x) => x.id);
    if (set === 'all') return questions.map((x) => x.id);
    return [];
}

export function setLabel(set: string): string {
    if (/^c\d$/.test(set)) {
        const c = chapters[Number(set[1]) - 1];
        return c ? `第 ${c.no} 章 ${c.title}` : '';
    }
    return { all: '全部习题', choice: '选择题', wrong: '错题', done: '做过的题', todo: '没做的题', redo: '再练一遍' }[set] ?? '';
}

/** 一轮结束或中途退出后回到哪一页 */
export const setHome = (set: string) => (/^c\d$/.test(set) ? `c/${set[1]}` : '');

/** 开始一轮。不给 ids 时按这组题的定义取；给 from 就从那道题开始，否则从第一道 */
export function startRun(set: string, opts: { ids?: string[]; from?: string } = {}) {
    const ids = opts.ids ?? idsOf(set);
    if (!ids.length) return;
    run = { set, ids, marks: {} };
    emit();
    go(`p/${set}/${opts.from && ids.includes(opts.from) ? opts.from : ids[0]}`);
}

/** 直接打开某道题的地址时，补上这一轮 */
export function ensureRun(set: string): Run | null {
    if (run?.set === set) return run;
    const ids = idsOf(set);
    if (!ids.length) return null;
    run = { set, ids, marks: {} };
    emit();
    return run;
}

function mark(id: string, m: Mark) {
    if (!run) return;
    run = { ...run, marks: { ...run.marks, [id]: { ...run.marks[id], ...m } } };
    emit();
}

export function pickOption(id: string, pick: number, ok: boolean) {
    if (run?.marks[id]?.ok !== undefined) return;
    mark(id, { pick, ok, at: Date.now() });
    record(id, ok);
}

export function showAnswer(id: string) {
    mark(id, { shown: true, at: Date.now() });
}

export function grade(id: string, ok: boolean) {
    if (run?.marks[id]?.ok !== undefined) return;
    mark(id, { shown: true, ok });
    record(id, ok);
}

/** 这一轮里第一道还没做过的题，都做过就是第一道 */
export function firstUndone(ids: string[], saved: Saved): string {
    return ids.find((id) => !saved.q[id]) ?? ids[0];
}
