import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
    const userId = "552ea22c-9b62-4dbe-9f59-b35ab2fa957e"; // From logs
    const account = {
        userId: userId,
        type: "oauth",
        provider: "google-data",
        providerAccountId: "1234567890",
        access_token: "test_token",
    };

    console.log("Attempting to insert account into Supabase...");
    const { data, error } = await supabase.from("Account").insert(account).select();

    if (error) {
        console.error("Supabase Error:", error);
    } else {
        console.log("Success:", data);
    }
}

main().catch(console.error);
