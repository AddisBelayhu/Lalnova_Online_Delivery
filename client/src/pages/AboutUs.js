import { Store, Truck, Star, Users } from 'lucide-react';

export default function AboutUs() {
  const stats = [
    { label: 'Restaurants', value: '50+' },
    { label: 'Happy Customers', value: '10K+' },
    { label: 'Orders Delivered', value: '80K+' },
    { label: 'Cities Covered', value: '3' },
  ];

  const values = [
    { icon: Store, title: 'Quality Food', desc: 'We partner only with restaurants that meet our quality standards so every meal is worth it.' },
    { icon: Truck, title: 'Fast Delivery', desc: 'Our optimized dispatch system ensures your food arrives hot and on time, every time.' },
    { icon: Star, title: 'Best Experience', desc: 'From browsing to checkout to tracking — we obsess over every step of your journey.' },
    { icon: Users, title: 'Community First', desc: 'We support local restaurants and delivery partners, keeping money in the community.' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-20 px-4 text-center">
        <h1 className="text-4xl font-bold mb-4">About LalNova Delivery</h1>
        <p className="text-lg text-orange-100 max-w-xl mx-auto">
          Connecting hungry people with great local restaurants since 2024. Fast, reliable, and always delicious.
        </p>
      </div>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-4 -mt-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-2xl shadow-sm p-6 text-center border border-gray-100">
              <p className="text-3xl font-bold text-orange-500">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
        <p className="text-gray-600 leading-relaxed">
          LalNova Delivery was built to make great food accessible to everyone. We believe that ordering food online
          should be simple, transparent, and enjoyable — not frustrating. We work hard every day to connect
          customers with the restaurants they love and get meals to their doors as fast as possible.
        </p>
      </div>

      {/* Values */}
      <div className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">What We Stand For</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {values.map(v => (
            <div key={v.title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                <v.icon className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{v.title}</h3>
                <p className="text-sm text-gray-500">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
