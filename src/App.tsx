import { AppProviders } from '@/app/providers/AppProviders';
import { AppErrorBoundary } from '@/app/providers/AppErrorBoundary';
import { AppRouter } from '@/app/router/AppRouter';

export default function App() {
  return (
    <AppProviders>
      <AppErrorBoundary>
        <AppRouter />
      </AppErrorBoundary>
    </AppProviders>
  );
}
