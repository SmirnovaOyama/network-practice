import React from 'react';

type IconProps = { size?: number; className?: string };

const stroke = (size: number, className: string | undefined, d: string) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
    >
        <path d={d} pathLength={1} />
    </svg>
);

export const Icon = {
    back: ({ size = 22, className }: IconProps) => stroke(size, className, 'M19 12H5m6-6-6 6 6 6'),
    chevron: ({ size = 18, className }: IconProps) => stroke(size, className, 'm9 6 6 6-6 6'),
    /* 勾是两条直边成直角 */
    check: ({ size = 18, className }: IconProps) => stroke(size, className, 'M5 12.5 9.5 17 19 7.5'),
    cross: ({ size = 18, className }: IconProps) => stroke(size, className, 'M6.5 6.5l11 11M17.5 6.5l-11 11'),
};

/** 顶栏：贴在页面顶上，内容滚到它下面时多一条发丝线 */
export const TopBar: React.FC<{ title: React.ReactNode; onBack: () => void; trail?: React.ReactNode; children?: React.ReactNode }> = ({
    title,
    onBack,
    trail,
    children,
}) => {
    const [marker, setMarker] = React.useState<HTMLDivElement | null>(null);
    const [scrolled, setScrolled] = React.useState(false);
    React.useEffect(() => {
        if (!marker || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting));
        io.observe(marker);
        return () => io.disconnect();
    }, [marker]);
    return (
        <>
            <div ref={setMarker} aria-hidden="true" className="h-0" />
            <header className="bar bar-top sticky top-0 z-20 pt-[env(safe-area-inset-top,0px)]" data-scrolled={scrolled || undefined}>
                <div className="page-column flex items-center gap-3 pt-3 pb-3">
                    {/* 按钮只有箭头和标题那么宽，悬停的底色不会拉满整条顶栏 */}
                    <div className="min-w-0 flex-1">
                        <button
                            onClick={onBack}
                            className="flex min-w-0 max-w-full items-center gap-2.5 -ml-2 px-2 py-1.5 rounded-[var(--radius-md)] text-start transition-colors hover:bg-[var(--surface-hover)]"
                        >
                            <Icon.back className="text-muted shrink-0" />
                            <span className="min-w-0 truncate text-xl leading-7 font-semibold tracking-[-0.015em]">{title}</span>
                            <span className="sr-only">，返回</span>
                        </button>
                    </div>
                    {trail && <div className="shrink-0 text-xs text-muted tabular">{trail}</div>}
                </div>
                {children}
            </header>
        </>
    );
};

export const Progress: React.FC<{ value: number; className?: string }> = ({ value, className = '' }) => (
    <div className={`progress-track ${className}`} role="presentation">
        <div className="progress-fill" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
);

/** 一行可点的条目：标题、一行说明、右边的状态和箭头 */
export const Row: React.FC<{ onClick: () => void; title: React.ReactNode; detail?: React.ReactNode; trail?: React.ReactNode }> = ({
    onClick,
    title,
    detail,
    trail,
}) => (
    <button onClick={onClick} className="row-button row-bleed">
        <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{title}</span>
            {detail && <span className="block text-xs text-muted mt-0.5">{detail}</span>}
        </span>
        {trail && <span className="shrink-0 text-xs text-muted tabular">{trail}</span>}
        <Icon.chevron className="text-[var(--text-disabled)] shrink-0" />
    </button>
);
