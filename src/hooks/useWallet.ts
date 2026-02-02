import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './useStore';
import {
  loadWallets,
  createWallet,
  importWalletFromMnemonic,
  importWalletFromPrivateKey,
  deleteWallet,
  refreshBalance,
  refreshStakeInfo,
  setActiveWallet,
  setUnlocked,
  markBackedUp,
} from '../store/slices/walletSlice';
import { loadTransactions } from '../store/slices/transactionSlice';
import { TIMEOUTS } from '../constants';

export function useWallet() {
  const dispatch = useAppDispatch();
  const {
    wallets,
    activeWallet,
    balance,
    stakeInfo,
    isLoading,
    isUnlocked,
    error,
  } = useAppSelector((state) => state.wallet);

  // Get active wallet object
  const currentWallet = wallets.find((w) => w.address === activeWallet);

  // Load wallets on mount
  useEffect(() => {
    dispatch(loadWallets());
  }, [dispatch]);

  // Refresh balance periodically when wallet is active
  useEffect(() => {
    if (!activeWallet || !isUnlocked) return;

    // Initial refresh
    dispatch(refreshBalance(activeWallet));
    dispatch(refreshStakeInfo(activeWallet));
    dispatch(loadTransactions(activeWallet));

    // Set up interval
    const interval = setInterval(() => {
      dispatch(refreshBalance(activeWallet));
    }, TIMEOUTS.BALANCE_REFRESH);

    return () => clearInterval(interval);
  }, [dispatch, activeWallet, isUnlocked]);

  // Create new wallet
  const create = useCallback(
    async (name: string, password: string) => {
      const result = await dispatch(createWallet({ name, password })).unwrap();
      return result;
    },
    [dispatch]
  );

  // Import from mnemonic
  const importMnemonic = useCallback(
    async (mnemonic: string, name: string, password: string) => {
      const result = await dispatch(
        importWalletFromMnemonic({ mnemonic, name, password })
      ).unwrap();
      return result;
    },
    [dispatch]
  );

  // Import from private key
  const importPrivateKey = useCallback(
    async (privateKey: string, name: string, password: string) => {
      const result = await dispatch(
        importWalletFromPrivateKey({ privateKey, name, password })
      ).unwrap();
      return result;
    },
    [dispatch]
  );

  // Delete wallet
  const remove = useCallback(
    async (address: string) => {
      await dispatch(deleteWallet(address)).unwrap();
    },
    [dispatch]
  );

  // Switch active wallet
  const switchWallet = useCallback(
    (address: string) => {
      dispatch(setActiveWallet(address));
    },
    [dispatch]
  );

  // Unlock wallet
  const unlock = useCallback(() => {
    dispatch(setUnlocked(true));
  }, [dispatch]);

  // Lock wallet
  const lock = useCallback(() => {
    dispatch(setUnlocked(false));
  }, [dispatch]);

  // Mark wallet as backed up
  const setBackedUp = useCallback(
    (address: string) => {
      dispatch(markBackedUp(address));
    },
    [dispatch]
  );

  // Refresh balance manually
  const refresh = useCallback(() => {
    if (activeWallet) {
      dispatch(refreshBalance(activeWallet));
      dispatch(refreshStakeInfo(activeWallet));
    }
  }, [dispatch, activeWallet]);

  return {
    wallets,
    activeWallet,
    currentWallet,
    balance,
    stakeInfo,
    isLoading,
    isUnlocked,
    error,
    create,
    importMnemonic,
    importPrivateKey,
    remove,
    switchWallet,
    unlock,
    lock,
    setBackedUp,
    refresh,
  };
}
