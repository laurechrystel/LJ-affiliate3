import React, { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/auth";

export default function ReferralCapture() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const colors = useColors();
  const { session } = useAuth();

  useEffect(() => {
    const capture = async () => {
      if (code) {
        await AsyncStorage.setItem("affiliate_ref", code);
      }
      if (session) {
        router.replace("/(tabs)/products");
      } else {
        router.replace("/auth");
      }
    };
    capture();
  }, [code, session]);

  return (
    <View style={styles(colors).container}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
  });
