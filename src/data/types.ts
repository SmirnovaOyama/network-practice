export type FigId = 'timing' | 'domains' | 'switch' | 'hop' | 'header' | 'lans' | 'devices' | 'campus' | 'retransmit' | 'dns';

export interface Table {
    head: string[];
    rows: string[][];
}

/* 详解里按数据画的图。每一种只写要画的内容，怎么画在 components/diagrams.tsx */

/** 时序图里的一次发送。lost 是半路丢了；at 和 to 是出发、到达两端旁边的字 */
export interface SeqMsg {
    from: 'left' | 'right';
    text: string;
    lost?: boolean;
    at?: string;
    to?: string;
}
/** 时序图里某一方自己的一件事，如超时 */
export interface SeqNote {
    on: 'left' | 'right';
    note: string;
}
export interface Seq {
    left: string;
    right: string;
    steps: (SeqMsg | SeqNote)[];
}

/** 首部或帧里的一格：占 span 份宽，mark 是要看的那一格 */
export interface FieldCell {
    name: string;
    span: number;
    value?: string;
    mark?: boolean;
}
export interface Fields {
    /** 一行分成多少份 */
    total: number;
    rows: FieldCell[][];
}

/** 一行二进制。bits 里的 | 是前缀的边界，前面加粗，后面变淡 */
export interface BitRow {
    label: string;
    bits: string;
}

/** 折线图，如拥塞窗口随轮次的变化。first 是横轴的第一个数（或用 labels 逐个写），lines 是横着的虚线 */
export interface Chart {
    x: string;
    y: string;
    points: number[];
    first?: number;
    labels?: string[];
    /** at 是字放在横轴第几个点的上方，不写就靠左 */
    lines?: { y: number; text: string; at?: number }[];
}

/** 一摞层，从上往下写；几摞并排时底部对齐 */
export interface StackColumn {
    name: string;
    layers: string[];
    mark?: string[];
}

/** 一条轴上的几段：地址块里的子网、数据报的分片、窗口 */
export interface RangeRow {
    name: string;
    start: number;
    size: number;
    note?: string;
    mark?: boolean;
}
export interface Ranges {
    total: number;
    ticks?: { at: number; text: string }[];
    rows: RangeRow[];
}

/** 波形：values 是每个码元的电平（从 0 起），group 个码元一组，labels 写在每组下面 */
export interface Wave {
    values: number[];
    levels: number;
    group?: number;
    labels?: string[];
}

export type NodeKind = 'host' | 'switch' | 'hub' | 'router' | 'server' | 'cloud';
/** 一串设备连成一行，links 是每段连线上面的字 */
export interface Chain {
    nodes: { kind: NodeKind; name?: string; note?: string }[];
    links?: string[];
}

/** 题干、答案、详解和学习笔记里的一块：一段话、几行小问、一张表或一幅图。
    字里的 ==…== 是重点，多半是课件里标红的字；h 是笔记里一小节的标题 */
export type Block =
    | string
    | { h: string }
    | { items: string[] }
    | { table: Table }
    | { fig: FigId }
    | { seq: Seq }
    | { fields: Fields }
    | { bits: BitRow[] }
    | { mono: string[] }
    | { chart: Chart }
    | { stack: StackColumn[] }
    | { ranges: Ranges }
    | { wave: Wave }
    | { chain: Chain };

/** 学习笔记里的一节，对应课件的一节，如 2.2 数据通信的基础知识 */
export interface NoteSection {
    no: string;
    title: string;
    /** 第 9 版课件的页码 */
    slides: string;
    blocks: Block[];
    /** 这一节讲到的练习题 */
    questions?: string[];
}

/** notes/ 里一个文件的写法：一章课件的笔记 */
export interface NoteChapter {
    no: number;
    title: string;
    topics: string;
    sections: NoteSection[];
}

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
    /** 详解：这道题用到的知识和一步步的做法，在 explain/ 里 */
    explain: Block[];
}
