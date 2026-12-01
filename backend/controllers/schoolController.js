const bcrypt = require('bcryptjs');
const { getRawSupabase } = require('../config/supabase');

const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const schoolController = {
  // Super admin: list all schools with user counts
  list: async (req, res) => {
    try {
      const db = getRawSupabase();
      const { data: schools, error } = await db.from('schools').select('*').order('created_at', { ascending: false });
      if (error) throw error;

      const withCounts = await Promise.all(schools.map(async (s) => {
        const [st, te] = await Promise.all([
          db.from('students').select('id', { count: 'exact', head: true }).eq('school_id', s.id),
          db.from('teachers').select('id', { count: 'exact', head: true }).eq('school_id', s.id),
        ]);
        return { ...s, student_count: st.count || 0, teacher_count: te.count || 0 };
      }));
      res.json({ success: true, data: withCounts });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  },

  // Super admin: create school + its first admin in one call
  create: async (req, res) => {
    try {
      const db = getRawSupabase();
      const { name, address, phone, email, admin_name, admin_email, admin_password } = req.body;
      if (!name || !admin_email || !admin_password) {
        return res.status(400).json({ success: false, message: 'name, admin_email and admin_password are required' });
      }
      if (String(admin_password).length < 8) {
        return res.status(400).json({ success: false, message: 'Admin password must be at least 8 characters' });
      }

      const { data: dup } = await db.from('users').select('id').eq('email', admin_email).maybeSingle();
      if (dup) return res.status(400).json({ success: false, message: 'A user with this admin email already exists' });

      let slug = slugify(req.body.slug || name);
      const { data: slugTaken } = await db.from('schools').select('id').eq('slug', slug).maybeSingle();
      if (slugTaken) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

      const { data: school, error } = await db.from('schools')
        .insert([{ name, slug, address, phone, email, status: 'active' }]).select().single();
      if (error) throw error;

      const password_hash = await bcrypt.hash(admin_password, 10);
      const { data: admin, error: aErr } = await db.from('users')
        .insert([{ email: admin_email, password_hash, name: admin_name || `${name} Admin`, role: 'admin', school_id: school.id }])
        .select('id, email, name, role, school_id').single();
      if (aErr) { await db.from('schools').delete().eq('id', school.id); throw aErr; } // rollback

      res.status(201).json({ success: true, message: 'School created', data: { school, admin } });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  },

  update: async (req, res) => {
    try {
      const db = getRawSupabase();
      const allowed = ['name', 'address', 'phone', 'email', 'status', 'logo_url'];
      const patch = {};
      allowed.forEach((k) => { if (req.body[k] !== undefined) patch[k] = req.body[k]; });
      if (patch.status && !['active', 'inactive'].includes(patch.status)) {
        return res.status(400).json({ success: false, message: 'status must be active or inactive' });
      }
      const { data, error } = await db.from('schools').update(patch).eq('id', req.params.id).select().single();
      if (error) throw error;
      res.json({ success: true, data });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  },

  // Super admin: reset a school admin's password
  resetAdminPassword: async (req, res) => {
    try {
      const db = getRawSupabase();
      const { password } = req.body;
      if (!password || password.length < 8) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
      const password_hash = await bcrypt.hash(password, 10);
      const { error } = await db.from('users').update({ password_hash })
        .eq('school_id', req.params.id).eq('role', 'admin');
      if (error) throw error;
      res.json({ success: true, message: 'Admin password reset' });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  },

  // Any authenticated user: their current school
  current: async (req, res) => {
    try {
      if (!req.schoolId) return res.json({ success: true, data: null });
      const { data, error } = await getRawSupabase().from('schools').select('id, name, slug, status, address, phone, email, logo_url').eq('id', req.schoolId).single();
      if (error) throw error;
      res.json({ success: true, data });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  },
};

module.exports = schoolController;
