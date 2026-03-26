import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/Colors';

export default function Index() {
  const { user, loading } = useAuth();

  // Show loading indicator while checking auth
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.slate[900] }}>
        <ActivityIndicator size="large" color={Colors.primary[500]} />
      </View>
    );
  }

  // Redirect based on auth status
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Redirect to appropriate dashboard based on role
  if (user.role === 'supervisor') {
    return <Redirect href="/(supervisor)/dashboard" />;
  }

  return <Redirect href="/(employee)/dashboard" />;
}

