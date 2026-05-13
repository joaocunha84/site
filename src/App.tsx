/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart as PieChartIcon, 
  Target as TargetIcon,
  Plus,
  Bell,
  User,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, Budget, SavingsGoal } from './types';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import BudgetManager from './components/BudgetManager';
import SavingsGoals from './components/SavingsGoals';
import { cn } from './lib/utils';
import { dbService } from './services/dbService';

type Tab = 'dashboard' | 'transactions' | 'budgets' | 'goals';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Persistence state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);

  // Load data from Supabase
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
          throw new Error('Configuração do Supabase ausente ou incorreta. No Easypanel, você deve adicionar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY na aba "Build Arguments" do seu serviço.');
        }

        const [tData, bData, gData] = await Promise.all([
          dbService.getTransactions(),
          dbService.getBudgets(),
          dbService.getGoals()
        ]);
        setTransactions(tData);
        setBudgets(bData);
        setGoals(gData as SavingsGoal[]);
      } catch (err: any) {
        console.error('Error loading data:', err);
        let msg = err.message || 'Falha ao conectar com o banco de dados.';
        if (err.code === 'PGRST116' || err.message?.includes('relation') || err.message?.includes('does not exist')) {
          msg = 'Tabelas não encontradas no Supabase. Verifique se as tabelas "transactions", "budgets" e "goals" foram criadas no seu banco de dados.';
        }
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Handlers
  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    try {
      const newTransaction = await dbService.addTransaction(t);
      setTransactions(prev => [newTransaction, ...prev]);

      // Update budget if it exists - the budget spent is calculation-based or direct update?
      // In the previous version it was local state update. 
      // Using Supabase logic, we might want to refresh budgets or update them.
      if (t.type === 'expense') {
        const budget = budgets.find(b => b.category === t.category);
        if (budget) {
          const updatedBudget = await dbService.upsertBudget({
            ...budget,
            spent: budget.spent + t.amount
          });
          setBudgets(prev => prev.map(b => b.category === t.category ? updatedBudget : b));
        }
      }
    } catch (error: any) {
      console.error('Error adding transaction:', error);
      alert('Erro ao salvar transação: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      const t = transactions.find(item => item.id === id);
      await dbService.deleteTransaction(id);
      
      if (t && t.type === 'expense') {
        const budget = budgets.find(b => b.category === t.category);
        if (budget) {
          const updatedBudget = await dbService.upsertBudget({
            ...budget,
            spent: Math.max(0, budget.spent - t.amount)
          });
          setBudgets(prev => prev.map(b => b.category === t.category ? updatedBudget : b));
        }
      }
      setTransactions(prev => prev.filter(item => item.id !== id));
    } catch (error: any) {
      console.error('Error deleting transaction:', error);
      alert('Erro ao excluir transação: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const addBudget = async (b: Budget) => {
    try {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category)
        .reduce((acc, t) => acc + t.amount, 0);
      
      const newBudget = await dbService.upsertBudget({ ...b, spent });
      setBudgets(prev => {
        const filtered = prev.filter(item => item.category !== b.category);
        return [...filtered, newBudget];
      });
    } catch (error: any) {
      console.error('Error adding budget:', error);
      alert('Erro ao salvar orçamento: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const deleteBudget = async (category: string) => {
    try {
      await dbService.deleteBudget(category);
      setBudgets(prev => prev.filter(item => item.category !== category));
    } catch (error: any) {
      console.error('Error deleting budget:', error);
      alert('Erro ao excluir orçamento: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const addGoal = async (g: Omit<SavingsGoal, 'id'>) => {
    try {
      const newGoal = await dbService.addGoal(g);
      setGoals(prev => [...prev, newGoal as SavingsGoal]);
    } catch (error: any) {
      console.error('Error adding goal:', error);
      alert('Erro ao criar meta: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const updateGoal = async (id: string, amount: number) => {
    try {
      const goal = goals.find(g => g.id === id);
      if (goal) {
        const updatedGoal = await dbService.updateGoal(id, {
          currentAmount: goal.currentAmount + amount
        });
        setGoals(prev => prev.map(g => g.id === id ? (updatedGoal as SavingsGoal) : g));
      }
    } catch (error: any) {
      console.error('Error updating goal:', error);
      alert('Erro ao atualizar meta: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await dbService.deleteGoal(id);
      setGoals(prev => prev.filter(item => item.id !== id));
    } catch (error: any) {
      console.error('Error deleting goal:', error);
      alert('Erro ao excluir meta: ' + (error.message || 'Erro desconhecido'));
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transações', icon: Receipt },
    { id: 'budgets', label: 'Orçamentos', icon: PieChartIcon },
    { id: 'goals', label: 'Metas', icon: TargetIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-900 overflow-hidden">
      {/* Sidebar - Navigation Rail Style */}
      <aside className="hidden lg:flex w-20 bg-white border-r border-slate-200 flex-col items-center py-8 gap-8 fixed h-full z-40">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
          <div className="w-5 h-5 border-2 border-white rounded-sm"></div>
        </div>

        <nav className="flex flex-col gap-6 mt-8">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "w-10 h-10 flex items-center justify-center rounded-xl transition-all relative group",
                activeTab === item.id 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
              )}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-indicator" 
                  className="absolute -right-10 w-1.5 h-6 bg-indigo-600 rounded-l-full" 
                />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <button className="w-10 h-10 bg-slate-100 rounded-full border-2 border-slate-200 flex items-center justify-center overflow-hidden grayscale hover:grayscale-0 transition-all">
            <User className="w-5 h-5 text-slate-400" />
          </button>
          <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-20 p-8 pb-24 lg:pb-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
            <p className="text-slate-500 font-medium">Bem-vindo de volta. Seu fluxo financeiro está equilibrado.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-semibold items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </div>
            <button 
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Nova Transação
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] text-center"
            >
              <p className="text-rose-600 font-bold mb-2">Ops! Algo deu errado.</p>
              <p className="text-rose-400 text-sm">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-6 px-6 py-2 bg-rose-600 text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-lg shadow-rose-100"
              >
                Tentar Novamente
              </button>
            </motion.div>
          ) : loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center h-64"
            >
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {activeTab === 'dashboard' && <Dashboard transactions={transactions} />}
              {activeTab === 'transactions' && <TransactionList transactions={transactions} onDelete={deleteTransaction} />}
              {activeTab === 'budgets' && <BudgetManager budgets={budgets} onAdd={addBudget} onDelete={deleteBudget} />}
              {activeTab === 'goals' && <SavingsGoals goals={goals} onAdd={addGoal} onUpdate={updateGoal} onDelete={deleteGoal} />}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Bar for Mobile */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around p-4 lg:hidden z-40 backdrop-blur-md bg-white/80">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                activeTab === item.id ? "text-indigo-600" : "text-slate-400"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] uppercase font-bold tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>
      </main>

      <AnimatePresence>
        {showForm && (
          <TransactionForm 
            onAdd={addTransaction} 
            onClose={() => setShowForm(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
