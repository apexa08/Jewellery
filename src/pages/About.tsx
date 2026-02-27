import React from 'react';
import { motion } from 'motion/react';
import { Award, Heart, Shield, Users } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-neutral-900">
        <img
          src="https://picsum.photos/seed/about-hero/1920/1080?blur=2"
          alt="Our Workshop"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
          referrerPolicy="no-referrer"
        />
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-serif mb-6"
          >
            Our Story
          </motion.h1>
          <p className="text-gold-400 uppercase tracking-[0.4em] text-sm font-bold">Crafting Excellence Since 1990</p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl font-serif leading-tight">A Legacy of Beauty and <span className="italic gold-text-gradient">Craftsmanship</span></h2>
            <p className="text-neutral-600 leading-relaxed">
              Founded in the heart of the jewellery district, Aura began with a simple vision: to create pieces that tell a story. For over three decades, we have been dedicated to the art of fine jewellery making, blending traditional techniques with contemporary design.
            </p>
            <p className="text-neutral-600 leading-relaxed">
              Every diamond is hand-selected, every setting is meticulously crafted, and every piece is a testament to our commitment to quality. We believe that jewellery is more than just an accessory; it's an heirloom, a memory, and a celebration of life's most significant moments.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-8">
              <div>
                <h4 className="text-3xl font-serif text-gold-700">30+</h4>
                <p className="text-xs uppercase tracking-widest text-neutral-400">Years of Experience</p>
              </div>
              <div>
                <h4 className="text-3xl font-serif text-gold-700">15k+</h4>
                <p className="text-xs uppercase tracking-widest text-neutral-400">Happy Clients</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://picsum.photos/seed/craft/800/1000"
              alt="Craftsmanship"
              className="w-full h-auto shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-12 -left-12 bg-gold-600 p-12 hidden md:block">
              <p className="text-white font-serif text-2xl italic">"Quality is not an act, it is a habit."</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-neutral-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif mb-4">Our Core Values</h2>
            <div className="w-24 h-1 bg-gold-600 mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { icon: Award, title: 'Excellence', desc: 'We strive for perfection in every facet of our work.' },
              { icon: Heart, title: 'Passion', desc: 'Our love for jewellery shines through in every creation.' },
              { icon: Shield, title: 'Integrity', desc: 'Ethical sourcing and honest practices are our foundation.' },
              { icon: Users, title: 'Community', desc: 'Building lasting relationships with our valued clients.' },
            ].map((value, idx) => (
              <div key={idx} className="text-center space-y-4 p-8 bg-white border border-neutral-100 hover:shadow-xl transition-shadow">
                <value.icon className="w-10 h-10 text-gold-600 mx-auto" />
                <h3 className="text-xl font-serif">{value.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
