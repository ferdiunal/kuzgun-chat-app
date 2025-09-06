import React from 'react';
import { View, TextInput } from 'react-native';
import { IconSymbol } from './ui/icon-symbol';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = "Ara" }: SearchBarProps) {
    return (
        <View className="px-4 py-3">
            <View className="flex-row items-center rounded-xl bg-foreground/5 h-10 px-4">
                <IconSymbol name="magnifyingglass" size={20} color="gray" />
                <TextInput
                    className="flex-1 text-foreground ml-2 text-[15px] font-normal"
                    placeholder={placeholder}
                    placeholderTextColor="gray"
                    value={value}
                    onChangeText={onChangeText}
                    autoCorrect={false}
                />
            </View>
        </View>
    );
}
