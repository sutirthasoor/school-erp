export const ROLE_HOME = {
  super_admin: '/super/schools',
  admin: '/admin',
  teacher: '/teacher',
  student: '/student',
  parent: '/parent',
  office: '/office',
  accountant: '/accounting',
};

// Landing-page module id -> route + roles allowed to use it
export const MODULE_ROUTES = {
  teacher:    { path: '/teacher',    roles: ['teacher', 'admin', 'super_admin'], adminPath: '/admin/teachers' },
  student:    { path: '/student',    roles: ['student', 'admin', 'super_admin'], adminPath: '/admin/students' },
  parent:     { path: '/parent',     roles: ['parent', 'admin', 'super_admin'],  adminPath: '/admin/parents' },
  admin:      { path: '/admin',      roles: ['admin', 'super_admin'] },
  office:     { path: '/office',     roles: ['office', 'admin', 'super_admin'] },
  accounting: { path: '/accounting', roles: ['accountant', 'admin', 'super_admin'] },
};
