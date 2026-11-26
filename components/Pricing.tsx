'use client';

import { FadeIn } from './FadeIn';
import { Check } from 'lucide-react';
import { pricingData } from '@/lib/constants';
import { useTranslations } from 'next-intl';
import CTAButton from './CTAButton';


const CheckIcon = () => <Check size={20} strokeWidth={2} />;

export default function Pricing() {
  const t = useTranslations('Pricing');
  return (
    <section id="pricing" className="py-24 md:py-32 px-4 md:px-6 bg-slate-950 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="hidden md:block absolute top-0 left-1/4 w-96 h-96 bg-padel-blue/5 rounded-full blur-[120px] -z-10" />
      <div className="hidden md:block absolute bottom-0 right-1/4 w-96 h-96 bg-primary-orange/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16 md:mb-24">
          <span className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] block mb-4">
            {t('tag')}
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-black tracking-tight leading-[0.95] mb-6">
            <span className="text-white">{t('title1')}</span> <br className="hidden md:block" />
            <span className="text-padel-blue">{t('title2')}</span>
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto font-medium">
            {t('subtitle')}
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          {/* Pre podne (09:00 - 16:00) */}
          <FadeIn className="group relative p-1px rounded-[2.5rem] bg-gradient-to-b from-padel-blue/20 to-transparent">
            <div className="h-full bg-slate-900/90 md:bg-slate-900/60 md:backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 border border-white/5">
              <div className="flex flex-col mb-10">
                <h3 className="text-2xl md:text-3xl font-display font-bold text-white uppercase tracking-tight">
                  {t('t1_title')}
                </h3>
                <span className="text-padel-blue font-bold text-sm uppercase tracking-wider mt-1">
                  {t('t1_desc')}
                </span>
                <span className="text-slate-400 text-xs font-medium mt-2">
                  {t('free_coffee') || '* Gratis kafa uz jutarnji termin'}
                </span>
              </div>

              <div className="space-y-6">
                {pricingData.morning.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between group/line">
                    <div className="flex flex-col">
                      <span className="text-white font-bold text-lg">
                        {item.duration}
                      </span>
                    </div>
                    <div className="flex-1 border-b border-dotted border-slate-800 mx-4 h-5 opacity-50 group-hover/line:border-padel-blue/30 transition-colors" />
                    <span className="text-padel-blue font-black text-xl tracking-tight">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Posle podne (16:00 - 23:00) */}
          <FadeIn delay={200} className="group relative p-1px rounded-[2.5rem] bg-gradient-to-b from-primary-orange/20 to-transparent">
            <div className="h-full bg-slate-900/90 md:bg-slate-900/60 md:backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 border border-white/5">
              <div className="flex flex-col mb-10">
                <h3 className="text-2xl md:text-3xl font-display font-bold text-white uppercase tracking-tight">
                  {t('t2_title')}
                </h3>
                <span className="text-primary-orange font-bold text-sm uppercase tracking-wider mt-1">
                  {t('t2_desc')}
                </span>
              </div>

              <div className="space-y-6">
                {pricingData.afternoon.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between group/line">
                    <div className="flex flex-col">
                      <span className="text-white font-bold text-lg">
                        {item.duration}
                      </span>
                    </div>
                    <div className="flex-1 border-b border-dotted border-slate-800 mx-4 h-5 opacity-50 group-hover/line:border-primary-orange/30 transition-colors" />
                    <span className="text-primary-orange font-black text-xl tracking-tight">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
        <FadeIn className='mt-12 flex justify-center'>
          <CTAButton />
        </FadeIn>

        {/* Bottom Included Features */}
        <FadeIn delay={300} className="mt-12 flex flex-col sm:flex-row justify-center gap-6">
          <div className="glass-dark rounded-2xl p-6 flex items-center justify-center gap-4 border border-white/5 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-full bg-padel-blue/10 flex items-center justify-center text-padel-blue border border-padel-blue/20">
              <CheckIcon />
            </div>
            <span className="text-white font-bold uppercase text-sm tracking-widest">
              {t('included1')}
            </span>
          </div>
          <div className="glass-dark rounded-2xl p-6 flex items-center justify-center gap-4 border border-white/5 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-full bg-padel-blue/10 flex items-center justify-center text-padel-blue border border-padel-blue/20">
              <CheckIcon />
            </div>
            <span className="text-white font-bold uppercase text-sm tracking-widest">
              {t('included2')}
            </span>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
