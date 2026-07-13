import React, { useEffect } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth } from '@/auth/firebase';
import { Button, Input } from '@/components';
import { useAuthUiStore } from '@/stores/authUiStore';
import { getErrorMessage } from '@/utils/errors';
import { colors, fontSize, spacing } from '@/theme/colors';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

export default function RegisterScreen() {
  const { setRegisterError, registerError, isSubmitting, setIsSubmitting, reset } = useAuthUiStore();

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  useEffect(() => { reset(); }, [reset]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setRegisterError(null);
    try {
      await createUserWithEmailAndPassword(firebaseAuth, data.email, data.password);
    } catch (e) {
      setRegisterError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Create Account</Text>

        <Controller control={control} name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur}
              autoCapitalize="none" keyboardType="email-address" error={errors.email?.message} />
          )} />
        <Controller control={control} name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Password" value={value} onChangeText={onChange} onBlur={onBlur}
              secureTextEntry error={errors.password?.message} />
          )} />
        <Controller control={control} name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Confirm Password" value={value} onChangeText={onChange} onBlur={onBlur}
              secureTextEntry error={errors.confirmPassword?.message} />
          )} />

        {registerError ? <Text style={styles.error}>{registerError}</Text> : null}

        <Button title="Register" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />

        <Link href="/(auth)/login" style={styles.link}>
          <Text style={styles.linkText}>Already have an account? Sign In</Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text, marginBottom: spacing.xl, textAlign: 'center' },
  error: { color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  link: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: colors.primary, fontSize: fontSize.lg },
});
