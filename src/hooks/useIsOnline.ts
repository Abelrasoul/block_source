import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

export const useIsOnline = () => {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sub = NetInfo.addEventListener(state => {
      // setOnline(Boolean(state.isConnected && state.isInternetReachable));
      setOnline(Boolean(state.isConnected));
      onlineManager.setOnline(!!state.isConnected)
    });
    return () => sub && sub();
  }, []);
  return online;
};