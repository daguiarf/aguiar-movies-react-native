import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { registerSchema, type RegisterFormData } from '@/features/auth/register-schema';
import { useRegister } from '@/features/auth/use-register';
import { applyApiFieldErrors, getApiErrorMessage } from '@/utils/form-errors';
import { colors } from '@/constants/colors';

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '500' }}>
        {label}
      </Text>
      {children}
      {error ? (
        <Text style={{ color: colors.accentLight, fontSize: 13 }}>{error}</Text>
      ) : null}
    </View>
  );
}

export default function RegisterScreen() {
  const mutation = useRegister();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormData) => {
    try {
      await mutation.mutateAsync({
        username: values.username,
        email: values.email,
        password: values.password,
      });
    } catch (err) {
      applyApiFieldErrors(err, setError);
    }
  };

  const globalError = mutation.isError ? getApiErrorMessage(mutation.error) : null;

  const inputStyle = (hasError: boolean) => ({
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: hasError ? colors.error : colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    color: colors.text,
    fontSize: 15,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 40, gap: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 32, fontWeight: '800' }}>
              Criar conta
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 15 }}>
              Junte-se à comunidade Aguiar Movies
            </Text>
          </View>

          <View style={{ gap: 16 }}>
            <Field label="Nome de usuário" error={errors.username?.message}>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="seunome"
                    placeholderTextColor={colors.textSubtle}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={inputStyle(!!errors.username)}
                  />
                )}
              />
            </Field>

            <Field label="E-mail" error={errors.email?.message}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholderTextColor={colors.textSubtle}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={inputStyle(!!errors.email)}
                  />
                )}
              />
            </Field>

            <Field label="Senha" error={errors.password?.message}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor={colors.textSubtle}
                    secureTextEntry
                    autoCapitalize="none"
                    style={inputStyle(!!errors.password)}
                  />
                )}
              />
            </Field>

            <Field label="Confirmar senha" error={errors.confirmPassword?.message}>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Repita sua senha"
                    placeholderTextColor={colors.textSubtle}
                    secureTextEntry
                    autoCapitalize="none"
                    style={inputStyle(!!errors.confirmPassword)}
                  />
                )}
              />
            </Field>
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
              <Text style={{ color: colors.accentLight, fontSize: 14 }}>{globalError}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit(onSubmit)}
            disabled={mutation.isPending}
            style={{
              height: 54,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: mutation.isPending ? colors.accentDim : colors.accent,
            }}
          >
            {mutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>
                Criar conta
              </Text>
            )}
          </Pressable>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>
              Já tem uma conta?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>
                  Entrar
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
