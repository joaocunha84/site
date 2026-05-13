import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';
import { Transaction } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  transactions: Transaction[];
}

const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function Dashboard({ transactions }: DashboardProps) {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Data for Category Pie Chart
  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any[], t) => {
      const existing = acc.find(item => item.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name: t.category, value: t.amount });
      }
      return acc;
    }, []);

  // Data for Monthly Bar Chart
  const last7Days = [...Array(7)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const income = transactions
      .filter(t => t.type === 'income' && t.date === dateStr)
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === 'expense' && t.date === dateStr)
      .reduce((acc, t) => acc + t.amount, 0);

    return {
      name: format(date, 'EE', { locale: ptBR }),
      income,
      expense,
      date
    };
  }).reverse();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-fr">
        {/* Main Balanced Summary Card */}
        <div className="md:col-span-4 bg-indigo-700 rounded-3xl p-6 text-white flex flex-col justify-between relative overflow-hidden shadow-xl shadow-indigo-100 min-h-[220px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 rounded-full -mr-16 -mt-16 opacity-50"></div>
          <div className="z-10">
            <p className="text-indigo-200 text-sm font-medium uppercase tracking-widest">Saldo Total</p>
            <h2 className="text-4xl font-bold mt-2">R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
          </div>
          <div className="z-10 flex gap-6 border-t border-indigo-500 pt-6">
            <div className="flex-1">
              <p className="text-indigo-200 text-[10px] uppercase font-bold tracking-widest mb-1">Receitas</p>
              <p className="font-bold text-lg">+ R$ {totalIncome.toLocaleString('pt-BR')}</p>
            </div>
            <div className="flex-1">
              <p className="text-indigo-200 text-[10px] uppercase font-bold tracking-widest mb-1">Despesas</p>
              <p className="font-bold text-lg">- R$ {totalExpense.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </div>

        {/* Small Summary Metrics */}
        <div className="md:col-span-8 flex flex-col md:flex-row gap-6">
          <div className="flex-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="p-3 bg-indigo-50 rounded-xl w-fit">
              <ArrowUpCircle className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Renda Mensal</p>
              <p className="text-2xl font-bold text-slate-800">R$ {totalIncome.toLocaleString('pt-BR')}</p>
            </div>
          </div>
          <div className="flex-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="p-3 bg-slate-50 rounded-xl w-fit">
              <ArrowDownCircle className="w-6 h-6 text-slate-900" />
            </div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Gastos Mensais</p>
              <p className="text-2xl font-bold text-slate-800">R$ {totalExpense.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Chart */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-slate-800">Fluxo Semanal</h3>
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-indigo-500 rounded-full"></span> Entrada</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-slate-200 rounded-full"></span> Saída</span>
            </div>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Days}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontFamily: 'Inter' }}
                />
                <Bar dataKey="income" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="expense" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Chart */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-xl font-bold text-slate-800 mb-8">Gasto por Categoria</h3>
          <div className="flex-1 flex items-center gap-8">
            <div className="h-[200px] w-1/2">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-300">
                  Sem dados
                </div>
              )}
            </div>
            <div className="flex-1 grid grid-cols-1 gap-3">
              {categoryData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-sm text-slate-600 font-medium group-hover:text-slate-900 transition-colors">{item.name}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">R$ {item.value.toLocaleString('pt-BR')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
