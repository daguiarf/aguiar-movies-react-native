import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { loginSchema, type LoginFormData } from '@/features/auth/login-schema';
import { useLogin } from '@/features/auth/use-login';
import { applyApiFieldErrors, getApiErrorMessage } from '@/utils/form-errors';

export default function LoginScreen() {
  const loginMutation = useLogin();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormData) => {
    try {
      await loginMutation.mutateAsync(values);
    } catch (error) {
      applyApiFieldErrors(error, setError);
    }
  };

  const globalError = loginMutation.isError
    ? getApiErrorMessage(loginMutation.error)
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0a0a0a' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            justifyContent: 'center',
            gap: 18,
          }}
        >
          <View style={{ gap: 8 }}>
            <Text
              style={{
                color: '#fff',
                fontSize: 32,
                fontWeight: '700',
              }}
            >
              Entrar
            </Text>
            <Text
              style={{
                color: '#a1a1aa',
                fontSize: 15,
              }}
            >
              Acesse sua conta para continuar no Aguiar Movies
            </Text>
          </View>

          <View style={{ gap: 14 }}>
            <View style={{ gap: 6 }}>
              <Text style={{ color: '#e4e4e7', fontSize: 14 }}>E-mail</Text>

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholderTextColor="#71717a"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={{
                      height: 52,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: errors.email ? '#ef4444' : '#27272a',
                      backgroundColor: '#18181b',
                      paddingHorizontal: 16,
                      color: '#fff',
                    }}
                  />
                )}
              />

              {errors.email?.message ? (
                <Text style={{ color: '#f87171', fontSize: 13 }}>
                  {errors.email.message}
                </Text>
              ) : null}
            </View>

            <View style={{ gap: 6 }}>
              <Text style={{ color: '#e4e4e7', fontSize: 14 }}>Senha</Text>

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholderTextColor="#71717a"
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={{
                      height: 52,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: errors.password ? '#ef4444' : '#27272a',
                      backgroundColor: '#18181b',
                      paddingHorizontal: 16,
                      color: '#fff',
                    }}
                  />
                )}
              />

              {errors.password?.message ? (
                <Text style={{ color: '#f87171', fontSize: 13 }}>
                  {errors.password.message}
                </Text>
              ) : null}
            </View>
          </View>

          {globalError ? (
            <View
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#7f1d1d',
                backgroundColor: '#2a0f0f',
                padding: 12,
              }}
            >
              <Text style={{ color: '#fca5a5', fontSize: 14 }}>{globalError}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit(onSubmit)}
            disabled={loginMutation.isPending}
            style={{
              height: 54,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: loginMutation.isPending ? '#991b1b' : '#dc2626',
            }}
          >
            {loginMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text
                style={{
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: '700',
                }}
              >
                Entrar
              </Text>
            )}
          </Pressable>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <Text style={{ color: '#a1a1aa', fontSize: 14 }}>
              Ainda não tem conta?
            </Text>

            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: '700',
                  }}
                >
                  Criar conta
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}