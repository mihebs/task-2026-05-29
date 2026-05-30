import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../src/store/useAuthStore';

export default function RootLayout() {
  const token = useAuthStore((state) => state.token);
  const segments = useSegments();
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setIsHydrated(true);
    });

    if (useAuthStore.persist.hasHydrated()) {
      setIsHydrated(true);
    }

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === 'habit';

    if (!token && inAuthGroup) {
      router.replace('/login');
    } else if (token && (segments[0] === 'login' || segments[0] === 'signup' || segments[0] === undefined)) {
      router.replace('/(tabs)');
    }
  }, [token, segments, isHydrated]);

  if (!isHydrated) return null;

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="habit/[id]" options={{ title: 'Detalhes do Hábito' }} />
      <Stack.Screen name="login" options={{ title: 'Entrar', headerShown: false }} />
      <Stack.Screen name="signup" options={{ title: 'Cadastro', headerShown: false }} />
    </Stack>
  );
}
