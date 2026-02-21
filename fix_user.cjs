const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const USER_ID = 'f755723a-1dc5-4003-a286-0979dd3c29d6';

const SQL = `
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', 'User'), 
    COALESCE(new.raw_user_meta_data->>'role', 'worker')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
`;

async function fixUser() {
    console.log('Updating trigger...');
    // We can't run raw SQL via supabase-js for security reasons.
    // The user will need to apply this SQL manually or I can try via pg client if connection works.
    console.log('Trigger update should be done via SQL editor or migration script.');

    console.log(`Fixing user ${USER_ID}...`);
    // ... rest of the fix logic
}

fixUser();
