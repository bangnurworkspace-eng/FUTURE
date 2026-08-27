import React from 'react';

export type ProfileType = 'Raihan' | 'Pasangan' | 'Gabungan';
export type ThemeType = 'light' | 'dark' | 'system';

export type TransactionType = 'income' | 'expense' | 'saving';
export type PaymentMethod = 'Cash' | 'QRIS' | 'Transfer' | 'Debit' | 'Kredit';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  date: string; // ISO string
  name?: string;
  amount: number;
  category: string;
  type: TransactionType;
  owner: ProfileType;
  note: string;
  paymentMethod?: PaymentMethod;
  targetId?: string;
}

export interface Target {
  id: string;
  name: string;
  targetAmount: number;
  collectedAmount: number;
  targetDate: string; // ISO string
  owner: ProfileType;
  category?: string;
}

export type FilterPeriod = 'today' | 'yesterday' | '7d' | '30d' | '90d' | '6m' | '1y' | 'custom' | 'month' | 'year';

export interface FilterState {
  period: FilterPeriod;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
}

export interface MetricCardProps {
  title: string;
  value: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  icon: React.ElementType;
}
