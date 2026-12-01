// Creates the ONE platform super admin. Usage: SUPER_ADMIN_EMAIL=.. SUPER_ADMIN_PASSWORD=.. node scripts/seedSuperAdmin.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getRawSupabase } = require('../config/supabase');

(async () => {
  const email = process.env.SUPER_ADMIN_EMAIL || 'superadmin@school.com';
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!password || password.length < 8) { console.error('Set SUPER_ADMIN_PASSWORD (min 8 chars)'); process.exit(1); }
  const db = getRawSupabase();
  const { data: existing } = await db.from('users').select('id,email').eq('role', 'super_admin').maybeSingle();
  if (existing) { console.log(`Super admin already exists: ${existing.email}`); process.exit(0); }
  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await db.from('users').insert([{ email, password_hash, name: 'Super Admin', role: 'super_admin', school_id: null }]);
  if (error) { console.error(error.message); process.exit(1); }
  console.log(`✅ Super admin created: ${email}`);
  process.exit(0);
})();
