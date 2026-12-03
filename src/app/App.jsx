/** Main application composition: providers wrapped around the router. */
import ThemeProvider from './providers/ThemeProvider.jsx';
import AutomatonProvider from './providers/AutomatonProvider.jsx';
import AppRouter from './router.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <AutomatonProvider>
        <AppRouter />
      </AutomatonProvider>
    </ThemeProvider>
  );
}
