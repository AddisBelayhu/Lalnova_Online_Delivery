import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Save, Store, Clock, MapPin, Phone, Mail, Tag, DollarSign } from 'lucide-react';
import { shopAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ShopSettings() {
  const { user } = useAuth();
  const shopId = user?.shopId;
  const qc = useQueryClient();

  const { data, isLoading } = useQuery(
    ['shop', shopId],
    () => shopAPI.getShop(shopId),
    { enabled: !!shopId }
  );

  const [form, setForm] = useState(null);

  useEffect(() => {
    if (data?.data?.data) {
      const s = data.data.data;
      setForm({
        name: s.name || '',
        email: s.email || '',
        phone: s.phone || '',
        address: s.address || '',
        openTime: s.openTime || '',
        closeTime: s.closeTime || '',
        minimumCharge: s.minimumCharge || 0,
        deliveryFee: s.deliveryFee || 0,
        discountPercent: s.discountPercent || 0,
        discountStartLimit: s.discountStartLimit || 0,
        isActive: s.isActive ?? true,
      });
    }
  }, [data]);

  const save = useMutation(
    (payload) => shopAPI.updateShop(shopId, payload),
    {
      onSuccess: () => {
        toast.success('Shop settings saved');
        qc.invalidateQueries(['shop', shopId]);
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to save'),
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    save.mutate({
      ...form,
      minimumCharge: parseFloat(form.minimumCharge),
      deliveryFee: parseFloat(form.deliveryFee),
      discountPercent: parseFloat(form.discountPercent),
      discountStartLimit: parseFloat(form.discountStartLimit),
    });
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  if (isLoading || !form) {
    return (
      <div className="space-y-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-16 border border-gray-100" />
        ))}
      </div>
    );
  }

  const Section = ({ title, icon: Icon, children }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Icon className="h-4 w-4 text-orange-600" />
        </div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );

  const Field = ({ label, value, onChange, type = 'text', full = false }) => (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Section title="Basic Information" icon={Store}>
        <Field label="Shop Name" value={form.name} onChange={set('name')} full />
        <Field label="Email" value={form.email} onChange={set('email')} type="email" />
        <Field label="Phone" value={form.phone} onChange={set('phone')} type="tel" />
        <Field label="Address" value={form.address} onChange={set('address')} full />
      </Section>

      <Section title="Operating Hours" icon={Clock}>
        <Field label="Opening Time" value={form.openTime} onChange={set('openTime')} type="time" />
        <Field label="Closing Time" value={form.closeTime} onChange={set('closeTime')} type="time" />
        <div className="md:col-span-2 flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="rounded text-orange-500 w-4 h-4"
            />
            <span className="font-medium text-gray-700">Shop is currently open</span>
          </label>
        </div>
      </Section>

      <Section title="Pricing & Fees" icon={DollarSign}>
        <Field label="Minimum Order ($)" value={form.minimumCharge} onChange={set('minimumCharge')} type="number" />
        <Field label="Delivery Fee ($)" value={form.deliveryFee} onChange={set('deliveryFee')} type="number" />
        <Field label="Discount (%)" value={form.discountPercent} onChange={set('discountPercent')} type="number" />
        <Field label="Discount Applies Above ($)" value={form.discountStartLimit} onChange={set('discountStartLimit')} type="number" />
      </Section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={save.isLoading}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 shadow-md"
        >
          <Save className="h-4 w-4" />
          {save.isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
