const FAQ = () => {
  const faqs = [
    {
      q: "How do I track my order?",
      a: "After your order ships, you will receive a tracking number via email."
    },
    {
      q: "Can I cancel my order?",
      a: "Orders can be cancelled or changed within 1 hour before they are processed."
    },
    {
      q: "Do you ship internationally?",
      a: "Yes, we ship to selected countries. Customs fees may apply."
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept UPI, credit/debit cards, netbanking, and major wallets."
    },
    {
      q: "How do returns work?",
      a: "Returns can be initiated through your account or via customer support."
    }
  ];

  return (
    <section className="max-w-4xl mx-auto p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-xl my-8">
      <h1 className="text-3xl font-bold mb-8 text-white font-heading">FAQs</h1>
      <div className="space-y-4">
        {faqs.map((item, index) => (
          <details
            key={index}
            className="p-4 border border-white/10 rounded-xl hover:bg-white/5 cursor-pointer transition-colors open:bg-white/5 group"
          >
            <summary className="font-bold text-white list-none flex justify-between items-center">
              <span>{item.q}</span>
              <span className="text-secondary-400 group-open:rotate-180 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </span>
            </summary>
            <p className="mt-4 text-secondary-300 leading-relaxed pl-2 border-t border-white/10 pt-4 animate-fade-in">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FAQ;
