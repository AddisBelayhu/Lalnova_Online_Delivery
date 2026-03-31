import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Search, Edit2, Trash2, X, User, Phone, Mail, Briefcase } from 'lucide-react';
import { employeeAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

const EMPTY_EMP = {
  firstName: '', lastName: '', nationalId: '', email: '',
  phone: '', address: '', username: '', password: '',
  jobTitleId: '', gender: '',
};

function EmployeeModal({ employee, shopId, onClose }) {
  const qc = useQueryClient();
  const isEdit = !!employee?.id;
  const [form, setForm] = useState(employee
    ? { ...employee, password: '', jobTitleId: employee.jobTitleId || '' }
    : EMPTY_EMP
  );

  const { data: jobTitlesData } = useQuery(
    'jobTitles',
    () => employeeAPI.getJobTitles(),
  );

  const save = useMutation(
    (data) => isEdit
      ? employeeAPI.updateEmployee(shopId, employee.id, data)
      : employeeAPI.addEmployee(shopId, data),
    {
      onSuccess: () => {
        toast.success(isEdit ? 'Employee updated' : 'Employee added');
        qc.invalidateQueries(['shopEmployees', shopId]);
        onClose();
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to save'),
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, jobTitleId: parseInt(form.jobTitleId) };
    if (isEdit && !payload.password) delete payload.password;
    save.mutate(payload);
  };

  const field = (label, key, type = 'text', required = true) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        required={required && !(isEdit && key === 'password')}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={isEdit && key === 'password' ? 'Leave blank to keep current' : ''}
        className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{isEdit ? 'Edit Employee' : 'Add Employee'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {field('First Name', 'firstName')}
            {field('Last Name', 'lastName')}
          </div>
          {field('National ID', 'nationalId')}
          {field('Email', 'email', 'email')}
          {field('Phone', 'phone', 'tel')}
          {field('Address', 'address')}
          <div className="grid grid-cols-2 gap-3">
            {field('Username', 'username')}
            {field('Password', 'password', 'password', !isEdit)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Job Title</label>
            <select
              required
              value={form.jobTitleId}
              onChange={e => setForm(f => ({ ...f, jobTitleId: e.target.value }))}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">Select job title</option>
              {(jobTitlesData?.data?.data || []).map(jt => (
                <option key={jt.id} value={jt.id}>{jt.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Gender</label>
            <select
              value={form.gender || ''}
              onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">Prefer not to say</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={save.isLoading}
              className="flex-1 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50">
              {save.isLoading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirm({ employee, shopId, onClose }) {
  const qc = useQueryClient();
  const del = useMutation(
    () => employeeAPI.deleteEmployee(shopId, employee.id),
    {
      onSuccess: () => {
        toast.success('Employee removed');
        qc.invalidateQueries(['shopEmployees', shopId]);
        onClose();
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Cannot delete'),
    }
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <h3 className="font-semibold text-gray-900 mb-2">Remove Employee?</h3>
        <p className="text-sm text-gray-500 mb-6">
          Are you sure you want to remove <strong>{employee.firstName} {employee.lastName}</strong>?
          This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={() => del.mutate()} disabled={del.isLoading}
            className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50">
            {del.isLoading ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Employees() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const shopId = user?.shopId;
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useQuery(
    ['shopEmployees', shopId],
    () => employeeAPI.getShopEmployees(shopId),
    { enabled: !!shopId }
  );

  const employees = (data?.data?.data || []).filter(e =>
    !search ||
    `${e.firstName} ${e.lastName} ${e.username} ${e.jobTitle?.title}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employees..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        {can('employees.create') && (
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-xl hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 animate-pulse border-b border-gray-50 bg-gray-50/50" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">User Name</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Email</th>
                <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-gray-400">@{emp.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-block text-xs bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium">
                      {emp.jobTitle?.title}
                    </span>
                    {emp.assignedOrders?.length > 0 && (
                      <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                        {emp.assignedOrders.length} order{emp.assignedOrders.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">{emp.phone}</td>
                  <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell">{emp.email}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {can('employees.edit') && (
                        <button
                          onClick={() => setModal(emp)}
                          className="p-1.5 hover:bg-orange-50 rounded-lg text-gray-400 hover:text-orange-500 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      )}
                      {can('employees.delete') && (
                        <button
                          onClick={() => setDeleteTarget(emp)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && employees.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No employees found</p>
        </div>
      )}

      {modal && (
        <EmployeeModal
          employee={modal === 'add' ? null : modal}
          shopId={shopId}
          onClose={() => setModal(null)}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          employee={deleteTarget}
          shopId={shopId}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
