import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseKey = publicAnonKey;

export const PIN_SUFFIX = '@pin';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const getServerUrl = (path: string) => {
  return `https://${projectId}.supabase.co/functions/v1/make-server-856894cd${path}`;
};

export const getAuthHeaders = (token?: string) => {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token || publicAnonKey}`,
  };
};
