import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, TextInput, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { userApi, messageApi } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { socketService } from '@/services/websocket';

export default function ChatScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [otherUser, setOtherUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { colorScheme } = useColorScheme();
    const { user, token } = useAuthStore();
    const flatListRef = useRef<FlatList>(null);
    const isDark = colorScheme === 'dark';

    useEffect(() => {
        const loadData = async () => {
            try {
                const [userData, history] = await Promise.all([
                    userApi.getUser(Number(id)),
                    messageApi.getChatHistory(Number(id))
                ]);

                // console.log('Chat History:', history); 
                setOtherUser(userData);

                if (Array.isArray(history)) {
                    setMessages(history.reverse());
                } else {
                    console.warn('Chat history is not an array, setting empty.');
                    setMessages([]);
                }
            } catch (error: any) {
                console.error('Chat data loading failed:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            loadData();
        }
    }, [id]); // Sadece id değiştiğinde yükle

    useEffect(() => {
        if (user && token?.access_token) {
            socketService.connect('ws://localhost:8080/ws', token.access_token);

            const handleWebSocketMessage = (msg: any) => {
                // console.log(msg)
                if (msg.type === 'new_message' || msg.type === 'message_sent') {
                    const payload = msg.payload;
                    // Mesaj bu sohbetle mi ilgili?
                    const isRelated =
                        (payload.sender_id === Number(id) && payload.receiver_id === Number(user.id)) ||
                        (payload.sender_id === Number(user.id) && payload.receiver_id === Number(id));

                    if (isRelated) {
                        setMessages((prev) => [...prev, payload]); // Yeni mesajları sona ekle
                        // Scroll to bottom
                        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
                    }
                }
            };

            socketService.addMessageListener(handleWebSocketMessage);

            return () => {
                socketService.removeMessageListener(handleWebSocketMessage);
            };
        }
    }, [user, token, id]);

    const sendMessage = () => {
        if (!message.trim()) return;

        const payload = {
            receiver_id: Number(id),
            content: message
        };

        socketService.send({
            type: 'send_message',
            payload: payload
        });

        setMessage('');
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMe = item.sender_id === Number(user?.id);
        const time = new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (isMe) {
            return (
                <View className="flex-row justify-end mb-4 px-4">
                    <View className="items-end max-w-[85%]">
                        <View className="bg-primary px-4 py-2.5 rounded-[20px] rounded-br-sm shadow-sm">
                            <Text className="text-white text-[15px] leading-relaxed font-display">
                                {item.content}
                            </Text>
                        </View>
                        <View className="flex-row items-center mt-1 mr-1 space-x-1">
                            <Text className="text-[10px] font-medium text-muted-foreground">
                                {time}
                            </Text>
                            {/* isRead mantığı backend'de varsa eklenebilir */}
                            <IconSymbol name="checkmark" size={14} color="#137fec" />
                        </View>
                    </View>
                </View>
            );
        }

        return (
            <View className="flex-row items-end mb-4 px-4">
                <Image
                    source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.name || 'User')}&background=random` }}
                    className="w-8 h-8 rounded-full mb-1 mr-2 bg-muted/20"
                    contentFit="cover"
                />
                <View className="items-start max-w-[85%]">
                    <View className="bg-[#262626] dark:bg-[#262626] bg-white px-4 py-2.5 rounded-[20px] rounded-bl-sm shadow-sm border border-border/5">
                        <Text className="text-foreground dark:text-white text-[15px] leading-relaxed font-display">
                            {item.content}
                        </Text>
                    </View>
                    <Text className="text-[10px] font-medium text-muted-foreground ml-1 mt-1">
                        {time}
                    </Text>
                </View>
            </View>
        );
    };

    if (isLoading) {
        return (
            <View className="flex-1 items-center justify-center bg-background">
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-background">
                {/* Header */}
                <View
                    className="border-b border-white/5 bg-background/90 z-20"
                    style={{ paddingTop: insets.top }}
                >
                    <View className="h-16 flex-row items-center justify-between px-4">
                        <View className="flex-row items-center gap-2">
                            <Pressable
                                onPress={() => router.back()}
                                className="-ml-2 p-2 active:opacity-70"
                            >
                                <IconSymbol name="chevron.left" size={32} color={isDark ? "white" : "#007AFF"} />
                            </Pressable>

                            <View className="flex-row items-center gap-3">
                                <View className="relative">
                                    <Image
                                        source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.name || 'User')}&background=random` }}
                                        className="w-10 h-10 rounded-full border border-white/10"
                                    />
                                    {otherUser?.status && (
                                        <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                                    )}
                                </View>

                                <View>
                                    <Text className="text-foreground text-[15px] font-bold leading-tight">{otherUser?.name || 'User'}</Text>
                                    <Text className="text-muted-foreground text-[11px] font-medium">
                                        {otherUser?.status ? 'Online' : 'Offline'}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <Pressable className="p-2 active:opacity-70">
                            <IconSymbol name="ellipsis" size={24} color={isDark ? "#a1a1aa" : "#71717a"} />
                        </Pressable>
                    </View>
                </View>

                {/* Messages */}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ paddingBottom: 20, paddingTop: 20 }}
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                />

                {/* Input Area */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
                >
                    <View
                        className="border-t border-white/5 bg-background pb-8 pt-3 px-4"
                        style={{ paddingBottom: insets.bottom + 10 }}
                    >
                        <View className="flex-row items-center gap-3">
                            <Pressable className="items-center justify-center active:opacity-70">
                                <IconSymbol name="plus" size={28} color="#137fec" />
                            </Pressable>

                            <View className="flex-1 bg-[#1c1c1e] dark:bg-[#1c1c1e] bg-muted/10 rounded-[20px] flex-row items-center px-4 py-2 border border-white/5">
                                <TextInput
                                    value={message}
                                    onChangeText={setMessage}
                                    placeholder="Type a message..."
                                    placeholderTextColor="#71717a"
                                    className="flex-1 text-[15px] text-foreground dark:text-white py-2"
                                    multiline
                                />
                                <Pressable className="ml-2 active:opacity-70">
                                    <IconSymbol name="face.smiling" size={20} color="#71717a" />
                                </Pressable>
                            </View>

                            <Pressable
                                onPress={sendMessage}
                                className="items-center justify-center active:scale-95 transition-transform"
                                disabled={!message.trim()}
                            >
                                <IconSymbol
                                    name="paperplane.fill"
                                    size={28}
                                    color={message.trim() ? "#137fec" : "#52525b"}
                                />
                            </Pressable>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </>
    );
}
