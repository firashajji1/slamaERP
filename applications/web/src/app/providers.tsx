import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from '../features/authentification/auth-context';

const queryClient = new QueryClient();

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
