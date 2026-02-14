const PrivacyPolicy = () => {
  return (
    <section className="max-w-4xl mx-auto p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-xl my-8">
      <h1 className="text-3xl font-bold mb-4 text-white font-heading">Privacy Policy</h1>
      <p className="text-sm text-secondary-400 mb-8 border-b border-white/10 pb-6">
        This Privacy Policy explains how <strong className="text-white">YourStore</strong> collects,
        uses, and protects your information when you use our website and
        services.
      </p>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">1. Information We Collect</h2>
          <ul className="list-disc pl-6 text-secondary-300 space-y-1">
            <li>Account information (name, email, phone).</li>
            <li>Shipping & billing addresses.</li>
            <li>Order history and transaction details.</li>
            <li>Device and usage data (cookies, IP address, browser info).</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">2. How We Use Your Information</h2>
          <p className="text-secondary-300 mb-2">We use collected information to:</p>
          <ul className="list-disc pl-6 text-secondary-300 space-y-1">
            <li>Process orders, manage accounts and provide customer support.</li>
            <li>Send transactional emails like order updates.</li>
            <li>Improve our website and personalize recommendations.</li>
            <li>Prevent fraud and ensure security of your data.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">3. Sharing & Disclosure</h2>
          <p className="text-secondary-300 mb-2">
            We do not sell your personal information. We may share data with:
          </p>
          <ul className="list-disc pl-6 text-secondary-300 space-y-1">
            <li>Payment processors.</li>
            <li>Shipping carriers.</li>
            <li>Service providers like hosting & analytics partners.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">4. Cookies & Tracking</h2>
          <p className="text-secondary-300">
            We use cookies for authentication, analytics, and personalization.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">5. Data Security</h2>
          <p className="text-secondary-300">
            We use industry-standard measures to protect your information, but
            no method is 100% secure.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">6. Your Rights</h2>
          <p className="text-secondary-300">
            Depending on your region, you may request access, correction, or
            deletion of your data.
          </p>
        </div>

        <div className="border-t border-white/10 pt-6">
          <h2 className="text-xl font-bold text-white mb-2">7. Contact Us</h2>
          <p className="text-secondary-300">
            For privacy questions, email{" "}
            <a href="mailto:support@yourstore.com" className="text-blue-400 hover:text-blue-300 transition-colors font-semibold">
              support@yourstore.com
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default PrivacyPolicy;
