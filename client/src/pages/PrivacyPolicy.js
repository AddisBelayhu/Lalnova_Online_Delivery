export default function PrivacyPolicy() {
  const sections = [
    {
      title: '1. Information We Collect',
      content: `We collect information you provide directly to us when you create an account, place an order, or contact support. This includes your name, email address, phone number, delivery address, and payment information. We also automatically collect certain information when you use our service, such as your IP address, browser type, and usage data.`,
    },
    {
      title: '2. How We Use Your Information',
      content: `We use the information we collect to process and deliver your orders, send order confirmations and updates, provide customer support, improve our platform and services, send promotional communications (with your consent), and comply with legal obligations.`,
    },
    {
      title: '3. Sharing Your Information',
      content: `We share your information with restaurants to fulfill your orders, delivery partners to complete deliveries, payment processors to handle transactions, and service providers who assist in our operations. We do not sell your personal information to third parties.`,
    },
    {
      title: '4. Data Security',
      content: `We implement industry-standard security measures to protect your personal information, including encryption of data in transit and at rest. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.`,
    },
    {
      title: '5. Cookies',
      content: `We use cookies and similar tracking technologies to enhance your experience, remember your preferences, and analyze how our service is used. You can control cookie settings through your browser, though disabling cookies may affect some features.`,
    },
    {
      title: '6. Your Rights',
      content: `You have the right to access, correct, or delete your personal information at any time. You may also opt out of marketing communications. To exercise these rights, contact us at privacy@lalnova.com.`,
    },
    {
      title: '7. Changes to This Policy',
      content: `We may update this Privacy Policy from time to time. We will notify you of significant changes by email or through a notice on our platform. Your continued use of our service after changes constitutes acceptance of the updated policy.`,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-16 px-4 text-center">
        <h1 className="text-4xl font-bold mb-3">Privacy Policy</h1>
        <p className="text-orange-100">Last updated: March 19, 2026</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
          <p className="text-gray-600 leading-relaxed">
            At LalNova Delivery, we take your privacy seriously. This policy explains how we collect,
            use, and protect your personal information when you use our platform.
          </p>
          {sections.map(s => (
            <div key={s.title}>
              <h2 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h2>
              <p className="text-gray-600 leading-relaxed text-sm">{s.content}</p>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-500">
              Questions about this policy? Contact us at{' '}
              <a href="mailto:privacy@lalnova.com" className="text-orange-500 hover:underline">
                privacy@lalnova.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
