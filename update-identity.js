const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase credentials in .env.local");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function updateIdentity() {
    console.log("🚀 Starting Identity Refinement...");

    // Update 'krithikmk4531' to 'krithikmk'
    const { data, error } = await supabase
        .from('User')
        .update({ name: 'krithikmk' })
        .ilike('email', 'krithikmk4531%') // Targeting the specific user
        .select();

    if (error) {
        console.error("❌ Failed to update identity:", error);
        return;
    }

    if (data && data.length > 0) {
        console.log(`✅ Identity successfully updated for: ${data[0].email}`);
        console.log(`✨ New display name: ${data[0].name}`);
    } else {
        console.log("ℹ️ No matching user found or identity already updated.");
    }
}

updateIdentity();
