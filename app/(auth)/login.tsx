import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAuthStore } from '../../store/authStore';
import { loginSchema } from '../../schemas/auth';
import { authApi } from '../../services/api';
import { z } from 'zod';

export default function LoginScreen() {
    const { colorScheme } = useColorScheme();
    const router = useRouter();
    const auth = useAuthStore();
    const setAuth = auth.setAuth;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const handleLogin = async () => {
        try {
            loginSchema.parse({ email, password });
            setErrors({});

            const response = await authApi.login({ email, password });

            // Backend'den dönen "Name" alanını "fullName" olarak eşle
            const userData = {
                id: String(response.user.id),
                email: response.user.email,
                fullName: response.user.name,
            };

            setAuth(userData, response.token);
            router.replace('/');
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                const newErrors: any = {};
                error.issues.forEach((e) => {
                    newErrors[e.path[0]] = e.message;
                });
                setErrors(newErrors);
            } else {
                const message = error.response?.data?.message || 'Giriş yapılamadı. Bilgilerinizi kontrol edin.';
                Alert.alert('Hata', message);
            }
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-deep-charcoal">
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-8" showsVerticalScrollIndicator={false}>
                <View className="flex-1 max-w-[480px] mx-auto w-full pt-10 pb-12 items-center">

                    {/* Logo Section */}
                    <View className="w-20 h-20 bg-primary rounded-3xl items-center justify-center shadow-2xl shadow-primary/30 mb-8">
                        <MaterialCommunityIcons name="chat-processing" size={48} color="white" />
                    </View>

                    <Text className="text-foreground dark:text-white tracking-tight text-3xl font-bold leading-tight text-center">
                        Tekrar hoş geldiniz
                    </Text>
                    <Text className="text-zinc-500 dark:text-light-gray text-base mt-3 font-normal text-center">
                        Sohbetlerinize devam etmek için giriş yapın
                    </Text>

                    {/* Form Section */}
                    <View className="w-full space-y-5 mt-10">
                        <View className="gap-2">
                            <Text className="text-foreground dark:text-white text-sm font-medium ml-1">Email</Text>
                            <TextInput
                                className={`w-full rounded-2xl text-foreground dark:text-white border ${errors.email ? 'border-red-500' : 'border-zinc-200 dark:border-subtle-border'} bg-zinc-50 dark:bg-dark-field h-14 px-5 text-base font-normal`}
                                placeholder="name@example.com"
                                placeholderTextColor={colorScheme === 'dark' ? '#52525b' : '#a1a1aa'}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                            {errors.email && <Text className="text-red-500 text-xs ml-1">{errors.email}</Text>}
                        </View>

                        <View className="gap-2 mt-4">
                            <View className="flex-row justify-between items-center ml-1">
                                <Text className="text-foreground dark:text-white text-sm font-medium">Şifre</Text>
                                <TouchableOpacity>
                                    <Text className="text-primary text-xs font-semibold">Şifremi unuttum?</Text>
                                </TouchableOpacity>
                            </View>
                            <TextInput
                                className={`w-full rounded-2xl text-foreground dark:text-white border ${errors.password ? 'border-red-500' : 'border-zinc-200 dark:border-subtle-border'} bg-zinc-50 dark:bg-dark-field h-14 px-5 text-base font-normal`}
                                placeholder="••••••••"
                                placeholderTextColor={colorScheme === 'dark' ? '#52525b' : '#a1a1aa'}
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                            {errors.password && <Text className="text-red-500 text-xs ml-1">{errors.password}</Text>}
                        </View>
                    </View>

                    {/* Actions */}
                    <View className="w-full mt-10">
                        <TouchableOpacity
                            onPress={handleLogin}
                            className="w-full bg-primary h-14 rounded-2xl shadow-lg shadow-primary/20 items-center justify-center active:opacity-90"
                        >
                            <Text className="text-white font-bold text-lg">Giriş Yap</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View className="mt-auto items-center gap-x-4 flex-row">
                        <Text className="text-zinc-500 flex items-center dark:text-light-gray text-sm">
                            Hesabınız yok mu?
                        </Text>
                        <Link href="/(auth)/register" asChild>
                            <TouchableOpacity>
                                <Text className="text-primary font-bold">Kayıt Ol</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
