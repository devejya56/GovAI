import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, XCircle, Info, FileText, IndianRupee, Clock, ArrowRight, Scaling, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';

interface Scheme {
  name: string;
  benefits: string;
  eligibility: string;
  documents: string[];
  type: string;
}

interface SchemeComparisonProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSchemes: Scheme[];
}

export const SchemeComparison: React.FC<SchemeComparisonProps> = ({
  isOpen,
  onClose,
  selectedSchemes,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-stone-950 border border-white/10 w-full max-w-5xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-8 bg-gradient-to-r from-stone-900 to-stone-950 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <Scaling size={24} />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">Scheme Comparison Tool</h2>
                  <p className="text-xs font-bold text-white/50 uppercase tracking-widest">Side-by-side analysis of welfare reports</p>
               </div>
            </div>
            <button onClick={onClose} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/70 transition-all">
              <X size={20} />
            </button>
          </div>

          {/* Comparison Table */}
          <div className="flex-1 overflow-x-auto p-8 custom-scrollbar">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-4 gap-6">
                {/* Column Headers (Empty corner + Schemes) */}
                <div className="p-4" />
                {selectedSchemes.map((scheme, idx) => (
                  <div key={idx} className="p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl text-center">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">{scheme.type}</p>
                    <h3 className="text-sm font-black text-white leading-tight">{scheme.name}</h3>
                  </div>
                ))}

                {/* Rows */}
                <ComparisonRow 
                    label="Primary Benefit" 
                    icon={<IndianRupee size={16} />} 
                    values={selectedSchemes.map(s => s.benefits)} 
                />
                <ComparisonRow 
                    label="Eligibility Status" 
                    icon={<CheckCircle2 size={16} />} 
                    values={selectedSchemes.map(s => s.eligibility)} 
                    isPriority
                />
                <ComparisonRow 
                    label="Required Papers" 
                    icon={<FileText size={16} />} 
                    values={selectedSchemes.map(s => s.documents.join(', '))} 
                />
              </div>
            </div>
          </div>

          <div className="p-8 bg-stone-900/50 border-t border-indigo-500/10 flex justify-between items-center">
             <div className="flex items-center gap-2 text-indigo-400/70">
                <Info size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Select relevant schemes to finalize your analysis</span>
             </div>
             <button className="px-8 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
                <span>View Full Details</span>
                <ArrowRight size={14} />
             </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const ComparisonRow = ({ label, icon, values, isPriority = false }: { label: string, icon: React.ReactNode, values: string[], isPriority?: boolean }) => (
  <>
    <div className="p-4 flex items-center gap-3">
      <div className={clsx("p-2 rounded-lg", isPriority ? "bg-amber-500/10 text-amber-500" : "bg-white/5 text-white/40")}>
        {icon}
      </div>
      <span className="text-xs font-bold text-white/70 uppercase tracking-wider">{label}</span>
    </div>
    {values.map((val, idx) => (
      <div key={idx} className={clsx(
        "p-6 rounded-3xl text-xs leading-relaxed transition-all",
        isPriority ? "bg-amber-500/5 border border-amber-500/10 text-amber-100 font-bold" : "bg-white/5 border border-white/5 text-white/60"
      )}>
        {val}
      </div>
    ))}
  </>
);
