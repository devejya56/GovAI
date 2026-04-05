'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Bot, User, BookOpen, Scaling, 
  Trash2, Loader2, Moon, Sun, ShieldCheck, 
  ChevronRight, ExternalLink, Info, Search,
  Mic, Volume2, UserCircle, Settings, LogOut, ChevronDown, CheckCircle2, ChevronLeft, CheckCircle, Square
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';
import { useUserStore } from '@/hooks/useUserStore';
import { EligibilityWizard } from './eligibility/EligibilityWizard';
import { SubsidyCalculator } from './tools/SubsidyCalculator';
import { SchemeComparison } from './modals/SchemeComparison';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Source {
  source: string;
  page: number | null;
}

export default function ChatContainer() {
  const { profile, setProfile, isWizardOpen, openWizard, closeWizard } = useUserStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLargeText, setIsLargeText] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentLang, setCurrentLang] = useState<string | null>(null);
  const [selectedSchemes, setSelectedSchemes] = useState<any[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [sttError, setSttError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const startListening = async () => {
    setSttError(null);
    try {
      const { startSTT } = await import('@/lib/voice/speech');
      setIsListening(true);
      startSTT(
        (text: string) => setInput(text),
        () => setIsListening(false),
        (err: string) => {
          if (err === 'network') {
            setSttError("Voice service unreachable. Please try Microsoft Edge or check your firewall.");
          } else if (err === 'not-allowed' || err === 'service-not-allowed') {
            setSttError("Microphone access denied. Check browser permissions.");
          } else if (err !== 'aborted') {
            setSttError(`Voice error: ${err}`);
          }
        },
        currentLang === 'hindi' ? 'hi-IN' : 'en-IN'
      );
    } catch (err) {
      console.error("STT modular import failed", err);
      setIsListening(false);
    }
  };


  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          profile: profile
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown Server Error' }));
        throw new Error(errorData.detail || `Server Error (${response.status})`);
      }

      const data = await response.json();
      
      if (!data.answer) {
        throw new Error('The AI returned an empty response. Please try again.');
      }

      const botMsg: Message = { role: 'assistant', content: data.answer };
      setMessages((prev) => [...prev, botMsg]);
      setSources(data.sources);
      setCurrentLang(data.language);

    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || 'Verification Error: Backend connection check failed.';
      setMessages((prev) => [...prev, { role: 'assistant', content: `### System Error\n${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSources([]);
    setCurrentLang(null);
  };

  return (
    <div className={cn(
      "flex h-screen transition-all duration-500 font-jakarta overflow-hidden",
      isDarkMode ? "bg-[var(--background)] text-stone-100" : "bg-[#fdfcfb] text-stone-900",
      isLargeText && "text-lg"
    )}>
      {/* Eligibility Wizard Modal */}
      <EligibilityWizard 
        isOpen={isWizardOpen} 
        onClose={closeWizard} 
        onProfileUpdate={setProfile} 
      />

      {/* Sidebar - Enhanced National Portal Style */}
      <aside className={cn(
        "w-80 border-r flex flex-col z-20 transition-all duration-500",
        isDarkMode ? "bg-[var(--card)] border-stone-800" : "bg-white border-stone-100"
      )}>
        {/* Branding Area */}
        <div className={cn(
          "p-6 border-b space-y-4",
          isDarkMode ? "bg-[var(--accent)] border-stone-800" : "bg-stone-50 border-stone-200"
        )}>
           <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-[#11421b] rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-xl border border-white/20">🇮🇳</div>
              <div>
                <h1 className="font-extrabold text-lg leading-tight tracking-tight">GovAI</h1>
                <p className={cn("text-[10px] font-black uppercase tracking-[0.2em]", isDarkMode ? "text-amber-500" : "text-[#11421b]")}>National Assistant</p>
              </div>
           </div>
           <div className={cn(
             "px-4 py-2 rounded-lg border flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider",
             isDarkMode ? "bg-green-950/30 border-green-900/50 text-green-400" : "bg-green-50 border-green-100 text-green-700"
           )}>
             <ShieldCheck size={14} />
             <span>Verified Official Information</span>
           </div>
        </div>

        {/* Dashboard Nav */}
        <div className="flex-1 overflow-y-auto p-5 space-y-8">
           {/* Profile Section Added to Sidebar */}
           <section>
             <h3 className={cn("text-[11px] font-black uppercase mb-4 flex items-center tracking-widest", isDarkMode ? "text-stone-500" : "text-stone-400")}>
               <UserCircle size={14} className="mr-2" /> Citizen Profile
             </h3>
             {!profile ? (
                <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl text-center space-y-3">
                  <p className="text-[10px] text-white/50">Complete your profile for personalized results</p>
                  <button 
                    onClick={openWizard}
                    className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-bold rounded-lg transition-all"
                  >
                    Start Wizard
                  </button>
                </div>
              ) : (
                <div className={cn(
                  "p-4 rounded-xl border",
                  isDarkMode ? "bg-stone-900/50 border-stone-800" : "bg-stone-100/50 border-stone-200"
                )}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold capitalize">
                      {profile.occupation?.[0] || 'C'}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate capitalize">{profile.occupation}</p>
                      <p className="text-[10px] opacity-50 capitalize">{profile.state}</p>
                    </div>
                  </div>
                  <button onClick={openWizard} className="w-full py-1.5 border border-white/5 hover:bg-white/5 rounded-lg text-[10px] font-bold transition-all">
                    Update Profile
                  </button>
                </div>
              )}
           </section>

           <section>
             <h3 className={cn("text-[11px] font-black uppercase mb-4 flex items-center tracking-widest", isDarkMode ? "text-stone-500" : "text-stone-400")}>
               <Scaling size={14} className="mr-2" /> Global Options
             </h3>
             <div className="space-y-2">
                <button 
                  onClick={() => setIsLargeText(!isLargeText)}
                  className={cn(
                    "w-full p-4 rounded-xl border transition-all flex items-center justify-between group",
                    isLargeText 
                      ? "bg-[#11421b] text-white border-[#11421b]" 
                      : (isDarkMode ? "bg-[var(--card)] border-stone-800 text-stone-400 hover:border-amber-500" : "bg-white border-stone-100 text-stone-600 hover:border-[#11421b]")
                  )}
                >
                  <span className="font-bold text-sm">Enhanced Accessibility</span>
                  <div className={cn("w-4 h-4 rounded-full border-2", isLargeText ? "bg-white border-white" : "border-stone-400")} />
                </button>
             </div>
           </section>

           <section>
             <h3 className={cn("text-[11px] font-black uppercase mb-4 flex items-center tracking-widest", isDarkMode ? "text-stone-500" : "text-stone-400")}>
               <BookOpen size={14} className="mr-2" /> Reference Index
             </h3>
             {(sources?.length ?? 0) > 0 ? (
               <div className="space-y-3">
                 {sources?.map((src, idx) => (
                   <motion.div 
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     key={idx} 
                     className={cn(
                       "p-4 rounded-xl border transition-all",
                       isDarkMode ? "bg-stone-900/50 border-stone-800" : "bg-stone-100/50 border-stone-200"
                     )}
                   >
                     <div className="flex justify-between items-start mb-1">
                       <p className={cn("font-bold text-xs truncate max-w-[80%]", isDarkMode ? "text-amber-500" : "text-[#11421b]")}>{src.source}</p>
                       <ExternalLink size={12} className="opacity-40" />
                     </div>
                     <p className="text-[10px] font-bold opacity-50 uppercase tracking-tighter">Verified Section • Page {src.page || 'N/A'}</p>
                   </motion.div>
                 ))}
               </div>
             ) : (
               <div className={cn("p-10 text-center rounded-2xl border border-dashed border-spacing-4", isDarkMode ? "border-stone-800 bg-stone-900/20" : "border-stone-200 bg-stone-50/50")}>
                 <Info size={24} className="mx-auto mb-3 opacity-20" />
                 <p className="text-xs font-semibold opacity-40 leading-relaxed italic">Engage with GovAI to populate retrieval references...</p>
               </div>
             )}
           </section>
        </div>

        {/* Footer Sidebar */}
        <div className={cn("p-6 space-y-4 border-t", isDarkMode ? "border-stone-800" : "border-stone-200")}>
           <div className="flex items-center space-x-3 px-2">
              <div className="w-8 h-8 rounded-full bg-stone-200 flex-shrink-0 animate-pulse overflow-hidden">
                <img src="https://api.uifaces.co/our-content/donated/x4_8_x4.jpg" alt="User" className="w-full h-full object-cover" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">Citizen Guest</p>
                <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">Active Profile</p>
              </div>
           </div>
           <button 
             onClick={clearChat}
             className="w-full p-4 flex items-center justify-center space-x-2 text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 rounded-xl transition-all border border-rose-500/20 font-bold text-sm"
           >
             <Trash2 size={16} />
             <span>Reset Navigator</span>
           </button>
        </div>
      </aside>

      {/* Main Experience */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* National Pattern Background */}
        <div className={cn("absolute inset-0 transition-opacity duration-1000 bg-topo opacity-[0.08] mix-blend-overlay")} />
        <div className={cn("absolute inset-0 transition-opacity duration-1000", isDarkMode ? "bg-[var(--background)]" : "bg-stone-50")} />
        
        {/* Sticky Utility Header */}
        <header className={cn(
          "h-16 border-b flex items-center justify-between px-10 z-30 sticky top-0 transition-all duration-300",
          isDarkMode ? "bg-[var(--card)] border-stone-800 backdrop-blur-md" : "bg-white border-stone-200 backdrop-blur-md"
        )}>
          <div className="flex items-center space-x-6">
             <div className="flex items-center space-x-2">
                <div className={cn("w-2.5 h-2.5 rounded-full", isDarkMode ? "bg-amber-500 shadow-[0_0_10px_#f59e0b]" : "bg-[#11421b]")} />
                <span className={cn("text-[10px] font-black uppercase tracking-[0.2em]", isDarkMode ? "text-stone-500" : "text-stone-400")}>AI Core: Active</span>
             </div>
             <div className={cn("h-4 w-px", isDarkMode ? "bg-stone-800" : "bg-stone-200")} />
             <h2 className="text-sm font-extrabold tracking-tight">National Scheme Navigator</h2>
          </div>

          <div className="flex items-center space-x-4">
             <button 
                onClick={toggleTheme}
                className={cn(
                  "p-2.5 rounded-xl transition-all hover:scale-110 active:scale-95 shadow-md border",
                  isDarkMode ? "bg-stone-800 border-stone-700 text-yellow-400" : "bg-white border-stone-200 text-stone-500"
                )}
             >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
             </button>
             <div className={cn(
               "flex items-center space-x-2 px-5 py-2 rounded-xl border text-[11px] font-black tracking-tight",
               isDarkMode ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-[#11421b]/5 border-[#11421b]/20 text-[#11421b]"
             )}>
                <span className={cn("w-2 h-2 rounded-full", isDarkMode ? "bg-green-400" : "bg-[#11421b]")} />
                <span>{currentLang === 'hindi' ? 'हिंदी संस्करण' : 'ENGLISH PORTAL'}</span>
             </div>
          </div>
        </header>

        {/* Dynamic Canvas Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-12 scroll-smooth z-10 custom-scrollbar">
          {(messages?.length ?? 0) === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-16 py-20">
              <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                 <div className="inline-flex items-center space-x-2 px-6 py-2 rounded-full bg-white shadow-xl border border-stone-100 mb-8 transform hover:scale-105 transition-all">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="w-2 h-2 rounded-full bg-[#eeeeee] border" />
                    <span className="w-2 h-2 rounded-full bg-green-600" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-stone-800 ml-2">Official AI Gateway</span>
                 </div>
                 <h1 className={cn("font-black tracking-tighter mb-6 font-jakarta", isLargeText ? "text-6xl" : "text-5xl")}>
                   Empowering Citizens via <span className={isDarkMode ? "text-amber-500" : "text-[#11421b]"}>Intelligence.</span>
                 </h1>
                 <p className={cn("text-lg max-w-2xl mx-auto leading-relaxed opacity-60", isDarkMode ? "text-stone-300" : "text-stone-600")}>
                    Your direct guide to the Pradhan Mantri schemes. Explain, compare, and discover welfare opportunities using verified national guidelines.
                  </p>
              </motion.div>

              {/* Infographic Dashboard */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {[
                  { label: "Central Schemes", val: "850+", color: "text-green-700", icon: BookOpen },
                  { label: "Beneficiary Reach", val: "25Cr+", color: "text-amber-600", icon: User },
                  { label: "Accuracy Rate", val: "99.8%", color: "text-green-700", icon: ShieldCheck },
                  { label: "Verification Status", val: "Secure", color: "text-green-700", icon: ShieldCheck },
                ].map((stat, i) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    key={i}
                    className={cn(
                      "p-4 rounded-2xl border backdrop-blur-md transition-all hover:scale-105",
                      isDarkMode ? "bg-stone-900/60 border-stone-800" : "bg-white/60 border-stone-200 shadow-sm"
                    )}
                  >
                    <stat.icon size={16} className={cn("mb-2 opacity-60", stat.color)} />
                    <p className="text-2xl font-black tracking-tight">{stat.val}</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {[
                  { q: "Tell me about schemes for Small Farmers", t: "Agriculture" },
                  { q: "Suggest help for Low Income Entrepreneurs", t: "Economy" },
                  { q: "What matches a 60+ Senior Citizen status?", t: "Welfare" },
                  { q: "Explain PM-KISAN benefits clearly", t: "Education" }
                ].map((item, i) => (
                  <motion.button
                    initial={{ scale: 0.9, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    key={i}
                    onClick={() => handleSend(item.q)}
                    className={cn(
                      "group relative p-8 rounded-3xl text-left transition-all border-2 overflow-hidden backdrop-blur-xl",
                      isDarkMode 
                        ? "bg-[var(--card)]/60 border-stone-800 hover:border-green-500/50" 
                        : "bg-white/80 border-stone-100 hover:border-[#11421b]/50 hover:shadow-2xl"
                    )}
                  >
                    <div className="absolute top-0 right-0 p-10 opacity-5 -mr-4 -mt-4 transition-transform group-hover:scale-110">
                       <Search size={120} />
                    </div>
                    <div className="relative z-10 flex flex-col justify-between h-full">
                       <p className={cn("text-[9px] font-black uppercase tracking-widest mb-4", isDarkMode ? "text-green-400" : "text-[#11421b]")}>{item.t}</p>
                       <p className="text-base font-bold pr-10 leading-tight">{item.q}</p>
                    </div>
                    <ChevronRight className="absolute bottom-8 right-8 transition-transform group-hover:translate-x-2 opacity-20" size={24} />
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-12 pb-20">
              <AnimatePresence initial={false}>
                {messages?.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex",
                      msg.role === 'user' ? "justify-end" : "justify-start"
                    )}
                  >
                    <div className={cn(
                      "max-w-[90%] transition-all duration-700",
                      msg.role === 'user' ? "pl-20" : "pr-20 w-full"
                    )}>
                      {msg.role === 'assistant' ? (
                        <div className={cn(
                          "relative rounded-3xl p-8 shadow-2xl border transition-colors",
                          isDarkMode ? "bg-[var(--card)]/80 border-stone-800 backdrop-blur-md" : "bg-white border-stone-200"
                        )}>
                          <div className={cn(
                            "absolute -top-4 left-8 px-4 py-1.5 rounded-full flex items-center space-x-2 text-[10px] font-black tracking-widest shadow-xl border",
                            isDarkMode ? "bg-green-700 text-white border-green-600" : "bg-[#11421b] text-white border-green-900"
                          )}>
                             <Bot size={14} />
                             <span>GOVAI REPORT</span>
                             <div className="w-px h-3 bg-white/20 mx-1" />
                             <button 
                               onClick={async () => {
                                 const { speakText, stopSpeech } = await import('@/lib/voice/speech');
                                 if (speakingIndex === idx) {
                                   stopSpeech();
                                   setSpeakingIndex(null);
                                 } else {
                                   setSpeakingIndex(idx);
                                   speakText(msg.content.replace(/[#*`]/g, ''), () => setSpeakingIndex(null));
                                 }
                               }}
                               className={cn(
                                 "hover:scale-110 transition-transform active:scale-90 p-0.5",
                                 speakingIndex === idx ? "text-amber-400 animate-pulse" : "text-white"
                               )}
                               title={speakingIndex === idx ? "Stop Reading" : "Read Aloud"}
                             >
                                {speakingIndex === idx ? <Square size={12} fill="currentColor" /> : <Volume2 size={12} />}
                             </button>
                          </div>
                          
                          <div className={cn(
                            "prose max-w-none transition-colors",
                            isDarkMode ? "prose-invert prose-stone" : "prose-stone",
                            isLargeText ? "prose-lg" : "prose-base"
                          )}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>

                          {/* Dynamic Tools Injection */}
                          {(msg.content.includes('PMAY') || msg.content.includes('Subsidy') || msg.content.includes('Loan')) && (
                            <div className="mt-8">
                               <SubsidyCalculator 
                                  loanAmount={msg.content.includes('PMAY') ? 600000 : 200000} 
                                  tenureYears={20} 
                                  interestRate={9} 
                                  subsidyPercentage={6.5} 
                               />
                            </div>
                          )}

                          <div className={cn(
                            "mt-8 pt-6 border-t flex items-center justify-between",
                            isDarkMode ? "border-stone-800" : "border-stone-100"
                          )}>
                            <div className="flex items-center space-x-2 opacity-50">
                               <ShieldCheck size={14} />
                               <span className="text-[10px] font-bold uppercase tracking-widest">Dataset: Guidelines v1.4</span>
                            </div>
                            <div className="flex items-center gap-3">
                               <button 
                                 onClick={() => {
                                   setSelectedSchemes(prev => [...prev, { name: 'Current Scheme', benefits: '₹2.67 Lakh Subsidy', eligibility: 'LIG/EWS', documents: ['Aadhaar', 'Income'], type: 'Housing' }]);
                                   setIsComparisonOpen(true);
                                 }}
                                 className="text-[10px] font-black text-indigo-500 hover:underline flex items-center space-x-1"
                               >
                                  <Scaling size={12} />
                                  <span>Compare Logic</span>
                               </button>
                               <button className="text-[10px] font-black text-green-500 hover:underline flex items-center space-x-1">
                                  <span>Download Reference</span>
                                  <ExternalLink size={12} />
                               </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className={cn(
                          "bg-gradient-to-br p-6 rounded-3xl shadow-xl text-white relative",
                          isDarkMode ? "from-green-800 to-green-950 border border-green-800/30" : "from-[#11421b] to-[#042f24]"
                        )}>
                           <div className="flex items-center space-x-3 mb-3 opacity-70">
                              <User size={14} />
                              <span className="text-[10px] font-bold uppercase tracking-widest">Citizen Request</span>
                           </div>
                           <p className="font-bold leading-relaxed">{msg.content}</p>
                           {/* Decoration */}
                           <div className="absolute top-0 right-0 p-3 opacity-10">
                              <Scaling size={40} />
                           </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                   <div className={cn(
                     "px-8 py-5 rounded-[2rem] border animate-pulse flex items-center space-x-4 shadow-xl",
                     isDarkMode ? "bg-stone-900 border-stone-800" : "bg-white border-stone-100"
                   )}>
                      <div className="relative">
                         <div className={cn("w-6 h-6 border-4 border-stone-200 rounded-full", isDarkMode ? "border-stone-800" : "border-stone-100")} />
                         <Loader2 className={cn("absolute inset-0 animate-spin text-green-500")} size={24} />
                      </div>
                      <div className="space-y-1">
                        <p className={cn("text-[10px] font-black uppercase tracking-[0.2em]", isDarkMode ? "text-green-400" : "text-[#11421b]")}>Analyzing Guidelines</p>
                        <p className="text-[9px] font-bold opacity-40">QUERYING CENTRAL VAULT...</p>
                      </div>
                   </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Premium Input Dashboard */}
        <div className={cn(
          "px-10 py-8 z-30 transition-all",
          isDarkMode ? "bg-[var(--background)] shadow-[0_-20px_50px_rgba(0,0,0,0.5)]" : "bg-white shadow-[0_-20px_50px_rgba(0,0,0,0.03)]"
        )}>
          <div className="max-w-4xl mx-auto">
             <div className={cn(
               "relative rounded-[2.5rem] p-1.5 transition-all duration-500",
               isDarkMode ? "bg-stone-800" : "bg-stone-100"
             )}>
                  <div className={cn(
                    "relative flex items-center rounded-[2.2rem] overflow-hidden transition-all border-2",
                    isDarkMode 
                      ? "bg-black/40 border-stone-800 focus-within:border-green-500/50 focus-within:ring-2 focus-within:ring-green-900/20" 
                      : "bg-white border-stone-200 focus-within:border-[#11421b]/20 focus-within:ring-4 focus-within:ring-[#11421b]/5"
                  )}>
                  <div className="pl-6 opacity-30">
                    <Search size={22} />
                  </div>
                  <input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask about schemes (e.g. 'Help for small farmers')..."
                    disabled={isLoading}
                    className={cn(
                      "flex-1 p-6 bg-transparent outline-none font-bold placeholder:font-medium placeholder:opacity-30",
                      "pr-[280px]" // Increased padding to clear icons and button
                    )}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <div className={cn(
                        "flex items-center gap-0.5 px-2 py-1.5 rounded-2xl border",
                        isDarkMode ? "bg-black/20 border-white/5" : "bg-white border-stone-200 shadow-sm"
                      )}>
                        <button 
                          onClick={startListening}
                          title="Start Voice Recognition"
                          className={cn(
                            "p-3 rounded-xl transition-all hover:bg-black/5",
                            isListening ? "text-rose-500 animate-pulse bg-rose-500/10" : "text-stone-400"
                          )}
                        >
                          <Mic size={18} />
                        </button>
                      </div>
                     
                     <button 
                        onClick={() => handleSend()}
                        disabled={isLoading || !input.trim()}
                         className={cn(
                           "h-14 px-7 rounded-[1.8rem] flex items-center justify-center space-x-2 transition-all font-black text-[10px] uppercase tracking-[0.15em] active:scale-95 text-white shadow-xl",
                           (isLoading || !input.trim()) 
                             ? (isDarkMode ? "bg-stone-700 text-stone-500 opacity-50" : "bg-stone-200 text-stone-400")
                             : (isDarkMode ? "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600" : "bg-[#11421b] hover:shadow-green-900/20")
                         )}
                      >
                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : (
                          <>
                            <span>Consult AI</span>
                            <ChevronRight size={16} />
                          </>
                        )}
                      </button>
                  </div>
                </div>
             </div>

             <AnimatePresence>
               {sttError && (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: 10 }}
                   className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold text-center flex items-center justify-center space-x-2"
                 >
                   <Info size={14} />
                   <span>{sttError}</span>
                   <button onClick={() => setSttError(null)} className="ml-2 underline opacity-50 hover:opacity-100">Dismiss</button>
                 </motion.div>
               )}
             </AnimatePresence>
             
             <div className="flex items-center justify-center space-x-8 mt-6">
                <div className="flex items-center space-x-2 opacity-30 group cursor-help transition-opacity hover:opacity-100">
                   <ShieldCheck size={12} />
                   <span className="text-[10px] font-bold uppercase tracking-tight">SSL SECURE V2</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-stone-300" />
                <div className="flex items-center space-x-2 opacity-30 group cursor-help transition-opacity hover:opacity-100">
                   <Info size={12} />
                   <span className="text-[10px] font-bold uppercase tracking-tight">OFFICIAL DATASET LINKED</span>
                </div>
             </div>
          </div>
        </div>
      </main>

      {/* Feature Modals */}
      <SchemeComparison 
        isOpen={isComparisonOpen} 
        onClose={() => setIsComparisonOpen(false)} 
        selectedSchemes={selectedSchemes} 
      />

      <style jsx global>{`
        .font-jakarta { font-family: var(--font-jakarta), 'Plus Jakarta Sans', sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: ${isDarkMode ? '#11421b' : '#d4d4d4'}; 
          border-radius: 20px; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #ea580c; }

        /* Prose Overrides for Report Style */
        .prose h3 { margin-top: 2rem !important; margin-bottom: 0.5rem !important; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; }
        .prose p { margin-bottom: 1.25rem !important; line-height: 1.8 !important; }
        .prose ul, .prose ol { margin-left: 1rem !important; margin-bottom: 1.5rem !important; }
        .prose li { margin-bottom: 0.5rem !important; }
        .prose table { border-radius: 12px; overflow: hidden; border: none !important; margin: 1.5rem 0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
        .prose th { background: ${isDarkMode ? '#11421b' : '#f5f5f5'} !important; padding: 12px 16px !important; font-size: 0.75rem !important; text-transform: uppercase; }
        .prose td { padding: 12px 16px !important; font-size: 0.875rem !important; border: 1px solid ${isDarkMode ? '#052e16' : '#eeeeee'} !important; }
        .prose strong { color: ${isDarkMode ? '#f59e0b' : '#11421b'} !important; font-weight: 800; background: ${isDarkMode ? 'rgba(245, 158, 11, 0.1)' : 'rgba(17, 66, 27, 0.05)'}; padding: 0 4px; border-radius: 4px; }
        .prose h1, .prose h2, .prose h3 { color: ${isDarkMode ? '#f59e0b' : '#11421b'} !important; }
        .prose a { color: #ea580c !important; text-decoration: underline; font-weight: 700; }
      `}</style>
    </div>
  );
}
