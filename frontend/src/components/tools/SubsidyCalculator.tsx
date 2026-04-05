import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { IndianRupee, TrendingUp, Info } from 'lucide-react';

interface CalculatorProps {
  loanAmount: number;
  tenureYears: number;
  interestRate: number;
  subsidyPercentage: number;
}

export const SubsidyCalculator: React.FC<CalculatorProps> = ({
  loanAmount,
  tenureYears,
  interestRate,
  subsidyPercentage,
}) => {
  const annualRate = interestRate / 100;
  const monthlyRate = annualRate / 12;
  const numberOfPayments = tenureYears * 12;

  // Standard EMI Calculation: [P x R x (1+R)^N]/[(1+R)^N-1]
  const emiWithoutSubsidy =
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
    (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

  const totalInterestWithoutSubsidy = emiWithoutSubsidy * numberOfPayments - loanAmount;
  
  // Subsidy Calculation (e.g. Interest Subvention like PMAY)
  const effectiveRate = Math.max(0, (interestRate - subsidyPercentage) / 100);
  const effectiveMonthlyRate = effectiveRate / 12;
  
  const emiWithSubsidy = effectiveMonthlyRate > 0 
    ? (loanAmount * effectiveMonthlyRate * Math.pow(1 + effectiveMonthlyRate, numberOfPayments)) /
      (Math.pow(1 + effectiveMonthlyRate, numberOfPayments) - 1)
    : loanAmount / numberOfPayments;

  const totalInterestWithSubsidy = emiWithSubsidy * numberOfPayments - loanAmount;
  const totalSavings = (emiWithoutSubsidy - emiWithSubsidy) * numberOfPayments;

  const chartData = [
    { name: 'Your Interest', value: Math.round(totalInterestWithSubsidy) },
    { name: 'Govt Subsidy', value: Math.round(totalSavings) },
    { name: 'Principal', value: loanAmount },
  ];

  const COLORS = ['#ef4444', '#22c55e', '#6366f1'];

  return (
    <div className="bg-stone-900/50 border border-white/10 rounded-3xl p-6 space-y-6 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-green-500/10 rounded-lg">
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <h3 className="text-lg font-bold text-white">Subsidy Impact Calculator</h3>
        </div>
        <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 flex items-center gap-1.5">
          <Info size={12} className="text-white/40" />
          <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Estimates Only</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1c1917', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
             <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Total Savings</p>
             <div className="flex items-baseline gap-2">
                <IndianRupee size={18} className="text-green-500" />
                <p className="text-3xl font-black text-white">{Math.round(totalSavings).toLocaleString('en-IN')}</p>
             </div>
             <p className="text-[10px] font-bold text-green-500 mt-1">Direct Government Benefit</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[9px] font-bold text-white/40 uppercase mb-1">Monthly EMI</p>
                <p className="text-sm font-bold text-white">₹{Math.round(emiWithSubsidy).toLocaleString('en-IN')}</p>
             </div>
             <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[9px] font-bold text-white/40 uppercase mb-1">Total Payable</p>
                <p className="text-sm font-bold text-white">₹{Math.round(emiWithSubsidy * numberOfPayments).toLocaleString('en-IN')}</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
