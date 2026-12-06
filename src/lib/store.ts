import { useSyncExternalStore } from 'react';

export interface QStat {
    right: number;
    wrong: number;
    /** 最近一次有没有答对；没答对的就是错题 */
    ok: boolean;
    at: number;
}

export interface Saved {
    q: Record<string, QStat>;
    /** 自己在学习笔记里划的重点：键是章号和那段话的指纹，值是划下的时间 */
    marks: Record<string, number>;
}

const KEY = 'network-review.v1';

function load(): Saved {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) return { q: {}, marks: {}, ...(JSON.parse(raw) as Partial<Saved>) };
    } catch {
        /* 无痕窗口或存储被禁用时照常使用，只是不保存 */
    }
    return { q: {}, marks: {} };
}

let state = load();
const subs = new Set<() => void>();

function commit(next: Saved) {
    state = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        /* 存不下也不影响本次使用 */
    }
    subs.forEach((f) => f());
}

export function useSaved(): Saved {
    return useSyncExternalStore(
        (f) => {
            subs.add(f);
            return () => subs.delete(f);
        },
        () => state,
    );
}

export const getSaved = () => state;

export function record(id: string, ok: boolean) {
    const prev = state.q[id] ?? { right: 0, wrong: 0, ok, at: 0 };
    commit({
        ...state,
        q: { ...state.q, [id]: { right: prev.right + (ok ? 1 : 0), wrong: prev.wrong + (ok ? 0 : 1), ok, at: Date.now() } },
    });
}

/** 导入另一台设备的记录：它有的题以它为准，它没做过的题保留这里原有的 */
export function importStates(states: Record<string, boolean>) {
    const q = { ...state.q };
    for (const [id, ok] of Object.entries(states)) {
        const prev = q[id];
        q[id] = prev?.ok === ok ? prev : { right: (prev?.right ?? 0) + (ok ? 1 : 0), wrong: (prev?.wrong ?? 0) + (ok ? 0 : 1), ok, at: Date.now() };
    }
    commit({ ...state, q });
}

/** 清空做题记录；划的重点留着 */
export function resetAll() {
    commit({ ...state, q: {} });
}

/** 一段话的指纹：段落的字就是它的身份，课件笔记改了字，原来划的就不再算 */
export function markKey(chapter: number, text: string): string {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    return `${chapter}:${(h >>> 0).toString(36)}`;
}

/** 划上或抹掉一段话的重点 */
export function toggleMark(key: string) {
    const marks = { ...state.marks };
    if (marks[key]) delete marks[key];
    else marks[key] = Date.now();
    commit({ ...state, marks });
}
