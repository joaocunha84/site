import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Budget, CATEGORIES } from '../types';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface BudgetManagerProps {
  budgets: Budget[];
  onAdd: (budget: Budget) => void;
  onDelete: (category: string) => void;
}

export default function BudgetManager({ budgets, onAdd, onDelete }: BudgetManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [limit, setLimit] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit) return;
    onAdd({
      category,
      limit: parseFloat(limit),
      spent: 0
    });
    setLimit('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Orçamento por Categoria</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Novo Limite
        </button>
      </div>

      {showAdd && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAdd} 
          className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 appearance-none transition-all font-medium"
              >
                {CATEGORIES.expense.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Limite Mensal</label>
              <input
                type="number"
                placeholder="R$ 0.00"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Cancelar</button>
            <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100">Fixar Orçamento</button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {budgets.map(budget => {
          const progress = Math.min((budget.spent / budget.limit) * 100, 100);
          const isOver = budget.spent > budget.limit;

          return (
            <div key={budget.category} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5 relative group transition-all hover:border-indigo-200">
              <button 
                onClick={() => onDelete(budget.category)}
                className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-rose-50 text-rose-500 rounded-xl"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{budget.category}</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Limite: R$ {budget.limit.toLocaleString('pt-BR')}</p>
                </div>
                {isOver && (
                  <div className="flex items-center gap-1.5 text-rose-600 animate-pulse bg-rose-50 px-3 py-1 rounded-full">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Excedido</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span className={`${isOver ? 'text-rose-600' : 'text-slate-600'}`}>
                    R$ {budget.spent.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-slate-400">{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full transition-colors duration-500 ${isOver ? 'bg-rose-500' : progress > 80 ? 'bg-amber-400' : 'bg-indigo-500'}`}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {budgets.length === 0 && !showAdd && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-300 bg-slate-50/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-xs">Defina seus limites mensais</p>
          </div>
        )}
      </div>
    </div>
  );
}
