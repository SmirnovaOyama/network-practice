import type { Chapter, ChapterFile, Question } from './types';
import ch1 from './chapters/ch1';
import ch2 from './chapters/ch2';
import ch3 from './chapters/ch3';
import ch4 from './chapters/ch4';
import ch5 from './chapters/ch5';
import ch6 from './chapters/ch6';

/* 题目和答案在 chapters/ 里，一章一个文件，取自《计算机网络课件习题汇总》
   （第 8 版课件第 1 至 6 章），题号、出处和课件页码与原文一致。 */

const files: ChapterFile[] = [ch1, ch2, ch3, ch4, ch5, ch6];

export const chapters: Chapter[] = files.map(({ no, title, topics }) => ({ no, title, topics }));

export const questions: Question[] = files.flatMap((file) =>
    file.questions.map(({ key, answer = [], ...entry }) => {
        // 类型管不到的两处：选择题的 key 要落在选项里，问答题要有答案
        if (entry.options ? !key || !entry.options['ABCD'.indexOf(key)] : !answer.length) throw new Error(`${entry.id} 的答案写得不对`);
        return { ...entry, ch: file.no, correct: key ? 'ABCD'.indexOf(key) : undefined, answer };
    }),
);

export const byId: Record<string, Question> = Object.fromEntries(questions.map((x) => [x.id, x]));
export const isChoice = (x: Question) => x.correct !== undefined;
export const inChapter = (no: number) => questions.filter((x) => x.ch === no);
