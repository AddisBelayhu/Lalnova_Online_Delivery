import { useAuth } from '../context/AuthContext';

const DEFAULT_PERMISSIONS = {
  manager: null, // manager always has all permissions
  chief: {
    'orders.view': true, 'orders.update_status': true, 'orders.delete': false,
    'menu.view': true, 'menu.create': true, 'menu.edit': true, 'menu.delete': true,
    'employees.view': false, 'employees.create': false, 'employees.edit': false, 'employees.delete': false,
    'deliveries.view': true, 'deliveries.update_status': false, 'deliveries.track': false,
    'messages.view': false, 'messages.delete': false,
    'shop.view': false, 'shop.edit': false,
    'overview.view': true, 'reports.export': false,
    'roles.view': false, 'roles.edit': false,
  },
  'delivery man': {
    'orders.view': true, 'orders.update_status': false, 'orders.delete': false,
    'menu.view': false, 'menu.create': false, 'menu.edit': false, 'menu.delete': false,
    'employees.view': false, 'employees.create': false, 'employees.edit': false, 'employees.delete': false,
    'deliveries.view': true, 'deliveries.update_status': true, 'deliveries.track': true,
    'messages.view': false, 'messages.delete': false,
    'shop.view': false, 'shop.edit': false,
    'overview.view': false, 'reports.export': false,
    'roles.view': false, 'roles.edit': false,
  },
  chaser: {
    'orders.view': true, 'orders.update_status': true, 'orders.delete': false,
    'menu.view': true, 'menu.create': false, 'menu.edit': false, 'menu.delete': false,
    'employees.view': false, 'employees.create': false, 'employees.edit': false, 'employees.delete': false,
    'deliveries.view': true, 'deliveries.update_status': true, 'deliveries.track': true,
    'messages.view': false, 'messages.delete': false,
    'shop.view': false, 'shop.edit': false,
    'overview.view': true, 'reports.export': false,
    'roles.view': false, 'roles.edit': false,
  },
};

// Map role title to the key used in Roles.js localStorage
const ROLE_KEY_MAP = {
  manager: 'Manager',
  chief: 'Chief',
  'delivery man': 'Delivery Man',
  chaser: 'Chaser',
};

export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || '';

  // Manager always has all permissions
  if (role === 'manager') {
    return { can: () => true };
  }

  // Try to load saved permissions from localStorage (set via Roles page)
  let saved = null;
  try {
    const stored = localStorage.getItem('rolePermissions');
    if (stored) {
      const all = JSON.parse(stored);
      const roleKey = ROLE_KEY_MAP[role];
      if (roleKey && all[roleKey]) saved = all[roleKey];
    }
  } catch {
    // ignore
  }

  const perms = saved || DEFAULT_PERMISSIONS[role] || {};

  return {
    can: (permission) => !!perms[permission],
  };
}
