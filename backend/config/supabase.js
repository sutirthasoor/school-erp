const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const { getContext, TENANT_TABLES } = require('./tenant');

dotenv.config();

let rawInstance = null;
let scopedInstance = null;

const initializeSupabase = () => {
  if (!rawInstance) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase credentials in environment variables');
    }
    rawInstance = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    console.log('✅ Supabase client initialized successfully');
  }
  return rawInstance;
};

// Unscoped client: only for auth/identity lookups, school management and seed scripts.
const getRawSupabase = () => rawInstance || initializeSupabase();

const fail = (msg) => {
  const e = new Error(msg);
  e.status = 400;
  return e;
};

// Wraps `from(table)` so every query on a tenant table is automatically limited to the
// caller's school. No controller/service code needs to remember to filter.
function scopedFrom(raw, table) {
  const qb = raw.from(table);
  const ctx = getContext();
  if (!ctx || !TENANT_TABLES.has(table)) return qb;

  const sid = ctx.schoolId; // null => super admin with no school selected (read-only, platform-wide)
  const requireSchool = () => {
    if (!sid) throw fail('Select a school first (super admin must pick a school before creating/editing/deleting data).');
  };
  const forbidSuper = (v) => {
    if (table !== 'users') return;
    const rows = Array.isArray(v) ? v : [v];
    if (rows.some((r) => r && r.role === 'super_admin')) {
      throw fail('The Super Admin account is unique and cannot be created or assigned.');
    }
  };
  const stamp = (v) => (Array.isArray(v) ? v.map((r) => ({ ...r, school_id: sid })) : { ...v, school_id: sid });
  const unstamp = (v) => { const { school_id, ...rest } = v || {}; return rest; };
  const scope = (b) => (sid ? b.eq('school_id', sid) : b);

  return {
    select: (...a) => scope(qb.select(...a)),
    insert: (v, ...a) => { requireSchool(); forbidSuper(v); return qb.insert(stamp(v), ...a); },
    upsert: (v, ...a) => { requireSchool(); forbidSuper(v); return qb.upsert(stamp(v), ...a); },
    update: (v, ...a) => { requireSchool(); forbidSuper(v); return scope(qb.update(unstamp(v), ...a)); },
    delete: (...a) => { requireSchool(); return scope(qb.delete(...a)); },
  };
}

// Stable proxy: safe for services that cache `getSupabase()` in a constructor.
const getSupabase = () => {
  if (!scopedInstance) {
    const raw = getRawSupabase();
    scopedInstance = new Proxy(raw, {
      get(target, prop) {
        if (prop === 'from') return (table) => scopedFrom(target, table);
        const v = Reflect.get(target, prop, target);
        return typeof v === 'function' ? v.bind(target) : v;
      },
    });
  }
  return scopedInstance;
};

module.exports = { initializeSupabase, getSupabase, getRawSupabase, supabase: getSupabase };
