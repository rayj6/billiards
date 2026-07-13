import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth } from '@/auth/firebase';
import { GoogleSignInButton } from '@/auth/GoogleSignInButton';
import { signInWithApple, isAppleSignInAvailable, isGoogleAuthConfigured } from '@/auth/socialAuth';
import { Button, Input } from '@/components';
import { useAuthUiStore } from '@/stores/authUiStore';
import { getErrorMessage } from '@/utils/errors';
import { colors, fontSize, spacing } from '@/theme/colors';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const { setLoginError, loginError, isSubmitting, setIsSubmitting, reset } = useAuthUiStore();
  const [appleAvailable] = useState(isAppleSignInAvailable());
  const googleAvailable = isGoogleAuthConfigured();
  const showSocialAuth = googleAvailable || appleAvailable;

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    reset();
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setLoginError(null);
    try {
      await signInWithEmailAndPassword(firebaseAuth, data.email, data.password);
    } catch (e) {
      setLoginError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApple = async () => {
    setIsSubmitting(true);
    setLoginError(null);
    try {
      await signInWithApple();
    } catch (e) {
      setLoginError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Ting</Text>
        <Text style={styles.subtitle}>Billiards community</Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur}
              autoCapitalize="none" keyboardType="email-address" error={errors.email?.message} />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Password" value={value} onChangeText={onChange} onBlur={onBlur}
              secureTextEntry error={errors.password?.message} />
          )}
        />

        {loginError ? <Text style={styles.error}>{loginError}</Text> : null}

        <Button title="Sign In" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />

        {showSocialAuth ? (
          <View style={styles.divider}>
            <Text style={styles.dividerText}>or</Text>
          </View>
        ) : null}

        {googleAvailable ? <GoogleSignInButton style={styles.socialBtn} /> : null}

        {appleAvailable ? (
          <Button
            title="Continue with Apple"
            onPress={handleApple}
            variant="secondary"
            loading={isSubmitting}
            style={styles.socialBtn}
          />
        ) : null}

        <Link href="/(auth)/register" style={styles.link}>
          <Text style={styles.linkText}>Don't have an account? Register</Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 32, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: fontSize.lg, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
  error: { color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  divider: { alignItems: 'center', marginVertical: spacing.md },
  dividerText: { color: colors.textSecondary },
  socialBtn: { marginTop: spacing.sm },
  link: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: colors.primary, fontSize: fontSize.lg },
});
