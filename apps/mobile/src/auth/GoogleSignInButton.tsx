import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { Button } from '@/components';
import { useAuthUiStore } from '@/stores/authUiStore';
import { getErrorMessage } from '@/utils/errors';
import { spacing } from '@/theme/colors';
import { signInWithGoogleIdToken, useGoogleAuth } from './socialAuth';

type Props = {
  style?: ViewStyle;
};

export function GoogleSignInButton({ style }: Props) {
  const { setLoginError, isSubmitting, setIsSubmitting } = useAuthUiStore();
  const { request, response, promptAsync } = useGoogleAuth();

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.params?.id_token ?? response.authentication?.idToken;
      if (idToken) {
        setIsSubmitting(true);
        signInWithGoogleIdToken(idToken)
          .catch((e) => setLoginError(getErrorMessage(e)))
          .finally(() => setIsSubmitting(false));
      }
    }
  }, [response, setIsSubmitting, setLoginError]);

  return (
    <Button
      title="Continue with Google"
      onPress={() => promptAsync()}
      variant="secondary"
      disabled={!request}
      loading={isSubmitting}
      style={[styles.button, style]}
    />
  );
}

const styles = StyleSheet.create({
  button: { marginTop: spacing.sm },
});
