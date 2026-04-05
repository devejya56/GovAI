"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, CheckCircle, MapPin, Calculator, User as UserIcon, Briefcase, IndianRupee, Camera, FileText, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { STATE_DISTRICT_MAP } from '@/lib/data/districts';
import { createWorker } from 'tesseract.js';
import { UserProfile } from '@/hooks/useUserStore';

interface EligibilityWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdate: (profile: any) => void;
}

const STEPS = [
  { id: 'basic', title: 'Basic Info', icon: UserIcon },
  { id: 'location', title: 'Location', icon: MapPin },
  { id: 'income', title: 'Income & Work', icon: Briefcase },
  { id: 'results', title: 'Results', icon: CheckCircle },
];

export const EligibilityWizard: React.FC<EligibilityWizardProps> = ({ isOpen, onClose, onProfileUpdate }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    state: '',
    district: '',
    pincode: '',
    annualIncome: '',
    occupation: '',
    category: '', // General, OBC, SC, ST
  });

  const [isOCRProcessing, setIsOCRProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);

  const availableDistricts = formData.state ? (STATE_DISTRICT_MAP[formData.state] || []) : [];

  const handleDocumentOCR = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOCRProcessing(true);
    setOcrProgress(0);

    try {
      const worker = await createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') setOcrProgress(Math.round(m.progress * 100));
        }
      });
      
      const { data: { text } } = await worker.recognize(file);
      await worker.terminate();

      console.log("OCR Extracted Text:", text);

      // Simple heuristic for extraction (can be improved with regex)
      const extractedData: Partial<UserProfile> = {};
      
      if (text.toLowerCase().includes('male')) extractedData.gender = 'male';
      else if (text.toLowerCase().includes('female')) extractedData.gender = 'female';

      const ageMatch = text.match(/\b(1[8-9]|[2-9][0-9])\b/);
      if (ageMatch) extractedData.age = ageMatch[0];

      const pinMatch = text.match(/\b\d{6}\b/);
      if (pinMatch) extractedData.pincode = pinMatch[0];

      setFormData(prev => ({ ...prev, ...extractedData }));
      alert("Common fields auto-filled from document!");
    } catch (err) {
      console.error("OCR Failed:", err);
      alert("Failed to read document. Please enter details manually.");
    } finally {
      setIsOCRProcessing(false);
      setOcrProgress(0);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Reset district when state changes
    if (name === 'state') {
      setFormData({ ...formData, state: value, district: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 0));

  const handleSubmit = () => {
    onProfileUpdate(formData);
    nextStep();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-indigo-500/10"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-indigo-500/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Calculator className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Eligibility Wizard</h2>
              <p className="text-sm text-white/50">Find schemes tailored to your profile</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-white/70" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 bg-white/5 flex justify-between border-b border-white/10">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === currentStep;
            const isCompleted = idx < currentStep;
            return (
              <div key={step.id} className="flex items-center gap-2">
                <div className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                  isActive ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : 
                  isCompleted ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/30"
                )}>
                  {isCompleted ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                </div>
                <span className={clsx(
                  "hidden sm:block text-xs font-medium",
                  isActive ? "text-white" : "text-white/30"
                )}>{step.title}</span>
                {idx < STEPS.length - 1 && <div className="hidden sm:block w-8 h-px bg-white/10 mx-2" />}
              </div>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-8 min-h-[300px]">
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div 
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* OCR Upload Section */}
                <div className="p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-[2rem] text-center space-y-4">
                   <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto text-indigo-400">
                      {isOCRProcessing ? <Loader2 className="animate-spin" /> : <FileText size={24} />}
                   </div>
                   <div>
                      <h4 className="text-sm font-black text-white">Smart Auto-fill (Alpha)</h4>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Upload Aadhaar / PAN to fill form instantly</p>
                   </div>
                   
                   <label className={clsx(
                     "inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all",
                     isOCRProcessing ? "bg-stone-800 text-stone-500" : "bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/20"
                   )}>
                      <Camera size={14} />
                      <span>{isOCRProcessing ? `Processing ${ocrProgress}%` : 'Upload & Scan'}</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleDocumentOCR} disabled={isOCRProcessing} />
                   </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-white/70">Age</label>
                    <input 
                      type="number" 
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      placeholder="e.g. 25"
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-white/70">Gender</label>
                    <select 
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="w-full bg-stone-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer appearance-none"
                      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2em' }}
                    >
                      <option value="" className="bg-stone-900">Select</option>
                      <option value="male" className="bg-stone-900">Male</option>
                      <option value="female" className="bg-stone-900">Female</option>
                      <option value="other" className="bg-stone-900">Other</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-white/70">Category</label>
                  <select 
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full bg-stone-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2em' }}
                  >
                    <option value="" className="bg-stone-900">Select Category</option>
                    <option value="general" className="bg-stone-900">General</option>
                    <option value="obc" className="bg-stone-900">OBC</option>
                    <option value="sc" className="bg-stone-900">SC</option>
                    <option value="st" className="bg-stone-900">ST</option>
                  </select>
                </div>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-sm text-white/70">State</label>
                  <select 
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full bg-stone-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2em' }}
                  >
                    <option value="" className="bg-stone-900">Select State</option>
                    {[
                      "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
                      "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
                      "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
                      "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
                      "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
                      "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
                    ].map(state => (
                      <option key={state} value={state.toLowerCase().replace(/\s+/g, '_')} className="bg-stone-900">
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-white/70">District {availableDistricts.length === 0 && <span className="text-white/30">(Select State first)</span>}</label>
                    {availableDistricts.length > 0 ? (
                      <select
                        name="district"
                        value={formData.district}
                        onChange={handleInputChange}
                        className="w-full bg-stone-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer appearance-none"
                        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2em' }}
                      >
                        <option value="" className="bg-stone-900">Select District</option>
                        {availableDistricts.map(d => (
                          <option key={d} value={d} className="bg-stone-900">{d}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        name="district"
                        value={formData.district}
                        onChange={handleInputChange}
                        placeholder="Select a state first"
                        disabled
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white/30 focus:outline-none cursor-not-allowed"
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-white/70">Pincode</label>
                    <input 
                      type="text" 
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      placeholder="6-digit code"
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-sm text-white/70 flex items-center gap-2">
                    Annual Income (₹) <IndianRupee className="w-3 h-3" />
                  </label>
                  <input 
                    type="number" 
                    name="annualIncome"
                    value={formData.annualIncome}
                    onChange={handleInputChange}
                    placeholder="e.g. 500000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-white/70">Occupation</label>
                  <select 
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="w-full bg-stone-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2em' }}
                  >
                    <option value="" className="bg-stone-900">Select Occupation</option>
                    <option value="farmer" className="bg-stone-900">Farmer</option>
                    <option value="student" className="bg-stone-900">Student</option>
                    <option value="self_employed" className="bg-stone-900">Self Employed</option>
                    <option value="salaried" className="bg-stone-900">Salaried</option>
                    <option value="unemployed" className="bg-stone-900">Unemployed</option>
                  </select>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 space-y-4"
              >
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-bold text-white">Profile Saved!</h3>
                <p className="text-white/60 max-w-md mx-auto">
                  Your profile has been updated. I will now suggest schemes specifically for you based on this information.
                </p>
                <button 
                  onClick={onClose}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                >
                  Continue to Chat
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        {currentStep < 3 && (
          <div className="p-6 border-t border-white/10 flex justify-between bg-black/20">
            <button 
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 text-white/50 hover:text-white disabled:opacity-0 transition-all font-medium"
            >
              <ChevronLeft className="w-5 h-5" /> Back
            </button>
            <button 
              onClick={currentStep === 2 ? handleSubmit : nextStep}
              className="flex items-center gap-2 bg-white text-black px-6 py-2 rounded-xl hover:bg-indigo-50 transition-all font-bold"
            >
              {currentStep === 2 ? 'Show Schemes' : 'Next'} <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
