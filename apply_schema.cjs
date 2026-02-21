const { Client } = require('pg');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const sqlFile = process.argv[2] || './supabase/full_schema.sql';
const sql = fs.readFileSync(sqlFile, 'utf8');

async function applySchema() {
    // Extracting credentials from connection string or using explicit ones
    const client = new Client({
        connectionString: process.env.DATABASE_URL + "?sslmode=require",
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log(`Connected to remote database. Applying ${sqlFile}...`);

        await client.query(sql);
        console.log('SQL applied successfully');
    } catch (err) {
        console.error('Error applying SQL:', err);
    } finally {
        await client.end();
    }
}

applySchema();
