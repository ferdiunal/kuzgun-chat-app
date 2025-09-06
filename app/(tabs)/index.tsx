import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SearchBar } from '@/components/SearchBar';
import { ChatListItem } from '@/components/ChatListItem';
import { userApi, messageApi } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { socketService } from '@/services/websocket';

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [chats, setChats] = useState<any[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);

  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, token } = useAuthStore();

  const loadConversations = async () => {
    try {
      const data = await messageApi.getConversations();

      if (!Array.isArray(data)) {
        setChats([]);
        return;
      }

      // Veriyi formatla
      const formatted = data.map((msg: any) => {
        // Konuşulan kişi: Eğer gönderen bizsek -> alıcı, değilse -> gönderen
        const otherUser = msg.sender_id === Number(user?.id) ? msg.edges?.receiver : msg.edges?.sender;

        if (!otherUser) return null;

        return {
          id: otherUser.id.toString(), // Chat ID olarak kullanıcı ID'sini kullanıyoruz (User-to-User)
          name: otherUser.name,
          lastMessage: msg.content,
          time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unreadCount: 0, // Şimdilik 0
          avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser.name)}&background=random`,
          isOnline: otherUser.status
        };
      }).filter(Boolean); // null olanları temizle

      setChats(formatted);
    } catch (error) {
      console.error('Sohbetler yüklenemedi:', error);
    } finally {
      setIsLoadingChats(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  // WebSocket Entegrasyonu
  // WebSocket Entegrasyonu
  useEffect(() => {
    if (user && token?.access_token) {
      socketService.connect('ws://localhost:8080/ws', token.access_token);

      const handleMessage = (msg: any) => {
        if (msg.type === 'new_message' || msg.type === 'message_sent') {
          // Yeni mesaj geldiğinde veya gönderildiğinde listeyi güncelle
          console.log('Index: Mesaj alındı, liste güncelleniyor...');
          loadConversations();
        }
      };

      socketService.addMessageListener(handleMessage);

      return () => {
        socketService.removeMessageListener(handleMessage);
      };
    }
  }, [user, token]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (search.trim().length > 0) {
        setIsSearching(true);
        try {
          const results = await userApi.search(search);
          // Sonuçları chate uygun formata çevir
          const formattedResults = results.map((user: any) => ({
            id: user.id.toString(),
            name: user.name,
            lastMessage: user.email, // Alt bilgi olarak email gösterelim
            time: '',
            unreadCount: 0,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`, // Avatar yoksa oluştur
            isOnline: user.status
          }));
          setSearchResults(formattedResults);
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const displayChats = search.length > 0 ? searchResults : chats;

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="border-b border-border/50">
        <View className="flex-row items-center justify-between px-6 pb-4 pt-2">
          <Text className="text-2xl font-bold text-foreground">Mesajlar</Text>
          <Pressable className="size-10 items-center justify-center rounded-full bg-foreground/5 active:bg-foreground/10">
            <IconSymbol name="square.and.pencil" size={24} color="gray" />
          </Pressable>
        </View>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Ara" />
      </View>

      {/* Chat List */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {isSearching || (isLoadingChats && search.length === 0) ? (
          <View className="py-10">
            <ActivityIndicator size="small" />
          </View>
        ) : (
          displayChats.map((chat) => (
            <ChatListItem
              key={chat.id}
              {...chat}
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: chat.id } })}
            />
          ))
        )}

        {/* Bottom padding for floating button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable
        className="absolute bottom-24 right-6 h-14 w-14 items-center justify-center rounded-full bg-primary shadow-xl active:scale-95"
        onPress={() => console.log('New chat')}
      >
        <IconSymbol name="plus.message.fill" size={24} color="white" />
      </Pressable>
    </View>
  );
}
