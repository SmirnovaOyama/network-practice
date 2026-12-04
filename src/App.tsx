import { chapters } from './data/questions';
import { useRoute } from './lib/router';
import { ChapterPage } from './pages/ChapterPage';
import { Done } from './pages/Done';
import { Home } from './pages/Home';
import { Learn, LearnChapter } from './pages/Learn';
import { Practice } from './pages/Practice';
import { Export, ImportLink, Scan } from './pages/Transfer';

export default function App() {
    const [page, a, b] = useRoute().split('/');
    if (page === 'c' && chapters[Number(a) - 1]) return <ChapterPage no={Number(a)} />;
    if (page === 'learn') return chapters[Number(a) - 1] ? <LearnChapter no={Number(a)} /> : <Learn />;
    if (page === 'p' && a && b) return <Practice set={a} id={b} />;
    if (page === 'done' && a) return <Done set={a} />;
    if (page === 'export') return <Export />;
    if (page === 'scan') return <Scan />;
    if (page === 'import' && a) return <ImportLink code={a} />;
    return <Home />;
}
