import { useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useSession } from '@clerk/clerk-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Возвращает клиент Supabase, который на каждый запрос подставляет свежий
 * JWT-токен текущей сессии Clerk. Это официальный способ связки Clerk и
 * Supabase без JWT-шаблонов (Third Party Auth): Supabase проверяет подпись
 * токена Clerk напрямую, а RLS-политики сравнивают auth.jwt()->>'sub'
 * с user_id в таблицах.
 */
export function useSupabaseClient() {
  const { session } = useSession();

  return useMemo(() => {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        'Не заданы VITE_SUPABASE_URL и/или VITE_SUPABASE_ANON_KEY в .env.local'
      );
    }

    return createClient(supabaseUrl, supabaseAnonKey, {
      async accessToken() {
        return (await session?.getToken()) ?? null;
      },
    });
    // session меняется при входе/выходе — пересоздаём клиент, чтобы токен
    // всегда брался из актуальной сессии
  }, [session]);
}
