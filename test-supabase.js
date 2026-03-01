const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("URL:", supabaseUrl);
console.log("Service Key defined:", !!supabaseServiceKey);

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function test() {
    console.log("Testing 'User' table access...");
    const { data: uData, error: uError } = await supabase.from('User').select('*').limit(1);
    if (uError) {
        console.error("User initial check error:", uError.message);
    } else {
        console.log("User table access confirmed.");
    }

    const testEmail = "test-" + Date.now() + "@example.com";
    const testId = "test-uuid-" + Date.now();

    console.log(`Attempting to insert test user: ${testEmail}...`);
    const { data: insertData, error: insertError } = await supabase
        .from('User')
        .insert({
            id: testId,
            email: testEmail,
            password: "test-password",
            updatedAt: new Date().toISOString()
        })
        .select()
        .single();

    if (insertError) {
        console.error("Insert error:", insertError.message);
        console.error("Error Details:", insertError);
    } else {
        console.log("Insert success! New user ID:", insertData.id);

        // Cleanup
        console.log("Cleaning up test user...");
        const { error: delError } = await supabase.from('User').delete().eq('id', testId);
        if (delError) {
            console.error("Cleanup error:", delError.message);
        } else {
            console.log("Cleanup success.");
        }
    }
}

test();
