import { supabase } from '../lib/supabase';
import { Transaction, Budget, SavingsGoal } from '../types';

export const dbService = {
  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert([transaction])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteTransaction(id: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  // Budgets
  async getBudgets(): Promise<Budget[]> {
    const { data, error } = await supabase
      .from('budgets')
      .select('*');
    
    if (error) throw error;
    return data || [];
  },

  async upsertBudget(budget: Budget): Promise<Budget> {
    const { data, error } = await supabase
      .from('budgets')
      .upsert([budget])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteBudget(category: string): Promise<void> {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('category', category);
    
    if (error) throw error;
  },

  // Goals
  async getGoals(): Promise<SavingsGoal[]> {
    const { data, error } = await supabase
      .from('goals')
      .select('*');
    
    if (error) throw error;
    return data || [];
  },

  async addGoal(goal: Omit<SavingsGoal, 'id'>): Promise<SavingsGoal> {
    const { data, error } = await supabase
      .from('goals')
      .insert([goal])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateGoal(id: string, updates: Partial<SavingsGoal>): Promise<SavingsGoal> {
    const { data, error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteGoal(id: string): Promise<void> {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};
