import type { ChapterFile } from '../types';

/* 第 6 章 应用层 */
const chapter: ChapterFile = {
    no: 6,
    title: '应用层',
    topics: 'DNS、Web 访问、FTP 与 SMTP',
    questions: [
        {
            id: '6.01',
            title: '应用协议与无连接服务',
            source: '2018 年考研第 33 题',
            slides: '6',
            stem: ['下列 TCP/IP 应用层协议中，哪个可以使用运输层的无连接服务？'],
            options: ['FTP', 'DNS', 'SMTP', 'HTTP'],
            key: 'B',
        },
        {
            id: '6.02',
            title: 'DNS 查询与网页获取时延',
            source: '2020 年考研第 40 题',
            slides: '28–31',
            stem: [
                '图中本地域名服务器只提供递归查询服务，其他域名服务器都只提供迭代查询服务。局域网内主机访问 Internet 上各服务器的往返时间（RTT）均为 10 ms，忽略其他各种时延。主机 H 通过超链接 http://www.abc.com/index.html 请求浏览纯文本 Web 页 index.html。从点击超链接到浏览器收到该页，所需的最短时间与最长时间分别是多少？',
                { fig: 'dns' },
            ],
            options: ['10 ms，40 ms', '10 ms，50 ms', '20 ms，40 ms', '20 ms，50 ms'],
            key: 'D',
            answer: ['最短 20 ms，最长 50 ms。两者相差的 30 ms，对应无缓存时额外访问根域名服务器、com 顶级域名服务器及 abc.com 域名服务器的 3 个 RTT。'],
        },
        {
            id: '6.03',
            title: 'FTP 的两条连接',
            source: '原题 40',
            slides: '42',
            stem: ['下列关于 FTP 协议的叙述中，错误的是哪一项？'],
            options: ['数据连接在每次数据传输完毕后关闭。', '控制连接在整个会话期间保持打开状态。', '服务器与客户端的 TCP 20 端口建立数据连接。', '客户端与服务器的 TCP 21 端口建立控制连接。'],
            key: 'C',
        },
        {
            id: '6.04',
            title: 'SMTP 可直接传输的内容',
            source: '2018 年考研第 40 题',
            slides: '111',
            stem: ['下列内容中，哪一项无需转换即可由 SMTP 直接传输？'],
            options: ['JPEG 图形', 'MPEG 视频', 'EXE 文件', 'ASCII 文本'],
            key: 'D',
        },
    ],
};

export default chapter;
