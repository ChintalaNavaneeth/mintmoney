const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const APP_ID = '3318b76c-31a4-47f2-959c-662369677332'; // I'll search for a pending one first

async function testUpdate() {
    console.log('Fetching a pending application...');
    const { data: apps, error: fError } = await supabase
        .from('applications')
        .select('id, gig_id')
        .eq('status', 'pending')
        .limit(1);

    if (fError || !apps || apps.length === 0) {
        console.error('No pending applications found or error:', fError);
        return;
    }

    const app = apps[0];
    console.log(`Found app ${app.id}. Updating to 'accepted'...`);

    const { error: uError } = await supabase
        .from('applications')
        .update({ status: 'accepted' })
        .eq('id', app.id);

    if (uError) {
        console.error('Error updating application:', uError);
    } else {
        console.log('Application updated successfully via Service Role!');
    }
}

testUpdate();
