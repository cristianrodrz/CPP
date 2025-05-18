import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { StyleSheet, Button, View, Text } from 'react-native';

import { useAuth } from '@/context/AuthContext';
export default function AppIndexScreen() {
  const { signOut, email, userId } = useAuth(); 
  const colorScheme = useColorScheme() ?? "light";
  const styles = getStyles(colorScheme);

  const handleLogout = async () => {
      await signOut();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to the App!</Text>
      <Text style={styles.userInfo}>Email: {email}</Text>
      <Text style={styles.userInfo}>User ID: {userId}</Text>
      <View style={styles.buttonContainer}>
        <Button title="Log Out" onPress={handleLogout} color={Colors[colorScheme].tint} />
      </View>
    </View>
  );
}

const getStyles = (colorScheme: "light" | "dark") => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: Colors[colorScheme].background,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: Colors[colorScheme].text,
    },
    userInfo: {
        fontSize: 16,
        marginBottom: 10,
        color: Colors[colorScheme].text,
    },
    buttonContainer: {
        marginTop: 30,
    }
});