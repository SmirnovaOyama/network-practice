import type { NoteChapter } from '../types';
import ch1 from './ch1';
import ch2 from './ch2';
import ch3 from './ch3';
import ch4 from './ch4';
import ch5 from './ch5';
import ch6 from './ch6';
import ch8 from './ch8';

/** 学习页的笔记，一章一个文件，按课件的节写 */
export const notes: NoteChapter[] = [ch1, ch2, ch3, ch4, ch5, ch6, ch8];

export const noteChapter = (no: number) => notes.find((c) => c.no === no);
