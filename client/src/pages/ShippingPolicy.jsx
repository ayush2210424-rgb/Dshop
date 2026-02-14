const ShippingPolicy = () => {
  return (
    <section className="max-w-4xl mx-auto p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-xl my-8">
      <h1 className="text-3xl font-bold mb-4 text-white font-heading">Shipping Policy</h1>
      <p className="text-sm text-secondary-400 mb-8 border-b border-white/10 pb-6">
        Fast and reliable shipping for all orders placed on YourStore.
      </p>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Order Processing</h2>
          <p className="text-secondary-300">
            Orders are processed within 1–2 business days. Orders placed on
            weekends or holidays will be processed the next business day.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Delivery Time</h2>
          <ul className="list-disc pl-6 text-secondary-300 space-y-1">
            <li>Standard Shipping: 3–7 business days</li>
            <li>Express Shipping: 1–3 business days</li>
            <li>International Shipping: Delivery time varies</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Shipping Charges</h2>
          <p className="text-secondary-300">
            Charges depend on weight, location, and shipping method. Free
            shipping on orders above <strong className="text-white">$50</strong>.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Tracking Information</h2>
          <p className="text-secondary-300">
            Once your order ships, we email you a tracking number.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Damaged or Lost Items</h2>
          <p className="text-secondary-300">
            If your shipment arrives damaged, contact us within 7 days with
            photos. For lost items, we work with the courier to resolve the
            issue quickly.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Returns</h2>
          <p className="text-secondary-300">
            Returns must be initiated within 7 days of delivery. Items should be
            unused and in original packaging.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ShippingPolicy;
