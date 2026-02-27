import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";
import { Adapter } from "next-auth/adapters";

export function HybridAdapter(): Adapter {
    const baseAdapter = PrismaAdapter(prisma);

    return {
        ...baseAdapter,
        async createUser(user) {
            try {
                return await baseAdapter.createUser!(user);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for createUser, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const userToInsert = {
                        ...user,
                        id: crypto.randomUUID()
                    };

                    const { data, error: sdkError } = await supabase
                        .from("User")
                        .insert(userToInsert)
                        .select()
                        .single();

                    if (sdkError) throw sdkError;
                    return data as any;
                }
                throw error;
            }
        },
        async getUser(id) {
            try {
                const fs = require('fs');
                fs.appendFileSync(process.cwd() + '/auth-debug.txt', `[${new Date().toISOString()}] ADAPTER getUser: id=${id}\n`);
            } catch (e) { }
            try {
                return await baseAdapter.getUser!(id);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for getUser, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const { data, error: sdkError } = await supabase
                        .from("User")
                        .select("*")
                        .eq("id", id)
                        .single();

                    if (sdkError && sdkError.code !== 'PGRST116') throw sdkError;
                    return data as any;
                }
                throw error;
            }
        },
        async getUserByEmail(email) {
            try {
                const fs = require('fs');
                fs.appendFileSync(process.cwd() + '/auth-debug.txt', `[${new Date().toISOString()}] ADAPTER getUserByEmail: email=${email}\n`);
            } catch (e) { }
            try {
                return await baseAdapter.getUserByEmail!(email);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for getUserByEmail, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const { data, error: sdkError } = await supabase
                        .from("User")
                        .select("*")
                        .eq("email", email)
                        .single();

                    if (sdkError && sdkError.code !== 'PGRST116') throw sdkError;
                    return data as any;
                }
                throw error;
            }
        },
        async getUserByAccount(provider_providerAccountId) {
            try {
                const fs = require('fs');
                fs.appendFileSync(process.cwd() + '/auth-debug.txt', `[${new Date().toISOString()}] ADAPTER getUserByAccount: provider=${provider_providerAccountId.provider}\n`);
            } catch (e) { }
            try {
                return await baseAdapter.getUserByAccount!(provider_providerAccountId);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for getUserByAccount, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const { data, error: sdkError } = await supabase
                        .from("Account")
                        .select("user:User(*)")
                        .eq("provider", provider_providerAccountId.provider)
                        .eq("providerAccountId", provider_providerAccountId.providerAccountId)
                        .single();

                    if (sdkError && sdkError.code !== 'PGRST116') throw sdkError;
                    return data?.user as any;
                }
                throw error;
            }
        },
        async linkAccount(account) {
            try {
                const fs = require('fs');
                fs.appendFileSync(process.cwd() + '/auth-debug.txt', `[${new Date().toISOString()}] ADAPTER linkAccount: provider=${account.provider} userId=${account.userId}\n`);
            } catch (e) { }
            try {
                return await baseAdapter.linkAccount!(account);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for linkAccount, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    // Supabase requires an ID if Prisma's client-side cuid() isn't running
                    const accountToInsert = {
                        ...account,
                        id: account.id || crypto.randomUUID()
                    };

                    const { error: sdkError } = await supabase
                        .from("Account")
                        .insert(accountToInsert);

                    if (sdkError) throw sdkError;
                    return accountToInsert as any;
                }
                throw error;
            }
        },
        async createSession(session) {
            try {
                return await baseAdapter.createSession!(session);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for createSession, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const sessionToInsert = {
                        ...session,
                        id: crypto.randomUUID()
                    };

                    const { data, error: sdkError } = await supabase
                        .from("Session")
                        .insert(sessionToInsert)
                        .select()
                        .single();

                    if (sdkError) throw sdkError;
                    return data as any;
                }
                throw error;
            }
        },
        async getSessionAndUser(sessionToken) {
            try {
                return await baseAdapter.getSessionAndUser!(sessionToken);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for getSessionAndUser, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const { data: sessionData, error: sessionError } = await supabase
                        .from("Session")
                        .select("*, user:User(*)")
                        .eq("sessionToken", sessionToken)
                        .single();

                    if (sessionError || !sessionData) return null;

                    const { user, ...session } = sessionData;
                    return { session, user } as any;
                }
                throw error;
            }
        },
        async updateSession(session) {
            try {
                return await baseAdapter.updateSession!(session);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for updateSession, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    const { data, error: sdkError } = await supabase
                        .from("Session")
                        .update(session)
                        .eq("sessionToken", session.sessionToken)
                        .select()
                        .single();

                    if (sdkError) throw sdkError;
                    return data as any;
                }
                throw error;
            }
        },
        async deleteSession(sessionToken) {
            try {
                return await baseAdapter.deleteSession!(sessionToken);
            } catch (error: any) {
                if (error.code === 'P1001' || error.message?.includes('Can\'t reach database server')) {
                    console.warn("[Hybrid Adapter] Prisma failed for deleteSession, trying Supabase fallback...");
                    const supabase = getSupabaseAdmin();
                    if (!supabase) throw error;

                    await supabase.from("Session").delete().eq("sessionToken", sessionToken);
                    return null;
                }
                throw error;
            }
        }
    };
}
