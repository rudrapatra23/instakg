import { createClient } from '@supabase/supabase-js';

declare global {
  interface Window {
    __env__?: {
      SUPABASE_URL?: string;
      SUPABASE_KEY?: string;
      BUN_PUBLIC_API_URL?: string;
    };
  }
}

const supabaseUrl =
  (typeof window !== 'undefined' && window.__env__?.SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.BUN_PUBLIC_SUPABASE_URL) ||
  "https://ceuzpqacyzewcjasrpql.supabase.co";

const supabasePublishableKey =
  (typeof window !== 'undefined' && window.__env__?.SUPABASE_KEY) ||
  (typeof process !== 'undefined' && process.env?.BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
  "sb_publishable_8N_GWzi3P_cnyFcaRySqHw_jSyVNZeS";

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
