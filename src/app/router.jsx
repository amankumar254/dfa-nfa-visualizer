/**
 * Page routing (plan section 4.2).
 *
 * HashRouter keeps every route working on any static host (GitHub Pages, a USB stick, file
 * previews) without server rewrite rules. URLs look like  /#/visualizer.
 */
import { HashRouter, Route, Routes } from 'react-router-dom';
import AppShell from '../components/layout/AppShell.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import VisualizerPage from '../pages/VisualizerPage.jsx';
import BuilderPage from '../pages/BuilderPage.jsx';
import ExamplesPage from '../pages/ExamplesPage.jsx';
import TheoryPage from '../pages/TheoryPage.jsx';
import HelpPage from '../pages/HelpPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="visualizer" element={<VisualizerPage />} />
          <Route path="builder" element={<BuilderPage />} />
          <Route path="examples" element={<ExamplesPage />} />
          <Route path="examples/:exampleId" element={<ExamplesPage />} />
          <Route path="theory" element={<TheoryPage />} />
          <Route path="help" element={<HelpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
