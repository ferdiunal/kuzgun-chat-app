import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAuthStore } from '../../store/authStore';
import { registerSchema } from '../../schemas/auth';
import { authApi } from '../../services/api';
import { z } from 'zod';

export default function RegisterScreen() {
    const { colorScheme } = useColorScheme();
    const router = useRouter();
    const auth = useAuthStore();
    const setAuth = auth.setAuth;
    const [showPassword, setShowPassword] = useState(false);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});

    const handleRegister = async () => {
        try {
            registerSchema.parse({ fullName, email, password });
            setErrors({});

            const response = await authApi.register({ fullName, email, password });

            // Backend'den dönen "Name" alanını "fullName" olarak eşle
            const userData = {
                id: String(response.user.id),
                email: response.user.email,
                fullName: response.user.name,
            };

            setAuth(userData, response.token);
            Alert.alert('Başarılı', 'Hesabınız oluşturuldu');
            router.replace('/');
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                const newErrors: any = {};
                error.issues.forEach((e) => {
                    newErrors[e.path[0]] = e.message;
                });
                setErrors(newErrors);
            } else {
                const message = error.response?.data?.message || 'Hesap oluşturulurken bir hata oluştu.';
                Alert.alert('Hata', message);
            }
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-deep-charcoal-register">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <View className="flex-row items-center px-4 pb-2 pt-4 justify-between">
                    <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
                        <MaterialCommunityIcons name="chevron-left" size={32} color="#137fec" />
                    </TouchableOpacity>
                    <Text className="text-foreground dark:text-white text-lg font-semibold tracking-tight">Kayıt Ol</Text>
                    <View className="w-10" />
                </View>

                <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6" showsVerticalScrollIndicator={false}>
                    <View className="max-w-md mx-auto w-full">
                        <View className="pt-6 pb-8">
                            <Text className="text-foreground dark:text-white tracking-tight text-3xl font-bold leading-tight">Hesap Oluştur</Text>
                            <Text className="text-zinc-500 dark:text-slate-400 text-base font-normal mt-2">Minimalist topluluğumuza katılın.</Text>
                        </View>

                        <View className="gap-5">
                            <View className="gap-2">
                                <Text className="text-foreground dark:text-slate-200 text-sm font-medium px-1">Ad Soyad</Text>
                                <TextInput
                                    className={`w-full rounded-xl text-foreground dark:text-white border ${errors.fullName ? 'border-red-500' : 'border-zinc-200 dark:border-input-border'} bg-zinc-50 dark:bg-input-bg h-14 px-4 text-base`}
                                    placeholder="Adınızı ve soyadınızı girin"
                                    placeholderTextColor={colorScheme === 'dark' ? '#64748b' : '#94a3b8'}
                                    value={fullName}
                                    onChangeText={setFullName}
                                />
                                {errors.fullName && <Text className="text-red-500 text-xs ml-1">{errors.fullName}</Text>}
                            </View>

                            <View className="gap-2">
                                <Text className="text-foreground dark:text-slate-200 text-sm font-medium px-1">E-posta Adresi</Text>
                                <TextInput
                                    className={`w-full rounded-xl text-foreground dark:text-white border ${errors.email ? 'border-red-500' : 'border-zinc-200 dark:border-input-border'} bg-zinc-50 dark:bg-input-bg h-14 px-4 text-base`}
                                    placeholder="name@example.com"
                                    placeholderTextColor={colorScheme === 'dark' ? '#64748b' : '#94a3b8'}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                                {errors.email && <Text className="text-red-500 text-xs ml-1">{errors.email}</Text>}
                            </View>

                            <View className="gap-2">
                                <Text className="text-foreground dark:text-slate-200 text-sm font-medium px-1">Şifre</Text>
                                <View className="relative justify-center">
                                    <TextInput
                                        className={`w-full rounded-xl text-foreground dark:text-white border ${errors.password ? 'border-red-500' : 'border-zinc-200 dark:border-input-border'} bg-zinc-50 dark:bg-input-bg h-14 px-4 pr-12 text-base`}
                                        placeholder="Bir şifre oluşturun"
                                        placeholderTextColor={colorScheme === 'dark' ? '#64748b' : '#94a3b8'}
                                        secureTextEntry={!showPassword}
                                        value={password}
                                        onChangeText={setPassword}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowPassword(!showPassword)}
                                        className="absolute right-4"
                                    >
                                        <MaterialCommunityIcons
                                            name={showPassword ? "eye-off" : "eye"}
                                            size={24}
                                            color={colorScheme === 'dark' ? '#64748b' : '#94a3b8'}
                                        />
                                    </TouchableOpacity>
                                </View>
                                {errors.password && <Text className="text-red-500 text-xs ml-1">{errors.password}</Text>}
                            </View>

                            <View className="mt-4">
                                <TouchableOpacity
                                    onPress={handleRegister}
                                    className="w-full bg-primary h-14 rounded-xl items-center justify-center shadow-lg shadow-primary/10 active:opacity-90"
                                >
                                    <Text className="text-white text-base font-bold">Hesap Oluştur</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View className="mt-auto py-10 items-center justify-center flex-row gap-x-4">
                            <Text className="text-zinc-500 dark:text-slate-400 text-sm">
                                Zaten bir hesabınız var mı?
                            </Text>
                            <Link href="/(auth)/login" asChild>
                                <TouchableOpacity className='active:opacity-90'>
                                    <Text className="text-primary font-semibold">Giriş yap</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>

                {/* Decorative Gradient Placeholder */}
                <View className="h-8 w-full bg-white dark:bg-deep-charcoal-register" />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
