import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const getSupabaseAdmin = () => {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceKey) {
        console.warn("[Supabase Lib] SUPABASE_SERVICE_ROLE_KEY is missing from process.env");
        return null;
    }

    try {
        // Simple JWT decode to verify role
        const base64Payload = serviceKey.split('.')[1];
        const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString());
        console.log(`[Supabase Lib] Using key with role: ${payload.role}`);

        if (payload.role !== 'service_role') {
            console.error(`[Supabase Lib] CRITICAL: Key role is '${payload.role}', but Service Role is required for fallback.`);
        }
    } catch (e) {
        console.warn("[Supabase Lib] Could not decode Service Role Key JWT.");
    }

    return createClient(supabaseUrl, serviceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });
};
