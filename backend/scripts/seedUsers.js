const bcrypt = require('bcryptjs');
const { getRawSupabase: getSupabase } = require('../config/supabase');
require('dotenv').config();

const users = [
  { email: 'admin@school.com',      password: 'Admin@123',   role: 'admin',       name: 'Admin User'   },
  { email: 'teacher@school.com',    password: 'Teacher@123', role: 'teacher',     name: 'Teacher User' },
  { email: 'parent@school.com',     password: 'Parent@123',  role: 'parent',      name: 'Parent User'  },
  { email: 'student@school.com',    password: 'Student@123', role: 'student',     name: 'Student User' },
  { email: 'accountant@school.com', password: 'Account@123', role: 'accountant',  name: 'Accountant'   },
  { email: 'office@school.com',     password: 'Office@123',  role: 'office',      name: 'Office User'  },
];

(async () => {
  const supabase = getSupabase();

  // Demo users live in the Default School (created by sql/001_multi_school.sql). Super admin: scripts/seedSuperAdmin.js
  const { data: school } = await supabase.from('schools').select('id').eq('slug', 'default-school').single();
  if (!school) { console.error('Run sql/001_multi_school.sql first'); process.exit(1); }

  for (const u of users) {
    // Check if user already exists
    const { data: existing } = await supabase
      .from('users')
      .select('email')
      .eq('email', u.email)
      .maybeSingle();

    if (existing) {
      console.log(`⏭  Skipping ${u.email} (already exists)`);
      continue;
    }

    // Hash password (same way authController.js does)
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(u.password, salt);

    // Insert user
    const { error } = await supabase
      .from('users')
      .insert([{
        email: u.email,
        password_hash,
        name: u.name,
        role: u.role,
        school_id: school.id,
      }]);

    if (error) {
      console.error(`❌ ${u.email}:`, error.message);
    } else {
      console.log(`✅ Created ${u.email}  →  role: ${u.role}`);
    }
  }

  console.log('\nDone.');
  process.exit(0);
})();