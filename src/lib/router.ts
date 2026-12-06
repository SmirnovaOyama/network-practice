import { useSyncExternalStore } from 'react';

/* 地址用 # 后面的一段：空是首页（练习），learn 是学习，learn/3 是第 3 章的课件笔记，learn/3/q 是这一章的题和答案（learn/3/q/3.05 停在 3.05），c/3 是第 3 章，p/c3/3.05 是在第 3 章里做 3.05，done/c3 是这一轮的结果，
   export 和 scan 是导出和导入做题记录，import/… 是扫系统相机打开的导入地址 */

const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));

function subscribe(f: () => void) {
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
}

export function useRoute(): string {
    return useSyncExternalStore(subscribe, read);
}

/** replace：换题时不往历史里加一条，浏览器的返回直接回到进来的那一页 */
export function go(path: string, replace = false) {
    const url = `#/${path}`;
    if (replace) {
        history.replaceState(null, '', url);
        dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
        location.hash = url;
    }
    scrollTo(0, 0);
}
