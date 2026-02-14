const ReturnPolicy = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-white font-heading">Return & Exchange Policy</h1>

      <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 space-y-8 shadow-xl">
        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Return/Exchange Window</h2>
          <p className="text-secondary-300 leading-relaxed">
            You can return or exchange items within <strong className="text-white">7 days</strong> of delivery.
            The return/exchange request must be initiated before the 7-day period expires.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Eligibility</h2>
          <ul className="list-disc list-inside space-y-2 text-secondary-300">
            <li>Only delivered orders are eligible for return/exchange</li>
            <li>Items must be in original condition with tags attached</li>
            <li>Items must not be used, damaged, or altered</li>
            <li>Original packaging should be retained when possible</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">How to Return/Exchange</h2>
          <ol className="list-decimal list-inside space-y-2 text-secondary-300">
            <li>Go to your Orders page</li>
            <li>Select the delivered order you want to return/exchange</li>
            <li>Click on "Return/Replace" button</li>
            <li>Select the items and provide reason</li>
            <li>Submit your request</li>
            <li>Wait for seller approval</li>
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Return Reasons</h2>
          <p className="text-secondary-300 leading-relaxed mb-2">
            Common reasons for return/exchange include:
          </p>
          <ul className="list-disc list-inside space-y-2 text-secondary-300">
            <li>Defective or damaged product</li>
            <li>Wrong item received</li>
            <li>Size/color mismatch</li>
            <li>Product not as described</li>
            <li>Changed mind (subject to seller approval)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Refund Process</h2>
          <p className="text-secondary-300 leading-relaxed">
            Once your return is approved and processed:
          </p>
          <ul className="list-disc list-inside space-y-2 text-secondary-300 mt-2">
            <li>Refunds will be processed within 5-7 business days</li>
            <li>Refund will be credited to your original payment method</li>
            <li>For cash on delivery, refund will be processed via bank transfer</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Non-Returnable Items</h2>
          <ul className="list-disc list-inside space-y-2 text-secondary-300">
            <li>Personalized or customized products</li>
            <li>Perishable goods</li>
            <li>Items without original packaging</li>
            <li>Products damaged by customer misuse</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">Exchange Process</h2>
          <p className="text-secondary-300 leading-relaxed">
            For exchanges, the seller will review your request and may approve or suggest alternatives.
            Once approved, a replacement item will be shipped to you.
          </p>
        </section>

        <section className="border-t border-white/10 pt-6">
          <h2 className="text-2xl font-bold mb-4 text-white">Contact for Issues</h2>
          <p className="text-secondary-300 leading-relaxed">
            If you face any issues with returns or exchanges, please contact our support team at
            <strong className="text-white block mt-1 hover:text-blue-400 cursor-pointer transition-colors"> support@ecommerce.com</strong> or call <strong className="text-white block mt-1">1-800-ECOM-123</strong>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default ReturnPolicy;

