import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock } from 'lucide-react';
import { motion } from 'motion/react';

const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <div className="text-center mb-24">
        <h1 className="text-5xl font-serif mb-6">Contact Us</h1>
        <p className="text-neutral-500 max-w-2xl mx-auto">
          Have a question about our collection or need assistance with a custom order? Our concierge team is here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Contact Info */}
        <div className="space-y-12">
          <div className="flex items-start space-x-6">
            <div className="w-12 h-12 bg-neutral-900 text-gold-400 flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-widest uppercase mb-2">Call Us</h4>
              <p className="text-neutral-600">+1 (800) 123-4567</p>
              <p className="text-neutral-400 text-xs mt-1">Mon - Sat: 9am - 6pm</p>
            </div>
          </div>

          <div className="flex items-start space-x-6">
            <div className="w-12 h-12 bg-neutral-900 text-gold-400 flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-widest uppercase mb-2">Email Us</h4>
              <p className="text-neutral-600">concierge@aurajewellery.com</p>
              <p className="text-neutral-400 text-xs mt-1">We respond within 24 hours</p>
            </div>
          </div>

          <div className="flex items-start space-x-6">
            <div className="w-12 h-12 bg-neutral-900 text-gold-400 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-widest uppercase mb-2">Visit Us</h4>
              <p className="text-neutral-600">123 Luxury Lane, Diamond District</p>
              <p className="text-neutral-600">New York, NY 10001</p>
            </div>
          </div>

          <div className="bg-neutral-50 p-8 border border-neutral-100">
            <h4 className="text-sm font-bold tracking-widest uppercase mb-4 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-gold-600" /> Showroom Hours
            </h4>
            <div className="space-y-2 text-xs text-neutral-500">
              <div className="flex justify-between"><span>Monday - Friday</span><span>10:00 - 19:00</span></div>
              <div className="flex justify-between"><span>Saturday</span><span>11:00 - 17:00</span></div>
              <div className="flex justify-between"><span>Sunday</span><span>Closed</span></div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="bg-white p-10 border border-neutral-100 shadow-sm">
            <h3 className="text-2xl font-serif mb-8">Send us a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Your Name</label>
                  <input
                    required
                    type="text"
                    className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Email Address</label>
                  <input
                    required
                    type="email"
                    className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Subject</label>
                <select className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600">
                  <option>General Inquiry</option>
                  <option>Custom Design</option>
                  <option>Order Support</option>
                  <option>Repair Services</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Message</label>
                <textarea
                  required
                  rows={6}
                  className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-neutral-900 text-white py-5 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all flex items-center justify-center"
              >
                {submitted ? 'Message Sent' : 'Send Message'}
                {!submitted && <Send className="ml-2 w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
