import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useSegments, useRouter, useGlobalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';
import * as Notifications from 'expo-notifications';
import '../global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '../store/authStore';
import { authApi } from '@/services/api';
import { socketService } from '@/services/websocket';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const unstable_settings = {
  anchor: '(tabs)',
  userInterfaceStyle: 'automatic',
};

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const segments = useSegments();
  const { isAuthenticated, setAuth, logout, token } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { id } = useGlobalSearchParams();

  const checkAuth = useCallback(async () => {
    if (token?.access_token) {
      try {
        const userData = await authApi.getMe();
        // Backend'den dönen veriyi store yapısına uyarla
        setAuth({
          id: String(userData.id),
          email: userData.email,
          fullName: userData.name,
          avatarUrl: userData.avatarUrl,
        }, token);
      } catch (error) {
        console.error('Auth check failed:', error);
        logout();
      }
    }
    setIsLoading(false);
  }, [token, setAuth, logout]);


  useEffect(() => {
    setIsMounted(true);
    checkAuth();
  }, []);

  useEffect(() => {
    if (!isMounted || isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, segments, isMounted, isLoading]);

  // Bildirim İzinleri
  useEffect(() => {
    (async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      console.log('Bildirim İzni Durumu:', status);
      if (status !== 'granted') {
        console.log('Bildirim izni verilmedi!');
      }
    })();
  }, []);

  // WebSocket Bildirim Dinleyicisi
  useEffect(() => {
    const handleNotificationMessage = async (msg: any) => {
      if (msg.type === 'new_message') {
        const payload = msg.payload;
        const senderId = payload.sender_id;

        console.log('Bildirim Kontrolü:', {
          msgType: msg.type,
          senderId,
          currentSegments: segments,
          currentChatId: id,
          content: payload.content
        });

        // Segment kontrolünü biraz esnek yapalım.
        const isChatScreen = segments.some(s => s === 'chat');
        const isChattingWithSender = isChatScreen && String(id) === String(senderId);

        console.log('Bildirim Kararı:', { isChatScreen, isChattingWithSender });

        if (!isChattingWithSender) {
          console.log('Bildirim Gösteriliyor...');
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Yeni Mesaj',
              body: payload.content,
              data: { url: `/chat/${senderId}` },
            },
            trigger: null, // Hemen göster
          });
        } else {
          console.log('Kullanıcı zaten sohbette, bildirim gösterilmedi.');
        }
      }
    };

    socketService.addMessageListener(handleNotificationMessage);
    return () => socketService.removeMessageListener(handleNotificationMessage);
  }, [id, segments]);

  // Bildirime tıklanma olayı
  const lastNotificationResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (lastNotificationResponse && lastNotificationResponse.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      const url = lastNotificationResponse.notification.request.content.data.url;
      if (url) {
        router.push(url);
      }
    }
  }, [lastNotificationResponse]);

  if (!isMounted || isLoading) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)/login" options={{ animation: 'fade_from_bottom' }} />
          <Stack.Screen name="(auth)/register" options={{ animation: 'fade_from_bottom' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal', headerShown: true }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
