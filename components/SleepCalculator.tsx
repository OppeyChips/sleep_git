import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { hours, minutes, convertSelectionToDate, calculateBedtimes, calculateWakeTimes } from '../utils/time';
import { TimeSelection, SleepResult } from '../types';
import { ChevronDownIcon } from './Icons';

// --- Subcomponents ---

const TimeSelect = ({ 
  value, 
  onChange, 
  options 
}: { 
  value: string; 
  onChange: (val: string) => void; 
  options: string[] 
}) => (
  <div className="relative inline-block w-full">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full appearance-none bg-dark-900/50 border border-white/10 text-white py-3 px-4 pr-10 rounded-full focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all cursor-pointer font-medium text-center"
    >
      {options.map((opt) => (
        <option key={opt} value={opt} className="bg-dark-900 text-white">
          {opt}
        </option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-white/50">
      <ChevronDownIcon className="h-4 w-4" />
    </div>
  </div>
);

const ResultCard: React.FC<{ result: SleepResult; index: number }> = ({ result, index }) => {
  return (
    <div className={`
      result-pill opacity-0
      relative flex flex-col items-center justify-center 
      p-4 rounded-2xl border transition-all duration-300
      ${result.suggested 
        ? 'bg-accent/10 border-accent/30 shadow-[0_0_15px_rgba(95,111,255,0.15)]' 
        : 'bg-white/5 border-white/10 hover:bg-white/10'}
    `}>
      {result.suggested && (
        <div className="absolute -top-2.5 px-2 py-0.5 bg-dark-900 border border-accent text-accent text-[10px] font-bold tracking-wider uppercase rounded-full">
          Suggested
        </div>
      )}
      <span className={`text-xl md:text-2xl font-bold ${result.suggested ? 'text-white' : 'text-white/80'}`}>
        {result.timeString}
      </span>
      <span className="text-xs text-white/40 mt-1 font-medium">
        {result.cycles} Cycles
      </span>
    </div>
  );
};

// --- Main Component ---

const SleepCalculator: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wakeUpResultRef = useRef<HTMLDivElement>(null);
  const bedtimeResultRef = useRef<HTMLDivElement>(null);

  // State for Wake Up -> Bedtime
  const [wakeTime, setWakeTime] = useState<TimeSelection>({ hour: '7', minute: '00', ampm: 'AM' });
  const [bedtimeResults, setBedtimeResults] = useState<SleepResult[] | null>(null);
  
  // State for Bed Now -> Wake Up
  const [wakeUpResults, setWakeUpResults] = useState<SleepResult[] | null>(null);

  // Handlers
  const handleCalculateBedtime = () => {
    const date = convertSelectionToDate(wakeTime);
    const results = calculateBedtimes(date);
    setBedtimeResults(results);
  };

  const handleCalculateWakeUp = () => {
    const now = new Date();
    const results = calculateWakeTimes(now);
    setWakeUpResults(results);
  };

  // Animations for Bedtime Results
  useEffect(() => {
    if (bedtimeResults && bedtimeResultRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo('.result-pill', 
          { y: 20, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, stagger: 0.05, duration: 0.5, ease: "back.out(1.2)" }
        );
        gsap.fromTo(bedtimeResultRef.current,
          { height: 0, opacity: 0 },
          { height: 'auto', opacity: 1, duration: 0.6, ease: "power3.out" }
        );
      }, bedtimeResultRef);
      return () => ctx.revert();
    }
  }, [bedtimeResults]);

  // Animations for WakeUp Results
  useEffect(() => {
    if (wakeUpResults && wakeUpResultRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo('.result-pill', 
          { y: 20, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, stagger: 0.05, duration: 0.5, ease: "back.out(1.2)" }
        );
        gsap.fromTo(wakeUpResultRef.current,
          { height: 0, opacity: 0 },
          { height: 'auto', opacity: 1, duration: 0.6, ease: "power3.out" }
        );
      }, wakeUpResultRef);
      return () => ctx.revert();
    }
  }, [wakeUpResults]);

  return (
    <div ref={containerRef} className="w-full max-w-2xl mx-auto space-y-8">
      
      {/* SECTION 1: Wake Up -> Bedtime */}
      <div className="space-y-6">
        <h2 className="text-xl md:text-2xl font-semibold text-center text-white/90">
          What time do you want to <span className="text-gold">wake up?</span>
        </h2>

        {/* Time Picker */}
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          <TimeSelect 
            options={hours} 
            value={wakeTime.hour} 
            onChange={(h) => setWakeTime({ ...wakeTime, hour: h })} 
          />
          <TimeSelect 
            options={minutes} 
            value={wakeTime.minute} 
            onChange={(m) => setWakeTime({ ...wakeTime, minute: m })} 
          />
          <TimeSelect 
            options={['AM', 'PM']} 
            value={wakeTime.ampm} 
            onChange={(ap) => setWakeTime({ ...wakeTime, ampm: ap as any })} 
          />
        </div>

        {/* Calculate Button */}
        <div className="flex justify-center">
          <button 
            onClick={handleCalculateBedtime}
            className="
              px-8 py-4 w-full md:w-auto md:min-w-[240px]
              bg-gold hover:bg-gold-hover text-dark-900 
              font-bold text-lg rounded-full 
              shadow-[0_0_20px_rgba(243,227,176,0.2)] hover:shadow-[0_0_30px_rgba(243,227,176,0.4)]
              transform hover:-translate-y-0.5 transition-all duration-300 ease-out
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold focus:ring-offset-dark-900
            "
          >
            Calculate bedtime 
          </button>
        </div>

        {/* Results Area */}
        {bedtimeResults && (
          <div ref={bedtimeResultRef} className="overflow-hidden mt-8 pt-4 border-t border-white/5">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">Optimal Bedtimes</h3>
              <p className="text-white/50 text-sm max-w-md mx-auto leading-relaxed">
                The average human takes 15 minutes to fall asleep. To wake up refreshed at <span className="text-gold font-medium">{wakeTime.hour}:{wakeTime.minute} {wakeTime.ampm}</span>, you should go to sleep at one of these times:
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {bedtimeResults.map((res, idx) => (
                <ResultCard key={res.timeString} result={res} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-12"></div>

      {/* SECTION 2: Bed Now -> Wake Up */}
      <div className="space-y-6 pb-4">
        <h2 className="text-xl md:text-2xl font-semibold text-center text-white/90">
          If you go to bed <span className="text-accent">right now...</span>
        </h2>

        <div className="flex justify-center">
          <button 
            onClick={handleCalculateWakeUp}
            className="
              px-8 py-4 w-full md:w-auto md:min-w-[240px]
              bg-transparent border-2 border-white/20 hover:border-gold hover:text-gold text-white
              font-bold text-lg rounded-full 
              hover:shadow-[0_0_20px_rgba(243,227,176,0.1)]
              transform hover:-translate-y-0.5 transition-all duration-300 ease-out
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/50 focus:ring-offset-dark-900
            "
          >
            Calculate wake up time 
          </button>
        </div>

        {/* Results Area */}
        {wakeUpResults && (
          <div ref={wakeUpResultRef} className="overflow-hidden mt-8 pt-4 border-t border-white/5">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">Optimal Wake-up Times</h3>
              <p className="text-white/50 text-sm max-w-md mx-auto leading-relaxed">
                The average human takes 15 minutes to fall asleep. If you head to bed now, aim for one of these wake-up times:
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {wakeUpResults.map((res, idx) => (
                <ResultCard key={res.timeString} result={res} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default SleepCalculator;