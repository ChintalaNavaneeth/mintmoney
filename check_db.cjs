const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkGigs() {
    console.log('--- AUTH USERS ---');
    const { data: { users }, error: uError } = await supabase.auth.admin.listUsers();
    if (uError) console.error('Auth Error:', uError);
    else users.forEach(u => console.log(`USER: ${u.id} | ${u.email} | ${JSON.stringify(u.user_metadata)}`));

    const { data: gigs } = await supabase.from('gigs').select('id, title, status, city, provider_id');
    console.log('--- GIGS ---');
    (gigs || []).forEach(g => console.log(`GIG: ${g.id} | ${g.title} | ${g.status} | PROVIDER: ${g.provider_id}`));

    const { data: apps } = await supabase.from('applications').select('id, gig_id, worker_id, status');
    console.log('\n--- APPLICATIONS ---');
    (apps || []).forEach(a => console.log(`APP: ${a.id} | GIG: ${a.gig_id} | WORKER: ${a.worker_id} | ${a.status}`));

    const { data: profiles } = await supabase.from('profiles').select('id, full_name, role, city, verification_status');
    console.log('\n--- PROFILES ---');
    (profiles || []).forEach(p => console.log(`PROF: ${p.id} | ${p.full_name} | ${p.role} | ${p.city} | ${p.verification_status}`));
}

checkGigs();
