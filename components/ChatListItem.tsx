import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';

interface ChatListItemProps {
    name: string;
    lastMessage: string;
    time: string;
    unreadCount?: number;
    avatarUrl: string;
    isOnline?: boolean;
    onPress?: () => void;
}

export function ChatListItem({
    name,
    lastMessage,
    time,
    unreadCount,
    avatarUrl,
    isOnline,
    onPress,
}: ChatListItemProps) {
    return (
        <Pressable
            onPress={onPress}
            className="active:bg-foreground/5 transition-colors"
        >
            <View className="flex-row items-center px-4 py-3 min-h-[84px]">
                <View className="relative">
                    <Image
                        source={{ uri: avatarUrl }}
                        className="h-14 w-14 rounded-full ring-1 ring-foreground/10"
                        contentFit="cover"
                    />
                    {isOnline && (
                        <View className="absolute bottom-0.5 right-0.5 size-3 rounded-full border-2 border-background bg-green-500" />
                    )}
                </View>

                <View className="flex-1 ml-4 justify-center">
                    <View className="flex-row justify-between items-center">
                        <Text className="text-foreground text-[16px] font-bold" numberOfLines={1}>
                            {name}
                        </Text>
                        <Text className={`text-[12px] ${unreadCount ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                            {time}
                        </Text>
                    </View>

                    <View className="flex-row justify-between items-center mt-1">
                        <Text className="text-muted-foreground text-[14px] font-normal flex-1 mr-2" numberOfLines={1}>
                            {lastMessage}
                        </Text>
                        {unreadCount ? (
                            <View className="size-5 items-center justify-center rounded-full bg-primary">
                                <Text className="text-[10px] text-white font-bold">{unreadCount}</Text>
                            </View>
                        ) : null}
                    </View>
                </View>
            </View>
            <View className="ml-20 mr-4 h-[1px] bg-border" />
        </Pressable>
    );
}
