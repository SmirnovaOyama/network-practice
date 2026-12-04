import { questions } from '../data/questions';
import type { Saved } from './store';

/* 做题记录压成一小段字，放进二维码。每道题两位：0 没做，1 答对，2 没答对，
   按题目顺序排，四道题一个字节，再转成能放进网址的 base64。89 道题是 31 个字符，
   二维码很稀，隔着屏幕也好扫。开头的 1 是格式的版本。 */

const VERSION = '1';

export type States = Record<string, boolean>;

export function encode(saved: Saved): string {
    const bytes = new Uint8Array(Math.ceil(questions.length / 4));
    questions.forEach((x, i) => {
        const stat = saved.q[x.id];
        const state = !stat ? 0 : stat.ok ? 1 : 2;
        bytes[i >> 2] |= state << ((i & 3) * 2);
    });
    const b64 = btoa(String.fromCharCode(...bytes));
    return VERSION + b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 读不懂的返回 null */
export function decode(code: string): States | null {
    if (code[0] !== VERSION || !/^[\w-]+$/.test(code)) return null;
    let raw: string;
    try {
        raw = atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
    } catch {
        return null;
    }
    if (raw.length !== Math.ceil(questions.length / 4)) return null;
    const states: States = {};
    questions.forEach((x, i) => {
        const state = (raw.charCodeAt(i >> 2) >> ((i & 3) * 2)) & 3;
        if (state === 1) states[x.id] = true;
        else if (state === 2) states[x.id] = false;
    });
    return states;
}

/** 二维码里放的是一条能直接打开的地址：系统相机扫到就进本站的导入页 */
export function linkFor(code: string): string {
    return `${location.origin}${location.pathname}#/import/${code}`;
}

/** 从扫到的内容里取出记录：整条地址或单独的一段都认 */
export function statesFrom(text: string): States | null {
    const m = text.trim().match(/(?:#\/import\/)?([\w-]+)$/);
    return m ? decode(m[1]) : null;
}
