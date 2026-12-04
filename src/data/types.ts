export type FigId = 'timing' | 'domains' | 'switch' | 'hop' | 'header' | 'lans' | 'devices' | 'campus' | 'retransmit' | 'dns';

export interface Table {
    head: string[];
    rows: string[][];
}

/** 题干和答案里的一块：一段话、几行小问、一张表或一幅图 */
export type Block = string | { items: string[] } | { table: Table } | { fig: FigId };

export type Tag = '校注' | '补充';

/** chapters/ 里一道题的写法 */
export interface QuestionEntry {
    /** 题号，和 PDF 一致，如 3.05 */
    id: string;
    title: string;
    /** 出处：教材题号、考研年份等 */
    source: string;
    /** 课件页码 */
    slides: string;
    stem: Block[];
    /** 题干下面的一句提醒 */
    note?: string;
    /** 有 options 和 key 的是选择题，其余看答案后自评 */
    options?: string[];
    key?: 'A' | 'B' | 'C' | 'D';
    /** 校注：原课件有误；补充：课件没给答案 */
    tag?: Tag;
    /** 问答题的参考答案，或选择题的解析 */
    answer?: Block[];
}

/** chapters/ 里一个文件的写法 */
export interface ChapterFile {
    no: number;
    title: string;
    topics: string;
    questions: QuestionEntry[];
}

export interface Chapter {
    no: number;
    title: string;
    topics: string;
}

export interface Question extends Omit<QuestionEntry, 'key' | 'answer'> {
    ch: number;
    /** 正确选项的序号，从 0 起 */
    correct?: number;
    answer: Block[];
}
