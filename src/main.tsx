import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// 明暗跟随系统，系统切换时页面跟着换
try {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', mq.matches);
    apply();
    mq.addEventListener('change', apply);
} catch {
    /* 旧浏览器保持浅色 */
}

createRoot(document.getElementById('root')!).render(<App />);
