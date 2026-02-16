const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
    console.log("Testing connection to:", process.env.DATABASE_URL.replace(/:[^@]*@/, ":****@"));
    try {
        await client.connect();
        console.log("Connection successful!");
        const res = await client.query('SELECT NOW()');
        console.log("Query result:", res.rows[0]);
        await client.end();
    } catch (err) {
        console.error("Connection failed:", err.message);
        if (err.stack) console.error(err.stack);
    }
}

testConnection();
