import type { NoteChapter } from '../types';
import ip from './ch4a';
import rest from './ch4b';

/** 第 4 章内容最多，4.1 和其余各节分在两个文件里 */
const ch4: NoteChapter = {
    no: 4,
    title: '网络层',
    topics: 'IP 地址与 CIDR、ARP、IP 首部与分片、转发、ICMP、DHCP、IPv6、RIP/OSPF/BGP、NAT',
    sections: [ip, ...rest],
};

export default ch4;
