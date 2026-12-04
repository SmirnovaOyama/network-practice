# 计算机网络习题

《计算机网络》第 8 版课件第 1 至 6 章的 89 道习题，按章练习。选择题选完就判，问答题看答案后自评，没答对的进错题。

Vite + React + TypeScript + Tailwind 4。视觉用 journal.mahiro.uk 的设计系统（`src/styles/oyama-tokens.css`），图标也是同一套。

- 题目在 `src/data/chapters/`，一章一个文件，题号、出处和课件页码与原 PDF 一致
- 十幅题图在 `src/components/figures.tsx`，按设计系统重画成 SVG
- 做题记录保存在浏览器 localStorage（键 `network-review.v1`）
- 换设备时用二维码带走记录：首页「导出」出一张二维码，另一台设备用系统相机扫，或在本站「导入」里用摄像头扫。89 道题的记录压成 31 个字符（`src/lib/transfer.ts`）

本地运行：`npm install && npm run dev`

部署到 Cloudflare Workers：`npm run deploy`。要绑自定义域名，就在项目根目录放一个 `.domain` 文件，一行一个域名；这个文件不进仓库，没有它就只发布到 workers.dev。
