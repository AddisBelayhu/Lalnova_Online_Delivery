export default function TermsOfService() {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      content: `By accessing or using LalNova Delivery, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform. We reserve the right to update these terms at any time, and your continued use constitutes acceptance.`,
    },
    {
      title: '2. Use of the Platform',
      content: `You must be at least 18 years old to use our service. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree not to use the platform for any unlawful purpose or in any way that could harm LalNova or its users.`,
    },
    {
      title: '3. Orders and Payments',
      content: `When you place an order, you enter into a contract with the restaurant. LalNova acts as an intermediary platform. All prices are displayed inclusive of applicable taxes. Payment is processed securely at the time of order. Refunds are subject to our refund policy and the restaurant's terms.`,
    },
    {
      title: '4. Delivery',
      content: `Delivery times are estimates and may vary based on distance, traffic, and restaurant preparation time. LalNova is not liable for delays caused by circumstances beyond our control. Delivery is available only within our supported service areas.`,
    },
    {
      title: '5. Cancellations and Refunds',
      content: `Orders may be cancelled within 2 minutes of placement. Once a restaurant has accepted your order, cancellation may not be possible. Refunds for valid complaints (wrong items, missing items, quality issues) will be processed within 3–5 business days.`,
    },
    {
      title: '6. Intellectual Property',
      content: `All content on the LalNova platform, including logos, text, images, and software, is the property of LalNova or its licensors and is protected by applicable intellectual property laws. You may not reproduce or distribute any content without our written permission.`,
    },
    {
      title: '7. Limitation of Liability',
      content: `LalNova is not liable for any indirect, incidental, or consequential damages arising from your use of the platform. Our total liability to you for any claim shall not exceed the amount you paid for the order giving rise to the claim.`,
    },
    {
      title: '8. Governing Law',
      content: `These terms are governed by the laws of Ethiopia. Any disputes arising from these terms shall be resolved through binding arbitration in Addis Ababa, Ethiopia.`,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-16 px-4 text-center">
        <h1 className="text-4xl font-bold mb-3">Terms of Service</h1>
        <p className="text-orange-100">Last updated: March 19, 2026</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
          <p className="text-gray-600 leading-relaxed">
            Please read these Terms of Service carefully before using LalNova Delivery. These terms govern
            your access to and use of our platform, including our website and mobile applications.
          </p>
          {sections.map(s => (
            <div key={s.title}>
              <h2 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h2>
              <p className="text-gray-600 leading-relaxed text-sm">{s.content}</p>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-500">
              Questions about these terms? Contact us at{' '}
              <a href="mailto:legal@lalnova.com" className="text-orange-500 hover:underline">
                legal@lalnova.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
