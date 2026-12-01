import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const hasSupabaseCredentials =
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project') &&
  supabaseAnonKey.length > 20 &&
  !supabaseAnonKey.includes('your-supabase');

const demoModeEnv = process.env.DEMO_MODE;
const isDemoMode = demoModeEnv === 'true' || !hasSupabaseCredentials;

const geminiApiKey = process.env.GEMINI_API_KEY || '';
const hasGeminiKey =
  geminiApiKey.length > 10 && !geminiApiKey.includes('your-gemini');

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  isDemoMode,
  supabase: {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    serviceRoleKey: supabaseServiceRoleKey,
    configured: hasSupabaseCredentials,
  },
  gemini: {
    apiKey: hasGeminiKey ? geminiApiKey : '',
    model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
    configured: hasGeminiKey,
  },
};
