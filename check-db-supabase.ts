import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
    const { data: users, error: userError } = await supabase.from('User').select('*');
    if (userError) throw userError;

    for (const user of users) {
        console.log(`User: ${user.email}`);
        const { data: accounts } = await supabase.from('Account').select('*').eq('userId', user.id);
        if (accounts && accounts.length > 0) {
            console.log(`  Accounts: ${accounts.map(a => a.provider).join(', ')}`);
            for (const acc of accounts) {
                console.log(`    - ${acc.provider}: hasToken=${!!acc.access_token}`);
            }
        } else {
            console.log(`  Accounts: None`);
        }
    }
}

main().catch(console.error);
