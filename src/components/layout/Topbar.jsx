import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CircleHelp, Menu } from 'lucide-react';
import ThemeToggle from '../theme/ThemeToggle.jsx';
import IconButton from '../common/IconButton.jsx';
import { NAV_ITEMS } from './navItems.js';

/** Resolves the page title for the current route, including /examples/:id. */
function titleFor(pathname) {
  const match = NAV_ITEMS.filter((n) => !n.end && pathname.startsWith(n.to)).sort(
    (a, b) => b.to.length - a.to.length
  )[0];
  if (pathname === '/') return 'Overview';
  return match ? match.title : 'Not found';
}

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const title = titleFor(pathname);

  return (
    <header className="themed sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation"
        aria-controls="app-sidebar"
        className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-ink hover:bg-muted lg:hidden"
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-sm">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link to="/" className="text-ink-2 hover:text-ink">
              Automata Lab
            </Link>
          </li>
          <li aria-hidden="true" className="text-ink-2">
            /
          </li>
          <li aria-current="page" className="truncate font-bold text-ink">
            {title}
          </li>
        </ol>
      </nav>

      <div className="flex items-center gap-2">
        <IconButton
          icon={CircleHelp}
          label="Help and shortcuts"
          onClick={() => navigate('/help')}
        />
        <ThemeToggle />
      </div>
    </header>
  );
}
