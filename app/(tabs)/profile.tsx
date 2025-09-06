import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'expo-router';
import { authApi } from '@/services/api';
import { socketService } from '@/services/websocket';

export default function ProfileScreen() {
    const { colorScheme } = useColorScheme();
    const { user, logout } = useAuthStore();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await authApi.logout();
        } catch (error) {
            console.error('Logout failed:', error);
        }
        socketService.disconnect();
        logout();
        router.replace('/(auth)/login');
    };

    const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
        <View className="mb-8">
            <Text className="text-zinc-500 dark:text-zinc-500 text-xs font-bold uppercase tracking-widest ml-4 mb-3">
                {title}
            </Text>
            <View className="bg-zinc-50 dark:bg-dark-field rounded-3xl overflow-hidden border border-zinc-200 dark:border-subtle-border">
                {children}
            </View>
        </View>
    );

    const ListItem = ({ icon, label, rightElement, border = true }: { icon: string; label: string; rightElement?: React.ReactNode; border?: boolean }) => (
        <TouchableOpacity className={`flex-row items-center px-5 py-4 active:bg-zinc-100 dark:active:bg-zinc-800/50 ${border ? 'border-b border-zinc-100 dark:border-subtle-border/50' : ''}`}>
            <MaterialCommunityIcons name={icon as any} size={24} color={colorScheme === 'dark' ? '#a1a1aa' : '#71717a'} />
            <Text className="ml-4 flex-1 text-foreground dark:text-white font-medium">{label}</Text>
            {rightElement || <MaterialCommunityIcons name="chevron-right" size={24} color="#52525b" />}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-deep-charcoal">
            <View className="h-14 flex-row items-center justify-between px-8">
                <TouchableOpacity className="flex-row items-center -ml-2">
                    <MaterialCommunityIcons name="chevron-left" size={24} color="#137fec" />
                    <Text className="text-primary font-medium text-base">Back</Text>
                </TouchableOpacity>
                <Text className="font-semibold text-base text-foreground dark:text-white">Profile</Text>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-6 pb-10">
                <View className="items-center mb-10">
                    <View className="relative">
                        <View className="w-32 h-32 rounded-full border-2 border-zinc-200 dark:border-subtle-border overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                            <Image
                                source={{ uri: user?.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9AL5-5Zc-hHMxYl8OPZFUoS2sCgKQ6kKD2fuQw-JuAiYjwp5EngHyx4Z4fGqZ0lYn9_ikUmLfp7C7V3kxkaKMFAw3HXTwWrrOn8Arfxy9HLNgH9j5gbnQi7v8IiHZb0DhcnLZjCU0xSwR7sbOXriTqsTE-faLWWC-haP4Lkrkn1JnBgsxCUisXIA1e83yprt9hw7AUOB43jWSGT4yLVg3JyfL8exGuV0u8CFEo8FedSbEDMNelczFrTc9Z19h2jaGot80BqPrtPuw' }}
                                className="w-full h-full"
                            />
                        </View>
                        <TouchableOpacity className="absolute bottom-0 right-0 bg-primary w-10 h-10 rounded-full border-4 border-white dark:border-deep-charcoal items-center justify-center shadow-lg active:scale-90">
                            <MaterialCommunityIcons name="pencil" size={18} color="white" />
                        </TouchableOpacity>
                    </View>
                    <Text className="mt-6 text-2xl font-bold tracking-tight text-foreground dark:text-white">
                        {user?.fullName || 'Alex Rivers'}
                    </Text>
                    <View className="flex-row items-center mt-1">
                        <View className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                        <Text className="text-sm font-medium text-zinc-500 dark:text-light-gray">Available</Text>
                    </View>
                </View>

                <Section title="Account">
                    <ListItem icon="account" label="Personal Information" />
                    <ListItem icon="shield-check" label="Security" border={false} />
                </Section>

                <Section title="Settings">
                    <ListItem icon="bell" label="Notifications" />
                    <ListItem icon="lock" label="Privacy" />
                    <ListItem
                        icon="palette"
                        label="Appearance"
                        border={false}
                        rightElement={
                            <View className="flex-row items-center">
                                <Text className="text-zinc-500 text-sm mr-2">{colorScheme === 'dark' ? 'Dark' : 'Light'}</Text>
                                <MaterialCommunityIcons name="chevron-right" size={24} color="#52525b" />
                            </View>
                        }
                    />
                </Section>

                <Section title="Help & Support">
                    <ListItem icon="help-circle" label="Help Center" />
                    <ListItem icon="information" label="About" border={false} />
                </Section>

                <TouchableOpacity
                    onPress={handleLogout}
                    className="w-full bg-red-500/10 active:bg-red-500/20 rounded-3xl border border-red-500/20 items-center justify-center flex-row h-16 mt-12 mb-10"
                >
                    <MaterialCommunityIcons name="logout" size={24} color="#ef4444" className="mr-2" />
                    <Text className="text-red-500 font-bold text-lg ml-2">Logout</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}
