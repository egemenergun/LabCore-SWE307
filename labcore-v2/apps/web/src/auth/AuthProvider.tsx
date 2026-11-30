/** Owner: Emin İbrahimoğlu (Frontend) */
import { createContext, use, useCallback, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { LoginInput, Role, UserDTO } from '@labcore/shared';
import { ApiError, apiFetch } from '../api/client';

interface AuthContextValue {
  user: UserDTO | null;
  isLoading: boolean;
  /** Set when /auth/me failed for a reason other than "not signed in". */
  error: unknown;
  login: (input: LoginInput) => Promise<UserDTO>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return (await apiFetch<{ user: UserDTO }>('/auth/me')).user;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    retry: false,
    staleTime: 5 * 60_000,
  });
  const user = me.data ?? null;

  const login = useCallback(
    async (input: LoginInput) => {
      const res = await apiFetch<{ user: UserDTO }>('/auth/login', { method: 'POST', body: input });
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
      qc.setQueryData(['me'], res.user);
      return res.user;
    },
    [qc],
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch<void>('/auth/logout', { method: 'POST' });
    } finally {
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
      qc.setQueryData(['me'], null);
    }
  }, [qc]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: me.isPending,
      error: me.error,
      login,
      logout,
      hasRole: (...roles) => !!user && roles.includes(user.role),
    }),
    [user, me.isPending, me.error, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** The signed-in user; only call below <ProtectedRoute>. */
export function useCurrentUser(): UserDTO {
  const { user } = useAuth();
  if (!user) throw new Error('useCurrentUser requires an authenticated user');
  return user;
}
