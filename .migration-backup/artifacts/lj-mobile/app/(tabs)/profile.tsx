import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";
import { useColors } from "@/hooks/useColors";

interface Profile {
  id: string;
  username: string;
  email: string;
  affiliate_code: string;
  commission_rate?: number;
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        setProfile(data);
        setLoading(false);
      });
  }, [user]);

  const handleSignOut = async () => {
    Alert.alert("Déconnexion", "Voulez-vous vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnecter",
        style: "destructive",
        onPress: async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await signOut();
        },
      },
    ]);
  };

  const s = styles(colors, insets);

  if (loading) {
    return (
      <View style={[s.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const rows = [
    { icon: "user", label: "Pseudo", value: profile?.username || "-" },
    { icon: "mail", label: "Email", value: profile?.email || user?.email || "-" },
    { icon: "tag", label: "Code affilié", value: profile?.affiliate_code || "-" },
    { icon: "percent", label: "Taux de commission", value: `${profile?.commission_rate || 20}%` },
    { icon: "shield", label: "Statut", value: "Actif" },
  ];

  return (
    <View style={s.container}>
      <View style={s.glow} />
      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{profile?.username?.[0]?.toUpperCase() || "?"}</Text>
          </View>
          <Text style={s.name}>{profile?.username || "Affilié"}</Text>
          <View style={s.activeBadge}>
            <View style={s.activeDot} />
            <Text style={s.activeText}>Compte actif</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Informations</Text>
        <View style={s.card}>
          {rows.map((row, i) => (
            <View key={row.label} style={[s.row, i < rows.length - 1 && s.rowBorder]}>
              <Feather name={row.icon as any} size={16} color={colors.primary} />
              <Text style={s.rowLabel}>{row.label}</Text>
              <Text style={s.rowValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={s.signOutBtn} onPress={handleSignOut} testID="signout-btn">
          <Feather name="log-out" size={18} color={colors.primary} />
          <Text style={s.signOutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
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
      height: 300,
      backgroundColor: "transparent",
      shadowColor: colors.primary,
      shadowOpacity: 0.12,
      shadowRadius: 80,
      shadowOffset: { width: 0, height: 0 },
    },
    scroll: { flex: 1 },
    content: {
      paddingHorizontal: 20,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: 100 + (Platform.OS === "web" ? 34 : 0),
    },
    avatarSection: {
      alignItems: "center",
      marginBottom: 32,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 3,
      borderColor: "rgba(255,30,45,0.4)",
      marginBottom: 12,
    },
    avatarText: {
      fontSize: 32,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    name: {
      fontSize: 22,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 8,
    },
    activeBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(255,30,45,0.12)",
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
      gap: 6,
    },
    activeDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: "#22c55e",
    },
    activeText: {
      fontSize: 13,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 12,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 24,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 12,
    },
    rowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rowLabel: {
      flex: 1,
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    rowValue: {
      fontSize: 14,
      color: colors.foreground,
      fontWeight: "500" as const,
      fontFamily: "Inter_500Medium",
      maxWidth: 160,
      textAlign: "right",
    },
    signOutBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      paddingVertical: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    signOutText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
  });
