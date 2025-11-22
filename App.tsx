import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import SleepCalculator from './components/SleepCalculator';
import { MoonIcon, StarIcon } from './components/Icons';

const App: React.FC = () => {
  const mainCardRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const star1Ref = useRef<SVGSVGElement>(null);
  const star2Ref = useRef<SVGSVGElement>(null);

  // Initial Entrance Animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Background fade in
      gsap.fromTo(bgRef.current, 
        { opacity: 0 }, 
        { opacity: 1, duration: 1.5, ease: "power2.out" }
      );

      // Card slide up and fade in
      gsap.fromTo(mainCardRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.2, ease: "power3.out" }
      );

      // Floating/Twinkling stars
      gsap.to(star1Ref.current, {
        y: -5,
        opacity: 0.6,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
      
      gsap.to(star2Ref.current, {
        y: -3,
        scale: 1.2,
        opacity: 0.8,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 0.5
      });

    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans text-white selection:bg-gold/30 selection:text-gold">
      
      {/* Background Layer */}
      <div 
        ref={bgRef} 
        className="fixed inset-0 -z-10 bg-dark-900 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-dark-800 via-dark-900 to-black opacity-0"
      ></div>

      {/* Content Wrapper */}
      <main className="relative flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8">
        
        {/* Header / Title Group */}
        <div className="text-center mb-8 relative">
          <div className="inline-flex items-center justify-center gap-3 relative">
            <MoonIcon className="w-8 h-8 text-gold/80" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 pb-1">
              DreamSync
            </h1>
            {/* Animated Decorative Elements */}
            <StarIcon ref={star1Ref} className="absolute -top-2 -right-6 w-4 h-4 text-gold opacity-40" />
            <StarIcon ref={star2Ref} className="absolute top-6 -right-4 w-3 h-3 text-accent opacity-40" />
          </div>
          <p className="text-white/40 mt-2 text-sm font-light tracking-wide">
            MASTER YOUR SLEEP CYCLES
          </p>
        </div>

        {/* Main Card */}
        <div 
          ref={mainCardRef}
          className="
            w-full max-w-3xl 
            bg-white/5 backdrop-blur-xl 
            border border-white/10 
            rounded-3xl shadow-2xl 
            p-6 md:p-10 lg:p-12
            opacity-0
          "
        >
          <SleepCalculator />
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center space-y-2">
          <p className="text-[10px] md:text-xs text-white/20 max-w-md mx-auto px-4">
            This is a guide based on 90-minute sleep cycles and 15 minutes to fall asleep. 
          </p>
          <p className="text-[10px] text-gold/40 font-medium tracking-wider">
            DESIGNED BY CHIPS
          </p>
        </footer>

      </main>
    </div>
  );
};

export default App;
