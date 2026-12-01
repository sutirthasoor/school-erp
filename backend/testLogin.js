const bcrypt = require('bcryptjs');
const { getSupabase } = require('./config/supabase');
require('dotenv').config();

(async () => {
  console.log('--- TEST 1: Query via Supabase ---');
  const supabase = getSupabase();

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', 'teacher@school.com')
    .single();

  console.log('error:', error);
  console.log('user found:', !!user);
  if (user) {
    console.log('  id:', user.id);
    console.log('  email:', user.email);
    console.log('  role:', user.role);
    console.log('  hash:', user.password_hash);
    console.log('  hash length:', user.password_hash?.length);
    console.log('  hash prefix:', user.password_hash?.slice(0, 7));
  }

  if (!user) {
    console.log('\n❌ STOP: Supabase query returned no user.');
    console.log('   This is why login fails — the login route also gets null.');
    process.exit(0);
  }

  console.log('\n--- TEST 2: bcrypt.compare with "Teacher@123" ---');
  const isMatch = await bcrypt.compare('Teacher@123', user.password_hash);
  console.log('match:', isMatch);

  console.log('\n--- TEST 3: Fresh hash sanity check ---');
  const freshHash = await bcrypt.hash('Teacher@123', 10);
  const freshMatch = await bcrypt.compare('Teacher@123', freshHash);
  console.log('fresh hash matches itself:', freshMatch);
  console.log('fresh hash sample:', freshHash);

  process.exit(0);
})();