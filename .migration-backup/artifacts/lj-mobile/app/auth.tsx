import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { Redirect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";
import { useColors } from "@/hooks/useColors";

type Mode = "login" | "register";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  if (session) return <Redirect href="/" />;

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        Alert.alert("Erreur de connexion", error.message);
      }
    } else {
      if (!username) {
        setLoading(false);
        Alert.alert("Erreur", "Le pseudo est requis.");
        return;
      }
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        Alert.alert("Erreur d'inscription", error.message);
      } else if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          username,
          email,
          affiliate_code: username.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now().toString().slice(-4),
        });
      }
    }
    setLoading(false);
  };

  const s = styles(colors, insets);

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <View style={s.glow} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={s.inner}
      >
        <View style={s.logoRow}>
          <Text style={s.logoLJ}>LJ </Text>
          <Text style={s.logoAffiliate}>AFFILIATE</Text>
        </View>
        <Text style={s.subtitle}>Plateforme d'affiliation digitale</Text>

        <View style={s.card}>
          <View style={s.tabRow}>
            <TouchableOpacity
              style={[s.tab, mode === "login" && s.tabActive]}
              onPress={() => setMode("login")}
            >
              <Text style={[s.tabText, mode === "login" && s.tabTextActive]}>Connexion</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.tab, mode === "register" && s.tabActive]}
              onPress={() => setMode("register")}
            >
              <Text style={[s.tabText, mode === "register" && s.tabTextActive]}>Inscription</Text>
            </TouchableOpacity>
          </View>

          {mode === "register" && (
            <TextInput
              style={s.input}
              placeholder="Pseudo"
              placeholderTextColor={colors.mutedForeground}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              testID="username-input"
            />
          )}

          <TextInput
            style={s.input}
            placeholder="Email"
            placeholderTextColor={colors.mutedForeground}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            testID="email-input"
          />

          <TextInput
            style={s.input}
            placeholder="Mot de passe"
            placeholderTextColor={colors.mutedForeground}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            testID="password-input"
          />

          <TouchableOpacity
            style={[s.btn, loading && s.btnDisabled]}
            onPress={handleAuth}
            disabled={loading}
            testID="auth-submit-btn"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.btnText}>
                {mode === "login" ? "Se connecter" : "Créer mon compte"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    glow: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 400,
      backgroundColor: "transparent",
      shadowColor: colors.primary,
      shadowOpacity: 0.22,
      shadowRadius: 120,
      shadowOffset: { width: 0, height: 0 },
    },
    inner: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
    },
    logoRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 8,
    },
    logoLJ: {
      fontSize: 36,
      fontWeight: "700" as const,
      color: "#ffffff",
      fontFamily: "Inter_700Bold",
    },
    logoAffiliate: {
      fontSize: 36,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      marginBottom: 32,
      fontFamily: "Inter_400Regular",
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 24,
    },
    tabRow: {
      flexDirection: "row",
      marginBottom: 20,
      gap: 8,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.muted,
      alignItems: "center",
    },
    tabActive: {
      backgroundColor: colors.primary,
    },
    tabText: {
      color: colors.mutedForeground,
      fontSize: 14,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
    tabTextActive: {
      color: "#fff",
    },
    input: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      color: colors.foreground,
      fontSize: 15,
      marginBottom: 12,
      fontFamily: "Inter_400Regular",
    },
    btn: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 4,
    },
    btnDisabled: {
      opacity: 0.6,
    },
    btnText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
  });
