import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './useStore';
import {
  loadTransactions,
  sendTransaction,
  checkTransactionStatus,
  clearError,
} from '../store/slices/transactionSlice';
import type { TransactionRequest } from '../types';
import { TIMEOUTS } from '../constants';

export function useTransaction() {
  const dispatch = useAppDispatch();
  const { transactions, pendingTransactions, isLoading, isSending, error } =
    useAppSelector((state) => state.transaction);
  const { activeWallet } = useAppSelector((state) => state.wallet);

  // Check pending transactions periodically
  useEffect(() => {
    if (pendingTransactions.length === 0) return;

    const checkPending = () => {
      pendingTransactions.forEach((tx) => {
        dispatch(checkTransactionStatus(tx.hash));
      });
    };

    // Check immediately
    checkPending();

    // Set up interval
    const interval = setInterval(checkPending, TIMEOUTS.TRANSACTION_POLL);

    return () => clearInterval(interval);
  }, [dispatch, pendingTransactions]);

  // Send transaction
  const send = useCallback(
    async (password: string, tx: TransactionRequest) => {
      if (!activeWallet) {
        throw new Error('No active wallet');
      }

      const result = await dispatch(
        sendTransaction({ address: activeWallet, password, tx })
      ).unwrap();

      return result;
    },
    [dispatch, activeWallet]
  );

  // Load transactions for address
  const load = useCallback(
    (address: string) => {
      dispatch(loadTransactions(address));
    },
    [dispatch]
  );

  // Clear error
  const clearTxError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Get transaction by hash
  const getTransaction = useCallback(
    (hash: string) => {
      return transactions.find((tx) => tx.hash === hash);
    },
    [transactions]
  );

  // Get transactions by type
  const getTransactionsByType = useCallback(
    (type: 'send' | 'receive' | 'contract' | 'stake' | 'unstake') => {
      return transactions.filter((tx) => tx.type === type);
    },
    [transactions]
  );

  return {
    transactions,
    pendingTransactions,
    isLoading,
    isSending,
    error,
    send,
    load,
    clearTxError,
    getTransaction,
    getTransactionsByType,
  };
}
