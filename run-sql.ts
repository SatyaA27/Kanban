import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL!
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // need this if we want to run raw sql or we can just send the SQL manually to the user

// actually, we can't run raw SQL from the JS client easily without a stored procedure 
// or the user running it in their dashboard.
