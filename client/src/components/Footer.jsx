import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-black text-white mt-auto pt-20 pb-10 border-t border-white/10 relative z-20">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div>
            <h3 className="text-2xl font-bold font-heading mb-6 tracking-tight">
              <span className="text-gradient">Vendo.</span>
            </h3>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Premium minimalism for the modern lifestyle. Curated essentials, illuminated by style.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold font-heading mb-6 text-white">Customer Service</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/contact" className="text-white/60 hover:text-white transition-colors duration-300">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/returns" className="text-white/60 hover:text-white transition-colors duration-300">
                  Return & Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-white/60 hover:text-white transition-colors duration-300">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold font-heading mb-6 text-white">Legal</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/terms" className="text-white/60 hover:text-white transition-colors duration-300">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-white/60 hover:text-white transition-colors duration-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-white/60 hover:text-white transition-colors duration-300">
                  Shipping Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold font-heading mb-6 text-white">Connect</h3>
            <div className="space-y-4">
              <p className="text-white/60 text-sm flex items-center group">
                <span className="w-16 text-white/40 group-hover:text-white transition-colors">Email:</span>
                <span className="text-white hover:text-white transition-colors">care@vendo.com</span>
              </p>
              <p className="text-white/60 text-sm flex items-center group">
                <span className="w-16 text-white/40 group-hover:text-white transition-colors">Phone:</span>
                <span className="text-white hover:text-white transition-colors">1-800-VENDO-00</span>
              </p>
              <p className="text-white/60 text-sm flex items-start group">
                <span className="w-16 text-white/40 shrink-0 group-hover:text-white transition-colors">HQ:</span>
                <span className="text-white hover:text-white transition-colors">101 Monochrome Way,<br />Design District, NY</span>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-white/40">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <p>&copy; {new Date().getFullYear()} Vendo Inc. All rights reserved.</p>
            <span className="hidden md:block">|</span>
            <p className="text-white/60 font-medium">Owner: Vansh Sharma</p>
          </div>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Instagram</a>
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

