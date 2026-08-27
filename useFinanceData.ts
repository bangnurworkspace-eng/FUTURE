import { useFinance } from '../context/FinanceContext';
import { ProfileType } from '../types';

export function useFinanceData(profile?: ProfileType) {
  const finance = useFinance();
  return finance;
}
