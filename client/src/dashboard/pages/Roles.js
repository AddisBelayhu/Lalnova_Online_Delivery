import { useState } from 'react';
import { Shield, Save, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLES = ['Manager', 'Chief', 'Delivery Man', 'Chaser'];

const PERMISSIONS = [
  {
    group: 'Orders',
    items: [
      { key: 'orders.view',         label: 'View Orders' },
      { key: 'orders.update_status',label: 'Update Order Status' },
      { key: 'orders.delete',       label: 'Delete Orders' },
    ],
  },
  {
    group: 'Menu',
    items: [
      { key: 'menu.view',   label: 'View Menu' },
      { key: 'menu.create', label: 'Add Meals' },
      { key: 'menu.edit',   label: 'Edit Meals' },
      { key: 'menu.delete', label: 'Delete Meals' },
    ],
  },
  {
    group: 'Employees',
    items: [
      { key: 'employees.view',   label: 'View Employees' },
      { key: 'employees.create', label: 'Add Employees' },
      { key: 'employees.edit',   label: 'Edit Employees' },
      { key: 'employees.delete', label: 'Delete Employees' },
    ],
  },
  {
    group: 'Deliveries',
    items: [
      { key: 'deliveries.view',         label: 'View Deliveries' },
      { key: 'deliveries.update_status',label: 'Update Delivery Status' },
      { key: 'deliveries.track',        label: 'Track Location' },
    ],
  },
  {
    group: 'Messages',
    items: [
      { key: 'messages.view',   label: 'View Messages' },
      { key: 'messages.delete', label: 'Delete Messages' },
    ],
  },
  {
    group: 'Shop Settings',
    items: [
      { key: 'shop.view',   label: 'View Shop Settings' },
      { key: 'shop.edit',   label: 'Edit Shop Settings' },
    ],
  },
  {
    group: 'Reports & Overview',
    items: [
      { key: 'overview.view',   label: 'View Overview / Stats' },
      { key: 'reports.export',  label: 'Export Reports' },
    ],
  },
  {
    group: 'Roles & Permissions',
    items: [
      { key: 'roles.view', label: 'View Roles' },
      { key: 'roles.edit', label: 'Edit Permissions' },
    ],
  },
];

// Default permission matrix
const DEFAULT_PERMISSIONS = {
  Manager: {
    'orders.view': true,  'orders.update_status': true,  'orders.delete': true,
    'menu.view': true,    'menu.create': true,            'menu.edit': true,    'menu.delete': true,
    'employees.view': true,'employees.create': true,      'employees.edit': true,'employees.delete': true,
    'deliveries.view': true,'deliveries.update_status': true,'deliveries.track': true,
    'messages.view': true,'messages.delete': true,
    'shop.view': true,    'shop.edit': true,
    'overview.view': true,'reports.export': true,
    'roles.view': true,   'roles.edit': true,
  },
  Chief: {
    'orders.view': true,  'orders.update_status': true,  'orders.delete': false,
    'menu.view': true,    'menu.create': true,            'menu.edit': true,    'menu.delete': false,
    'employees.view': true,'employees.create': false,     'employees.edit': false,'employees.delete': false,
    'deliveries.view': true,'deliveries.update_status': false,'deliveries.track': false,
    'messages.view': false,'messages.delete': false,
    'shop.view': true,    'shop.edit': false,
    'overview.view': true,'reports.export': false,
    'roles.view': false,  'roles.edit': false,
  },
  'Delivery Man': {
    'orders.view': true,  'orders.update_status': false, 'orders.delete': false,
    'menu.view': false,   'menu.create': false,           'menu.edit': false,   'menu.delete': false,
    'employees.view': false,'employees.create': false,    'employees.edit': false,'employees.delete': false,
    'deliveries.view': true,'deliveries.update_status': true,'deliveries.track': true,
    'messages.view': false,'messages.delete': false,
    'shop.view': false,   'shop.edit': false,
    'overview.view': false,'reports.export': false,
    'roles.view': false,  'roles.edit': false,
  },
  Chaser: {
    'orders.view': true,  'orders.update_status': true,  'orders.delete': false,
    'menu.view': true,    'menu.create': false,           'menu.edit': false,   'menu.delete': false,
    'employees.view': false,'employees.create': false,    'employees.edit': false,'employees.delete': false,
    'deliveries.view': true,'deliveries.update_status': true,'deliveries.track': true,
    'messages.view': false,'messages.delete': false,
    'shop.view': false,   'shop.edit': false,
    'overview.view': true,'reports.export': false,
    'roles.view': false,  'roles.edit': false,
  },
};

const ROLE_COLORS = {
  Manager:       'from-orange-500 to-red-500',
  Chief:         'from-blue-500 to-indigo-500',
  'Delivery Man':'from-green-500 to-teal-500',
  Chaser:        'from-purple-500 to-pink-500',
};

export default function Roles() {
  const [permissions, setPermissions] = useState(() => {
    try {
      const saved = localStorage.getItem('rolePermissions');
      return saved ? JSON.parse(saved) : DEFAULT_PERMISSIONS;
    } catch {
      return DEFAULT_PERMISSIONS;
    }
  });
  const [activeRole, setActiveRole] = useState('Manager');
  const [dirty, setDirty] = useState(false);

  const toggle = (key) => {
    // Manager's core permissions are locked
    if (activeRole === 'Manager' && ['roles.edit', 'roles.view', 'overview.view'].includes(key)) return;
    setPermissions(prev => ({
      ...prev,
      [activeRole]: { ...prev[activeRole], [key]: !prev[activeRole][key] },
    }));
    setDirty(true);
  };

  const toggleGroup = (items) => {
    const allOn = items.every(i => permissions[activeRole][i.key]);
    const updated = { ...permissions[activeRole] };
    items.forEach(i => { updated[i.key] = !allOn; });
    setPermissions(prev => ({ ...prev, [activeRole]: updated }));
    setDirty(true);
  };

  const save = () => {
    localStorage.setItem('rolePermissions', JSON.stringify(permissions));
    setDirty(false);
    toast.success('Permissions saved');
  };

  const reset = () => {
    setPermissions(DEFAULT_PERMISSIONS);
    localStorage.removeItem('rolePermissions');
    setDirty(false);
    toast.success('Reset to defaults');
  };

  const rolePerms = permissions[activeRole] || {};
  const allKeys = PERMISSIONS.flatMap(g => g.items.map(i => i.key));
  const checkedCount = allKeys.filter(k => rolePerms[k]).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Roles & Permissions</h1>
            <p className="text-sm text-gray-500">Control what each role can access</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={reset}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button
            onClick={save}
            disabled={!dirty}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-all"
          >
            <Save className="h-4 w-4" /> Save Changes
          </button>
        </div>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Role selector */}
        <div className="lg:w-56 flex-shrink-0 space-y-2">
          {ROLES.map(role => {
            const perms = permissions[role] || {};
            const count = allKeys.filter(k => perms[k]).length;
            const isActive = activeRole === role;
            return (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                  isActive
                    ? 'border-orange-300 bg-orange-50 shadow-sm'
                    : 'border-gray-100 bg-white hover:border-orange-200 hover:bg-orange-50/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${ROLE_COLORS[role]} flex items-center justify-center text-white text-xs font-bold`}>
                    {role[0]}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isActive ? 'text-orange-700' : 'text-gray-800'}`}>{role}</p>
                    <p className="text-xs text-gray-400">{count}/{allKeys.length} permissions</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Permission matrix */}
        <div className="flex-1 space-y-4">
          {/* Role summary bar */}
          <div className={`bg-gradient-to-r ${ROLE_COLORS[activeRole]} rounded-xl p-4 text-white flex items-center justify-between`}>
            <div>
              <p className="font-bold text-lg">{activeRole}</p>
              <p className="text-sm opacity-80">{checkedCount} of {allKeys.length} permissions enabled</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{Math.round((checkedCount / allKeys.length) * 100)}%</div>
              <div className="text-xs opacity-80">access level</div>
            </div>
          </div>

          {/* Permission groups */}
          {PERMISSIONS.map(group => {
            const allOn = group.items.every(i => rolePerms[i.key]);
            const someOn = group.items.some(i => rolePerms[i.key]);
            return (
              <div key={group.group} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                {/* Group header */}
                <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="text-sm font-semibold text-gray-700">{group.group}</span>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-xs text-gray-500">{allOn ? 'Deselect all' : 'Select all'}</span>
                    <div
                      onClick={() => toggleGroup(group.items)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${
                        allOn
                          ? 'bg-orange-500 border-orange-500'
                          : someOn
                          ? 'bg-orange-200 border-orange-400'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {allOn && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                      {someOn && !allOn && <div className="w-2 h-0.5 bg-orange-600 rounded" />}
                    </div>
                  </label>
                </div>

                {/* Permission rows */}
                <div className="divide-y divide-gray-50">
                  {group.items.map(item => {
                    const checked = !!rolePerms[item.key];
                    const locked = activeRole === 'Manager' && ['roles.edit', 'roles.view', 'overview.view'].includes(item.key);
                    return (
                      <div
                        key={item.key}
                        onClick={() => !locked && toggle(item.key)}
                        className={`flex items-center justify-between px-5 py-3 transition-colors ${
                          locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-orange-50/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
                              checked ? 'bg-orange-500 border-orange-500' : 'border-gray-300 bg-white'
                            }`}
                          >
                            {checked && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm text-gray-700">{item.label}</span>
                        </div>
                        {locked && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">locked</span>}
                        {checked && !locked && <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Allowed</span>}
                        {!checked && !locked && <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">Denied</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
