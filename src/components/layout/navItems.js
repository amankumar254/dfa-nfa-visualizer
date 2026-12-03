import { BookOpen, CircleHelp, FlaskConical, House, Library, Wrench } from 'lucide-react';

/** Sidebar entries (plan section 4.1). `title` is shown in the top bar breadcrumb. */
export const NAV_ITEMS = [
  { to: '/', label: 'Overview', title: 'Overview', icon: House, end: true },
  { to: '/visualizer', label: 'Visualizer', title: 'Visualizer', icon: FlaskConical },
  { to: '/builder', label: 'Automaton Builder', title: 'Automaton Builder', icon: Wrench },
  { to: '/examples', label: 'Examples', title: 'Examples', icon: Library },
  { to: '/theory', label: 'Theory Guide', title: 'Theory Guide', icon: BookOpen },
  { to: '/help', label: 'About / Help', title: 'Help', icon: CircleHelp },
];
