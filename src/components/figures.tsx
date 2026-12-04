import React from 'react';
import type { FigId } from '../data/types';

/* 十幅题图，按设计系统重画：设备是陶土色的线稿，连线是灰线，字用页面的字。
   画布统一宽 360，在手机上接近原大，字不会缩得看不清。 */

export const INK = 'var(--illustration-line)';
export const WASH = 'var(--illustration-wash)';
export const WIRE = 'var(--border-strong)';

export const Fig: React.FC<{ h: number; label: string; children: React.ReactNode }> = ({ h, label, children }) => (
    <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={label} className="figure">
        {children}
    </svg>
);

type Anchor = 'start' | 'middle' | 'end';
export const T: React.FC<{ x: number; y: number; a?: Anchor; muted?: boolean; size?: number; halo?: boolean; children: React.ReactNode }> = ({
    x,
    y,
    a = 'middle',
    muted,
    size,
    halo,
    children,
}) => (
    <text x={x} y={y} textAnchor={a} fontSize={size} className={`${muted ? 'fig-muted' : ''} ${halo ? 'fig-halo' : ''}`}>
        {children}
    </text>
);

export const Wire: React.FC<{ d: string }> = ({ d }) => (
    <path d={d} fill="none" stroke={WIRE} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
);

export const dev = { stroke: INK, strokeWidth: 1.4, fill: WASH, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const glyph = { stroke: INK, strokeWidth: 1.4, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Host: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g>
        <rect x={x - 11} y={y - 10} width={22} height={15} rx={3} {...dev} />
        <path d={`M${x} ${y + 5}v4.5M${x - 6} ${y + 10}h12`} {...glyph} />
    </g>
);

export const Switch: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g>
        <rect x={x - 17} y={y - 10} width={34} height={20} rx={5} {...dev} />
        <path d={`M${x - 8} ${y - 3.5}h16m-3-2.5 3 2.5-3 2.5M${x + 8} ${y + 3.5}h-16m3-2.5-3 2.5 3 2.5`} {...glyph} />
    </g>
);

export const Hub: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g>
        <rect x={x - 17} y={y - 10} width={34} height={20} rx={5} {...dev} />
        <path d={`M${x - 8} ${y}h16m-3-2.5 3 2.5-3 2.5`} {...glyph} />
    </g>
);

export const Router: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g>
        <circle cx={x} cy={y} r={13} {...dev} />
        <path
            d={`M${x - 7} ${y}h14M${x} ${y - 7}v14M${x + 4.5} ${y - 2.5}l2.5 2.5-2.5 2.5M${x - 4.5} ${y - 2.5}l-2.5 2.5 2.5 2.5M${x - 2.5} ${y - 4.5}l2.5-2.5 2.5 2.5M${x - 2.5} ${y + 4.5}l2.5 2.5 2.5-2.5`}
            {...glyph}
        />
    </g>
);

export const Server: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g>
        <rect x={x - 8} y={y - 12} width={16} height={24} rx={3} {...dev} />
        <path d={`M${x - 4} ${y - 6}h8M${x - 4} ${y - 1}h8`} {...glyph} />
    </g>
);

export const Cloud: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
    <g>
        <path
            d={`M${x - 22} ${y + 13}a11 11 0 0 1-1-21.9a13 13 0 0 1 24-5a10 10 0 0 1 17 8a9.5 9.5 0 0 1-2 18.9z`}
            {...dev}
        />
        {children && (
            <T x={x - 3} y={y + 6} size={10.5}>
                {children}
            </T>
        )}
    </g>
);

/** 一个标了名字的方框：交换机本体、待识别的设备 */
const Box: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
    <g>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} {...dev} />
        {children}
    </g>
);

/** 带箭头的线，箭头是两笔，不填色 */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string }> = ({ x1, y1, x2, y2, color = 'var(--text)' }) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = (s: number) => `${(x2 - 6.5 * Math.cos(a + s)).toFixed(1)} ${(y2 - 6.5 * Math.sin(a + s)).toFixed(1)}`;
    return (
        <path
            d={`M${x1} ${y1}L${x2} ${y2}M${tip(0.45)}L${x2} ${y2}L${tip(-0.45)}`}
            fill="none"
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    );
};

/** 广域网链路：中间折一下的线 */
function zigzag(x1: number, y1: number, x2: number, y2: number): string {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const dx = (x2 - x1) / len;
    const dy = (y2 - y1) / len;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const p = (along: number, across: number) => `${(mx + dx * along - dy * across).toFixed(1)} ${(my + dy * along + dx * across).toFixed(1)}`;
    return `M${x1} ${y1}L${p(2, -4)}L${p(-2, 4)}L${x2} ${y2}`;
}

/* 1.07 发送方和接收方之间一来一回的报文 */
const Timing = () => (
    <Fig h={214} label="时序图：发送方发出报文，接收方回送，发送方再发出下一个报文">
        <T x={80} y={16}>
            发送方
        </T>
        <T x={280} y={16}>
            接收方
        </T>
        <Arrow x1={80} y1={28} x2={80} y2={200} color="var(--text-muted)" />
        <Arrow x1={280} y1={28} x2={280} y2={200} color="var(--text-muted)" />
        <T x={68} y={200} a="end" muted>
            时间
        </T>
        <Arrow x1={80} y1={56} x2={280} y2={104} color={INK} />
        <Arrow x1={280} y1={104} x2={80} y2={152} color={INK} />
        <Arrow x1={80} y1={152} x2={196} y2={180} color={INK} />
    </Fig>
);

/* 3.13 路由器两侧各一台交换机，每台交换机接两个集线器，每个集线器接两台主机 */
const Domains = () => {
    const hubs = [45, 135, 225, 315];
    return (
        <Fig h={192} label="网络拓扑：一个路由器连接两台以太网交换机，每台交换机接两个 100Base-T 集线器，每个集线器接两台主机">
            <Wire d="M90 38H270" />
            {hubs.map((x, i) => (
                <React.Fragment key={x}>
                    <Wire d={`M${i < 2 ? 90 : 270} 38L${x} 100`} />
                    <Wire d={`M${x} 100L${x - 22} 162M${x} 100L${x + 22} 162`} />
                </React.Fragment>
            ))}
            <Switch x={90} y={38} />
            <Router x={180} y={38} />
            <Switch x={270} y={38} />
            {hubs.map((x) => (
                <React.Fragment key={x}>
                    <Hub x={x} y={100} />
                    <Host x={x - 22} y={166} />
                    <Host x={x + 22} y={166} />
                </React.Fragment>
            ))}
            <T x={90} y={15}>
                以太网交换机
            </T>
            <T x={180} y={15}>
                路由器
            </T>
            <T x={270} y={15}>
                以太网交换机
            </T>
            <T x={180} y={126} size={10.5}>
                100Base-T
            </T>
            <T x={180} y={140} size={10.5}>
                集线器
            </T>
        </Fig>
    );
};

/* 3.14 六个接口的交换机：1 到 5 接主机 A 到 E，6 接路由器 */
const SwitchPorts = () => (
    <Fig h={180} label="以太网交换机的接口 1 到 5 分别连接主机 A、B、C、D、E，接口 6 连接路由器">
        <Wire d="M51 30L130 60M51 92L130 86M112 138L150 103M190 138L186 103M279 124L210 90M277 36L210 60" />
        <Wire d={zigzag(303, 36, 348, 36)} />
        <Box x={170} y={75} w={80} h={56}>
            <T x={170} y={72}>
                以太网
            </T>
            <T x={170} y={87}>
                交换机
            </T>
        </Box>
        <Host x={40} y={30} />
        <Host x={40} y={92} />
        <Host x={110} y={150} />
        <Host x={190} y={150} />
        <Host x={290} y={128} />
        <Router x={290} y={36} />
        <T x={20} y={34} a="end">
            A
        </T>
        <T x={20} y={96} a="end">
            B
        </T>
        <T x={110} y={176}>
            C
        </T>
        <T x={190} y={176}>
            D
        </T>
        <T x={310} y={132} a="start">
            E
        </T>
        <T x={121} y={51} muted>
            1
        </T>
        <T x={121} y={100} muted>
            2
        </T>
        <T x={132} y={118} muted>
            3
        </T>
        <T x={197} y={120} muted>
            4
        </T>
        <T x={222} y={110} muted>
            5
        </T>
        <T x={220} y={49} muted>
            6
        </T>
    </Fig>
);

/* 4.12 H1 经 S1、路由器 R、S2 到 H2，标出各接口的 IP 和 MAC */
const Hop = () => (
    <Fig h={166} label="H1 经交换机 S1、路由器 R 和交换机 S2 连到 H2。R 左侧接口为 192.168.3.1，MAC 00-1a-2b-3c-4d-51；右侧接口为 192.168.4.1，MAC 00-a1-b2-c3-d4-61。H1 为 192.168.3.2，MAC 00-1a-2b-3c-4d-52；H2 为 192.168.4.2，MAC 00-a1-b2-c3-d4-62">
        <Wire d="M28 46H332M28 46V110M332 46V110" />
        <Switch x={28} y={46} />
        <Router x={180} y={46} />
        <Switch x={332} y={46} />
        <Host x={28} y={112} />
        <Host x={332} y={112} />
        <T x={28} y={24}>
            S1
        </T>
        <T x={180} y={22}>
            R
        </T>
        <T x={332} y={24}>
            S2
        </T>
        <T x={106} y={38} size={10.5}>
            192.168.3.1
        </T>
        <T x={106} y={62} size={10.5}>
            00-1a-2b-3c-4d-51
        </T>
        <T x={254} y={38} size={10.5}>
            192.168.4.1
        </T>
        <T x={254} y={62} size={10.5}>
            00-a1-b2-c3-d4-61
        </T>
        <T x={48} y={116} a="start">
            H1
        </T>
        <T x={312} y={116} a="end">
            H2
        </T>
        <T x={6} y={144} a="start" size={10.5}>
            192.168.3.2
        </T>
        <T x={6} y={159} a="start" size={10.5}>
            00-1a-2b-3c-4d-52
        </T>
        <T x={354} y={144} a="end" size={10.5}>
            192.168.4.2
        </T>
        <T x={354} y={159} a="end" size={10.5}>
            00-a1-b2-c3-d4-62
        </T>
    </Fig>
);

/* 4.14 IPv4 固定首部，每行 32 位 */
const Header = () => {
    const rows: { x: number; w: number; text: string; muted?: boolean }[][] = [
        [
            { x: 10, w: 42.5, text: '4' },
            { x: 52.5, w: 42.5, text: '5' },
            { x: 95, w: 85, text: '0' },
            { x: 180, w: 170, text: '28' },
        ],
        [
            { x: 10, w: 170, text: '1' },
            { x: 180, w: 32, text: '0' },
            { x: 212, w: 138, text: '0' },
        ],
        [
            { x: 10, w: 85, text: '4' },
            { x: 95, w: 85, text: '17' },
            { x: 180, w: 170, text: '首部检验和（待计算）', muted: true },
        ],
        [{ x: 10, w: 340, text: '10.12.14.5' }],
        [{ x: 10, w: 340, text: '12.6.7.9' }],
    ];
    return (
        <Fig h={166} label="IP 数据报首部各字段的数值。第一行：4、5、0、28。第二行：1、0、0。第三行：4、17、首部检验和待计算。源地址 10.12.14.5，目的地址 12.6.7.9">
            {rows.map((cells, r) =>
                cells.map(({ x, w, text, muted }) => (
                    <g key={`${r}-${x}`}>
                        <rect x={x} y={8 + r * 30} width={w} height={30} fill="none" stroke={WIRE} strokeWidth={1} />
                        <T x={x + w / 2} y={8 + r * 30 + 19} muted={muted}>
                            {text}
                        </T>
                    </g>
                )),
            )}
        </Fig>
    );
};

/* 4.18 R1 接 LAN1 到 LAN4，经 LAN5 到 R2，R2 经三条广域网链路到 R3、R4、R5 各自的局域网 */
const Lan: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
    <g>
        <ellipse cx={x} cy={y} rx={21} ry={11} {...dev} strokeDasharray="3 3" />
        <T x={x} y={y + 4} size={10.5}>
            LAN{n}
        </T>
    </g>
);
const Lans = () => {
    const left = [44, 88, 132, 176];
    const right = [50, 110, 170];
    return (
        <Fig h={198} label="公司网络 192.77.33.0/24。R1 连接 LAN1（50 台主机）、LAN2（10 台）、LAN3（28 台）、LAN4（10 台），并经 LAN5（4 台）连到 R2。R2 经 WAN1、WAN2、WAN3 分别连到 R3、R4、R5，它们各接 LAN6（20 台）、LAN7（20 台）、LAN8（25 台）">
            {left.map((y) => (
                <Wire key={y} d={`M46 ${y}L96 110`} />
            ))}
            <Wire d="M96 110H190" />
            {right.map((y) => (
                <React.Fragment key={y}>
                    <Wire d={zigzag(190, 110, 262, y)} />
                    <Wire d={`M262 ${y}H314`} />
                </React.Fragment>
            ))}
            {left.map((y, i) => (
                <Lan key={y} x={46} y={y} n={i + 1} />
            ))}
            <Router x={96} y={110} />
            <Lan x={146} y={110} n={5} />
            <Router x={190} y={110} />
            {right.map((y, i) => (
                <React.Fragment key={y}>
                    <Router x={262} y={y} />
                    <Lan x={314} y={y} n={i + 6} />
                </React.Fragment>
            ))}
            <T x={180} y={14} muted>
                192.77.33.0/24
            </T>
            {['50', '10', '28', '10'].map((n, i) => (
                <T key={i} x={4} y={left[i] + 4} a="start">
                    {n}
                </T>
            ))}
            <T x={146} y={92}>
                4
            </T>
            {['20', '20', '25'].map((n, i) => (
                <T key={i} x={356} y={right[i] + 4} a="end">
                    {n}
                </T>
            ))}
            <T x={96} y={136} size={10.5}>
                R1
            </T>
            <T x={190} y={136} size={10.5}>
                R2
            </T>
            <T x={262} y={30} size={10.5}>
                R3
            </T>
            <T x={262} y={90} size={10.5}>
                R4
            </T>
            <T x={262} y={150} size={10.5}>
                R5
            </T>
            <T x={222} y={72} a="end" size={10.5} muted>
                WAN1
            </T>
            <T x={226} y={99} size={10.5} muted>
                WAN2
            </T>
            <T x={222} y={156} a="end" size={10.5} muted>
                WAN3
            </T>
        </Fig>
    );
};

/* 4.23 R 接 Internet，下面是待识别的设备 1，再往下是设备 2、3，各接两台主机 */
const Devices = () => (
    <Fig h={252} label="路由器 R 一侧接 Internet，地址 101.1.2.10；另一侧地址 192.168.1.253/30，接设备 1 的 IF1。设备 1 的 IF2 接设备 2 的 IF1，IF3 接设备 3 的 IF1。设备 2 的 IF2、IF3 接 H1、H2，设备 3 的 IF2、IF3 接 H3、H4">
        <Wire d="M84 36H180M180 36V104M158 104H90V170M202 104H270V170M90 170L50 222M90 170L130 222M270 170L230 222M270 170L310 222" />
        <Cloud x={58} y={36}>
            Internet
        </Cloud>
        <Router x={180} y={36} />
        <Box x={180} y={104} w={48} h={26}>
            <T x={180} y={108}>
                设备 1
            </T>
        </Box>
        <Box x={90} y={170} w={48} h={26}>
            <T x={90} y={174}>
                设备 2
            </T>
        </Box>
        <Box x={270} y={170} w={48} h={26}>
            <T x={270} y={174}>
                设备 3
            </T>
        </Box>
        {[50, 130, 230, 310].map((x, i) => (
            <React.Fragment key={x}>
                <Host x={x} y={224} />
                <T x={x} y={248}>
                    H{i + 1}
                </T>
            </React.Fragment>
        ))}
        <T x={180} y={15}>
            R
        </T>
        <T x={160} y={29} a="end" size={10.5}>
            101.1.2.10
        </T>
        <T x={188} y={66} a="start" size={10.5}>
            192.168.1.253/30
        </T>
        <T x={188} y={85} a="start" size={10.5} muted>
            IF1
        </T>
        <T x={150} y={98} a="end" size={10.5} muted>
            IF2
        </T>
        <T x={210} y={98} a="start" size={10.5} muted>
            IF3
        </T>
        <T x={98} y={151} a="start" size={10.5} muted>
            IF1
        </T>
        <T x={58} y={192} a="end" size={10.5} muted>
            IF2
        </T>
        <T x={122} y={192} a="start" size={10.5} muted>
            IF3
        </T>
        <T x={278} y={151} a="start" size={10.5} muted>
            IF1
        </T>
        <T x={238} y={192} a="end" size={10.5} muted>
            IF2
        </T>
        <T x={302} y={192} a="start" size={10.5} muted>
            IF3
        </T>
    </Fig>
);

/* 4.24 R1 接 Internet，两边各经一条 /30 链路到做 NAT 的 R2 和 R3，后面是两个局域网 */
const Campus = () => (
    <Fig h={240} label="R1 接 Internet。R1 的 203.10.2.1/30 接口连到 R2 的 203.10.2.2/30，R1 的 203.10.2.5/30 接口连到 R3 的 203.10.2.6/30。R2 和 R3 都做 NAT，内侧接口都是 192.168.1.1。R2 经交换机 S1 连接 Web 服务器 192.168.1.2 和 H1 192.168.1.3。R3 经交换机 S2 连接 H2 192.168.1.2 和 H3 192.168.1.3">
        <Wire d="M180 28V78M167 78H40V134M193 78H320V134M40 134H140M320 134H220M140 134L60 188M140 134V188M220 134V188M220 134L300 188" />
        <Cloud x={182} y={26}>
            Internet
        </Cloud>
        <Router x={180} y={78} />
        <Router x={40} y={134} />
        <Router x={320} y={134} />
        <Switch x={140} y={134} />
        <Switch x={220} y={134} />
        <Server x={60} y={190} />
        <Host x={140} y={190} />
        <Host x={220} y={190} />
        <Host x={300} y={190} />
        <T x={180} y={106} size={10.5}>
            R1
        </T>
        <T x={160} y={71} a="end" size={10.5}>
            203.10.2.1/30
        </T>
        <T x={200} y={71} a="start" size={10.5}>
            203.10.2.5/30
        </T>
        <T x={48} y={97} a="start" size={10.5}>
            203.10.2.2/30
        </T>
        <T x={312} y={97} a="end" size={10.5}>
            203.10.2.6/30
        </T>
        <T x={88} y={127} size={10.5}>
            192.168.1.1
        </T>
        <T x={272} y={127} size={10.5}>
            192.168.1.1
        </T>
        <T x={40} y={160} size={10.5}>
            R2
        </T>
        <T x={40} y={173} size={10.5} muted>
            NAT
        </T>
        <T x={320} y={160} size={10.5}>
            R3
        </T>
        <T x={320} y={173} size={10.5} muted>
            NAT
        </T>
        <T x={140} y={116} size={10.5}>
            S1
        </T>
        <T x={220} y={116} size={10.5}>
            S2
        </T>
        {[
            { x: 60, name: 'Web 服务器', ip: '192.168.1.2' },
            { x: 140, name: 'H1', ip: '192.168.1.3' },
            { x: 220, name: 'H2', ip: '192.168.1.2' },
            { x: 300, name: 'H3', ip: '192.168.1.3' },
        ].map(({ x, name, ip }) => (
            <React.Fragment key={x}>
                <T x={x} y={218} size={10.5}>
                    {name}
                </T>
                <T x={x} y={232} size={10.5}>
                    {ip}
                </T>
            </React.Fragment>
        ))}
    </Fig>
);

/* 5.15 客户连发四个报文段，第一个丢失，服务器回了三个重复确认 */
const Retransmit = () => {
    const c = 70;
    const s = 290;
    const sends = [86, 112, 138];
    return (
        <Fig h={292} label="客户在 t0 收到 ack_seq=100 后依次发送 seq=100、200、300、400 的报文段，其中 seq=100 丢失。服务器对后三个报文段各回一个 ack_seq=100，客户分别在 t1、t2、t3 收到。t4 时 seq=100 的报文段超时">
            <T x={c} y={15}>
                客户
            </T>
            <T x={s} y={15}>
                服务器
            </T>
            <Arrow x1={c} y1={24} x2={c} y2={282} color="var(--text-muted)" />
            <Arrow x1={s} y1={24} x2={s} y2={282} color="var(--text-muted)" />
            <Arrow x1={s} y1={30} x2={c} y2={60} color={INK} />
            <Arrow x1={c} y1={60} x2={176} y2={84} color={INK} />
            {sends.map((y) => (
                <Arrow key={y} x1={c} y1={y} x2={s} y2={y + 50} color={INK} />
            ))}
            {sends.map((y) => (
                <Arrow key={y} x1={s} y1={y + 50} x2={c} y2={y + 100} color={INK} />
            ))}
            <T x={180} y={41} size={10.5} halo>
                ack_seq=100
            </T>
            <T x={112} y={66} size={10.5} halo>
                seq=100
            </T>
            <T x={184} y={90} a="start" size={10.5}>
                丢失
            </T>
            {sends.map((y, i) => (
                <T key={y} x={112} y={y + 13} size={10.5} halo>
                    seq={(i + 2) * 100}
                </T>
            ))}
            {sends.map((y) => (
                <T key={y} x={120} y={y + 92} size={10.5} halo>
                    ack_seq=100
                </T>
            ))}
            {['t₀', 't₁', 't₂', 't₃', 't₄'].map((t, i) => (
                <T key={t} x={c - 10} y={[64, 190, 216, 242, 268][i]} a="end">
                    {t}
                </T>
            ))}
            <path d={`M${c - 4} 264h8`} stroke="var(--text-muted)" strokeWidth={1.4} strokeLinecap="round" />
            <T x={c + 12} y={268} a="start" size={10.5} muted>
                seq=100 的报文段超时
            </T>
        </Fig>
    );
};

/* 6.02 局域网里的主机 H、本地域名服务器和路由器，路由器通向 Internet 上的四台服务器 */
const Dns = () => {
    const servers = ['根域名服务器', 'com 顶级域名服务器', 'abc.com 域名服务器', 'www.abc.com'];
    return (
        <Fig h={196} label="局域网里有主机 H、本地域名服务器和路由器。路由器连到 Internet，那里有根域名服务器、com 顶级域名服务器、abc.com 域名服务器和 www.abc.com">
            <Wire d="M44 62V112M128 62V112M86 112V142" />
            <Wire d={zigzag(141, 62, 196, 62)} />
            <path d="M14 112H176" stroke={WIRE} strokeWidth={3} strokeLinecap="round" />
            <rect x={196} y={10} width={158} height={178} rx={24} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="3 3" />
            <Server x={44} y={60} />
            <Router x={128} y={62} />
            <Host x={86} y={152} />
            <T x={44} y={24}>
                本地域名
            </T>
            <T x={44} y={38}>
                服务器
            </T>
            <T x={128} y={38}>
                路由器
            </T>
            <T x={14} y={130} a="start" muted>
                局域网
            </T>
            <T x={104} y={156} a="start">
                H
            </T>
            <T x={275} y={30} muted>
                Internet
            </T>
            {servers.map((name, i) => (
                <React.Fragment key={name}>
                    <Server x={218} y={58 + i * 36} />
                    <T x={234} y={62 + i * 36} a="start" size={10.5}>
                        {name}
                    </T>
                </React.Fragment>
            ))}
        </Fig>
    );
};

const figures: Record<FigId, React.FC> = {
    timing: Timing,
    domains: Domains,
    switch: SwitchPorts,
    hop: Hop,
    header: Header,
    lans: Lans,
    devices: Devices,
    campus: Campus,
    retransmit: Retransmit,
    dns: Dns,
};

export const Figure: React.FC<{ id: FigId }> = ({ id }) => {
    const F = figures[id];
    return <F />;
};
