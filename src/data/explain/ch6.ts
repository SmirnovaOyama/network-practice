import type { Block } from '../types';

/* 第 6 章 应用层 的详解 */
const explain: Record<string, Block[]> = {
    '6.01': [
        '运输层的无连接服务是 UDP，面向连接的服务是 TCP。每个应用层协议根据自己的需要选择其中一种。',
        {
            stack: [
                { name: 'FTP', layers: ['FTP', 'TCP', 'IP'] },
                { name: 'DNS', layers: ['DNS', 'UDP', 'IP'], mark: ['UDP'] },
                { name: 'SMTP', layers: ['SMTP', 'TCP', 'IP'] },
                { name: 'HTTP', layers: ['HTTP', 'TCP', 'IP'] },
            ],
        },
        {
            items: [
                'A FTP：传送文件要求数据一个字节都不能错，使用 TCP，控制连接用 21 端口，数据连接用 20 端口。',
                'B DNS：一次查询只有一问一答，报文很短。用 UDP 不必建立连接，开销小、速度快，所以域名查询通常使用 UDP 的 53 端口，选 B。只有在区域传送或响应报文太长时，DNS 才改用 TCP。',
                'C SMTP：传送邮件要求可靠，使用 TCP 的 25 端口。',
                'D HTTP：传送网页要求可靠，使用 TCP 的 80 端口。',
            ],
        },
        '常见应用层协议使用的运输层协议：',
        {
            table: {
                head: ['使用 UDP', '使用 TCP'],
                rows: [
                    ['DNS（53）', 'SMTP（25）'],
                    ['TFTP（69）', 'TELNET（23）'],
                    ['RIP（520）', 'HTTP（80）'],
                    ['DHCP（67、68）', 'FTP（21、20）'],
                    ['SNMP（161）', 'BGP（179）'],
                ],
            },
        },
        '规律：一问一答、对实时性要求高、能容忍少量丢失的用 UDP；要求数据完整无误的用 TCP。',
    ],
    '6.02': [
        '从点击超链接到收到网页，要做两件事：把域名 www.abc.com 解析成 IP 地址；用 HTTP 把网页取回来。',
        { fig: 'dns' },
        '先说明哪些时延不计：题目说访问 Internet 上各服务器的 RTT 是 10 ms，忽略其他各种时延。主机 H 和本地域名服务器在同一个局域网里，它们之间一问一答的时间不计。',
        '一、域名解析',
        {
            items: [
                '最短：本地域名服务器的高速缓存里已经有 www.abc.com 的 IP 地址，直接回答 H，不用访问 Internet，时间为 0。',
                '最长：缓存里什么都没有。H 向本地域名服务器的查询是递归查询，本地域名服务器要替 H 把结果查出来；其他服务器只提供迭代查询，每个只告诉它“下一步去问谁”。所以本地域名服务器要依次访问三台服务器，每访问一台是一个 RTT，共 3 × 10 = 30 ms。',
            ],
        },
        {
            seq: {
                left: '本地域名服务器',
                right: 'Internet 上的服务器',
                steps: [
                    { from: 'left', text: '问根域名服务器' },
                    { from: 'right', text: '去问 com 顶级域名服务器', to: '10 ms' },
                    { from: 'left', text: '问 com 顶级域名服务器' },
                    { from: 'right', text: '去问 abc.com 域名服务器', to: '20 ms' },
                    { from: 'left', text: '问 abc.com 域名服务器' },
                    { from: 'right', text: 'www.abc.com 的 IP 地址', to: '30 ms' },
                ],
            },
        },
        '二、取回网页',
        {
            seq: {
                left: '主机 H',
                right: 'www.abc.com',
                steps: [
                    { from: 'left', text: 'SYN' },
                    { from: 'right', text: 'SYN + ACK', to: '10 ms' },
                    { from: 'left', text: 'ACK，同时带上 HTTP 请求' },
                    { from: 'right', text: 'HTTP 响应，index.html', to: '20 ms' },
                ],
            },
        },
        'HTTP 使用 TCP，先要建立连接。三次握手的前两个报文段一去一回，是 1 个 RTT；第三个报文段可以携带数据，HTTP 请求就放在里面发出，响应回来又是 1 个 RTT。页面是纯文本，没有内嵌的图片等对象，取一次就够了。所以取回网页固定需要 2 × 10 = 20 ms。',
        {
            items: ['最短时间 = 0 + 20 = 20 ms', '最长时间 = 30 + 20 = 50 ms'],
        },
        '选 D。',
        '易错点：把最短时间算成 10 ms，漏掉建立 TCP 连接的那个 RTT；或者把最长时间算成 40 ms，少算了一台域名服务器。',
    ],
    '6.03': [
        'FTP 使用客户服务器方式，并且在客户和服务器之间要建立两条并行的 TCP 连接。',
        {
            seq: {
                left: '客户',
                right: '服务器',
                steps: [
                    { from: 'left', text: '控制连接：连到服务器的 21 端口' },
                    { from: 'left', text: '在控制连接上发命令，告知数据端口' },
                    { from: 'right', text: '数据连接：从服务器的 20 端口发起' },
                    { from: 'right', text: '传送文件，传完就关闭数据连接' },
                    { on: 'left', note: '控制连接一直保持，直到会话结束' },
                ],
            },
        },
        {
            items: [
                '控制连接：客户进程主动向服务器的熟知端口 21 发起，用来传送命令和应答。它在整个会话期间一直保持打开。',
                '数据连接：用来传送文件。服务器的控制进程收到文件传输请求后，创建数据传送进程和数据连接，服务器这一端使用熟知端口 20，客户那一端使用的是客户自己通过控制连接告诉服务器的一个临时端口。每传送完一个文件，数据连接就关闭；再传下一个文件时重新建立。',
            ],
        },
        '因为控制信息和数据走不同的连接，FTP 的控制信息是“带外”传送的。',
        {
            items: [
                'A 正确。数据连接在每次数据传输完毕后关闭。',
                'B 正确。控制连接在整个会话期间保持打开。',
                'C 错误。20 是服务器一端的端口号。数据连接的两端是服务器的 20 端口和客户端的某个临时端口，不是“客户端的 20 端口”。',
                'D 正确。客户端与服务器的 21 端口建立控制连接。',
            ],
        },
        '选 C。记忆：21 管控制，20 管数据，两个都是服务器的端口。',
    ],
    '6.04': [
        '一封电子邮件从发件人到收件人，要经过三段：',
        {
            chain: {
                nodes: [
                    { kind: 'host', name: '发件人', note: '用户代理' },
                    { kind: 'server', name: '发送方邮件服务器' },
                    { kind: 'server', name: '接收方邮件服务器' },
                    { kind: 'host', name: '收件人', note: '用户代理' },
                ],
                links: ['SMTP', 'SMTP', 'POP3 或 IMAP'],
            },
        },
        '前两段“发送”用的都是 SMTP，最后一段“读取”用 POP3 或 IMAP。',
        'SMTP 有一个限制：它只能传送 7 位的 ASCII 码。所以：',
        {
            items: [
                '不能传送可执行文件或其他的二进制对象。',
                '不能传送许多其他非英语国家的文字（如中文、带重音符号的文字）。',
                '不能直接传送图像、音频和视频。',
            ],
        },
        '为了解决这个问题，制定了通用互联网邮件扩充 MIME。它没有改动 SMTP，而是在发送方把非 ASCII 的数据转换成 7 位 ASCII 码（常用 base64 编码或 quoted-printable 编码），到接收方再转换回来。',
        {
            fields: {
                total: 3,
                rows: [
                    [
                        { name: '图片、视频、程序', span: 1, value: '二进制' },
                        { name: 'MIME 编码', span: 1, value: '如 base64', mark: true },
                        { name: '7 位 ASCII 码', span: 1, value: '交给 SMTP 传送' },
                    ],
                ],
            },
        },
        {
            items: [
                'A JPEG 图形、B MPEG 视频、C EXE 文件都是二进制数据，必须先经过 MIME 转换。',
                'D ASCII 文本本身就是 7 位 ASCII 码，无需转换，SMTP 可以直接传送，选 D。',
            ],
        },
    ],
};

export default explain;
