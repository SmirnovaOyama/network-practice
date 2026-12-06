import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { questions } from '../data/questions';
import { go } from '../lib/router';
import { importStates, useSaved } from '../lib/store';
import { decode, encode, linkFor, statesFrom } from '../lib/transfer';
import { Icon, TopBar } from '../components/ui';

/** 导出：一张二维码，里面是到现在为止的做题记录 */
export const Export: React.FC = () => {
    const saved = useSaved();
    const done = questions.filter((x) => saved.q[x.id]).length;
    return (
        <>
            <TopBar title="导出" onBack={() => go('')} />
            <main className="ui-text page-column fade-in flex flex-col items-center pt-8 pb-16 text-center">
                {/* 二维码始终是白底深色，深色模式下也一样，扫码的一方才认得出 */}
                <div className="qr-panel">
                    <QRCodeSVG value={linkFor(encode(saved))} size={232} level="M" bgColor="#ffffff" fgColor="#1a1714" marginSize={0} />
                </div>
                <p className="text-sm font-medium mt-6">{done} 题的记录</p>
                <p className="text-xs text-muted mt-1">在另一台设备上用相机或本站的「导入」扫描。</p>
            </main>
        </>
    );
};

type ScanState = { step: 'starting' } | { step: 'scanning'; stray?: boolean } | { step: 'blocked' } | { step: 'done'; count: number };

/** 导入：打开摄像头一直扫，扫到本站的二维码就收下 */
export const Scan: React.FC = () => {
    const video = React.useRef<HTMLVideoElement>(null);
    const [state, setState] = React.useState<ScanState>({ step: 'starting' });

    React.useEffect(() => {
        let stopped = false;
        let stream: MediaStream | undefined;
        let timer: number | undefined;
        const stop = () => {
            stopped = true;
            clearTimeout(timer);
            stream?.getTracks().forEach((t) => t.stop());
        };

        (async () => {
            try {
                const [{ default: jsQR }, media] = await Promise.all([
                    import('jsqr'),
                    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }),
                ]);
                stream = media;
                const el = video.current;
                if (stopped || !el) return stop();
                el.srcObject = media;
                await el.play();
                setState({ step: 'scanning' });

                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
                const tick = () => {
                    if (stopped) return;
                    const { videoWidth: w, videoHeight: h } = el;
                    if (w && h) {
                        // 画面缩到长边 640 再认，够认出二维码，手机上也不卡
                        const k = Math.min(1, 640 / Math.max(w, h));
                        canvas.width = Math.round(w * k);
                        canvas.height = Math.round(h * k);
                        ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
                        const found = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, {
                            inversionAttempts: 'dontInvert',
                        });
                        const states = found && statesFrom(found.data);
                        if (states) {
                            importStates(states);
                            stop();
                            setState({ step: 'done', count: Object.keys(states).length });
                            return;
                        }
                        if (found) setState({ step: 'scanning', stray: true });
                    }
                    timer = window.setTimeout(tick, 120);
                };
                tick();
            } catch {
                if (!stopped) setState({ step: 'blocked' });
                stop();
            }
        })();
        return stop;
    }, []);

    return (
        <>
            <TopBar title="导入" onBack={() => go('')} />
            <main className="ui-text page-column fade-in flex flex-col items-center pt-8 pb-16 text-center">
                {state.step === 'done' ? (
                    <>
                        <span className="tone-right stroke-draw mt-10">
                            <Icon.check size={56} />
                        </span>
                        <p className="text-sm font-medium mt-4">已导入 {state.count} 题的记录</p>
                        <button className="btn-primary btn-lg mt-8" onClick={() => go('')}>
                            完成
                        </button>
                    </>
                ) : state.step === 'blocked' ? (
                    <p className="text-sm mt-10 max-w-[22rem]">
                        <span className="tone-danger">无法使用摄像头。</span>
                        可以在浏览器的网站设置里允许摄像头，或用系统相机直接扫描二维码。
                    </p>
                ) : (
                    <>
                        <video ref={video} className="scan-view" playsInline muted aria-label="摄像头画面" />
                        <p className={`text-sm mt-6 ${state.step === 'scanning' && state.stray ? 'tone-danger' : ''}`}>
                            {state.step === 'starting' ? '正在打开摄像头…' : state.stray ? '这不是本站的记录二维码' : '对准另一台设备上的二维码'}
                        </p>
                    </>
                )}
            </main>
        </>
    );
};

/** 用系统相机扫码后打开的地址：先问一句再导入 */
export const ImportLink: React.FC<{ code: string }> = ({ code }) => {
    const states = decode(code);
    const count = states ? Object.keys(states).length : 0;
    return (
        <>
            <TopBar title="导入" onBack={() => go('', true)} />
            <main className="ui-text page-column fade-in flex flex-col items-center pt-16 pb-16 text-center">
                {states && count > 0 ? (
                    <>
                        <p className="text-xl leading-7 font-semibold tracking-[-0.015em]">导入 {count} 题的记录？</p>
                        <p className="text-xs text-muted mt-2">同一道题以导入的记录为准。</p>
                        <div className="flex gap-2 mt-8">
                            <button className="btn-secondary btn-lg" onClick={() => go('', true)}>
                                取消
                            </button>
                            <button
                                className="btn-primary btn-lg"
                                onClick={() => {
                                    importStates(states);
                                    go('', true);
                                }}
                            >
                                导入
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="text-sm">这个二维码里没有可以导入的记录。</p>
                        <button className="btn-secondary btn-lg mt-8" onClick={() => go('', true)}>
                            返回
                        </button>
                    </>
                )}
            </main>
        </>
    );
};
