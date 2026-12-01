# Multi-school (single Super Admin) — setup
1. Run `backend/sql/001_multi_school.sql` in the Supabase SQL editor (existing data moves into "Default School"; exactly one super admin is enforced).
2. If no super admin exists: `SUPER_ADMIN_PASSWORD='...' node backend/scripts/seedSuperAdmin.js`
3. Login as super admin -> `/super/schools` -> Add School (creates school + its admin) -> Manage.
4. Backend: set `CLIENT_URL` (comma-separated allowed). All tenant tables are auto-filtered by `school_id` in `config/supabase.js`.
5. Run `backend/sql/002_dead_end_pages.sql` (teacher leaves/schedules, parent communications tables).
