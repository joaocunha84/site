import React, { useState } from 'react';
import { Target, TrendingUp, Plus, Trash2 } from 'lucide-react';
import { SavingsGoal } from '../types';
import { motion } from 'motion/react';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAdd: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdate: (id: string, amount: number) => void;
  onDelete: (id: string) => void;
}

export default function SavingsGoals({ goals, onAdd, onUpdate, onDelete }: SavingsGoalsProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newTarget) return;
    onAdd({
      name: newName,
      targetAmount: parseFloat(newTarget),
      currentAmount: 0
    });
    setNewName('');
    setNewTarget('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Metas de Economia</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Nova Meta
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
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nome da Meta</label>
              <input
                type="text"
                placeholder="Ex: Viagem Japão"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Valor Objetivo</label>
              <input
                type="number"
                placeholder="R$ 0.00"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium transition-all"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Cancelar</button>
            <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700">Criar Meta</button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map(goal => {
          const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
          return (
            <div key={goal.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between relative group transition-all hover:border-indigo-200 min-h-[220px]">
              <button 
                onClick={() => onDelete(goal.id)}
                className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-rose-50 text-rose-500 rounded-xl"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-2xl">
                  {goal.name.toLowerCase().includes('viagem') ? '🏝️' : goal.name.toLowerCase().includes('carro') ? '🚗' : '🛡️'}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{goal.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Meta: R$ {goal.targetAmount.toLocaleString('pt-BR')}</p>
                </div>
              </div>

              <div className="space-y-3 mt-auto">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600">R$ {goal.currentAmount.toLocaleString('pt-BR')}</span>
                  <span className="text-slate-400">{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-indigo-500 rounded-full"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-50">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="R$ adicionar..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = parseFloat((e.target as HTMLInputElement).value);
                        if (!isNaN(val)) {
                          onUpdate(goal.id, val);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                    className="flex-1 text-[10px] font-bold bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-300"
                  />
                </div>
              </div>
            </div>
          );
        })}

        {goals.length === 0 && !showAdd && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-300 bg-slate-50/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <Target className="w-12 h-12 mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-xs">Acompanhe seus planos de longo prazo</p>
          </div>
        )}
      </div>
    </div>
  );
}
