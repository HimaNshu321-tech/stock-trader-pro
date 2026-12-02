import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-5 gap-6">
      {/* Left Info Card */}
      <div className="md:col-span-2 bg-[#131722] border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Get in Touch</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Have questions about technical indicators, bug reports, or feature suggestions? Reach out to our development team.
          </p>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex items-center gap-3 text-slate-300">
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>support@tradepulse.in</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>CSE Department, India</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500 border-t border-slate-800 pt-4">
          Response time: Within 24 hours on working days.
        </div>
      </div>

      {/* Right Contact Form */}
      <div className="md:col-span-3 bg-[#131722] border border-slate-800 rounded-xl p-6">
        {submitted ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Message Sent Successfully!</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Thank you for contacting TradePulse.IN. We have logged your query and will get back to you soon.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-2 px-4 py-2 bg-emerald-500 text-slate-950 font-semibold text-xs rounded-lg"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-lg font-bold text-white mb-2">Send a Message</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Himanshu"
                  className="w-full bg-[#0b0e14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full bg-[#0b0e14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Subject</label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Query regarding RSI scanner"
                className="w-full bg-[#0b0e14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Message</label>
              <textarea
                rows="4"
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Write your message here..."
                className="w-full bg-[#0b0e14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-lg text-sm transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Query
            </button>
          </form>
        )}
      </div>
    </div>
  );
}