import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";
import { useColors } from "@/hooks/useColors";

interface Profile {
  id: string;
  username: string;
  affiliate_code: string;
  total_revenue?: number;
  total_orders?: number;
  total_sales?: number;
  total_clients?: number;
  commission_rate?: number;
  total_commission?: number;
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    setProfile(data);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const copyLink = async () => {
    if (!profile?.affiliate_code) return;
    const domain = process.env.EXPO_PUBLIC_DOMAIN;
    const link = `https://${domain}/?ref=${profile.affiliate_code}`;
    await Clipboard.setStringAsync(link);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Copié !", "Lien affilié copié dans le presse-papiers.");
  };

  const greeting = () => {
    const h = new Date().getHours();
    const name = profile?.username || "";
    if (h < 12) return `Bonjour ${name}`;
    if (h < 18) return `Bon après-midi ${name}`;
    return `Bonsoir ${name}`;
  };

  const s = styles(colors, insets);

  if (loading) {
    return (
      <View style={[s.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const stats = [
    { label: "Revenus total", value: `${profile?.total_revenue || 0} FCFA`, icon: "trending-up" as const },
    { label: "Commissions", value: `${profile?.total_commission || 0} FCFA`, icon: "dollar-sign" as const },
    { label: "Ventes", value: String(profile?.total_sales || 0), icon: "shopping-bag" as const },
    { label: "Commandes", value: String(profile?.total_orders || 0), icon: "package" as const },
    { label: "Clients", value: String(profile?.total_clients || 0), icon: "users" as const },
    { label: "Commission", value: `${profile?.commission_rate || 20}%`, icon: "percent" as const },
  ];

  return (
    <View style={s.container}>
      <View style={s.glow} />
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View style={s.avatarCircle}>
            <Text style={s.avatarText}>{profile?.username?.[0]?.toUpperCase() || "?"}</Text>
          </View>
          <View style={s.headerText}>
            <Text style={s.greeting}>{greeting()}</Text>
            <Text style={s.subGreeting}>Dashboard affilié premium</Text>
          </View>
        </View>

        <TouchableOpacity style={s.affiliateCard} onPress={copyLink} testID="copy-link-btn">
          <View>
            <Text style={s.affiliateLabel}>Votre lien affilié</Text>
            <Text style={s.affiliateCode}>ref={profile?.affiliate_code}</Text>
          </View>
          <View style={s.copyBtn}>
            <Ionicons name="copy-outline" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        <Text style={s.sectionTitle}>Aperçu</Text>
        <View style={s.grid}>
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} colors={colors} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ stat, colors }: { stat: { label: string; value: string; icon: string }; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={statStyles(colors).card}>
      <Feather name={stat.icon as any} size={18} color={colors.primary} />
      <Text style={statStyles(colors).value}>{stat.value}</Text>
      <Text style={statStyles(colors).label}>{stat.label}</Text>
    </View>
  );
}

const statStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    card: {
      width: "48%",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginBottom: 12,
      gap: 6,
    },
    value: {
      fontSize: 20,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    label: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
  });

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
      height: 350,
      backgroundColor: "transparent",
      shadowColor: colors.primary,
      shadowOpacity: 0.15,
      shadowRadius: 100,
      shadowOffset: { width: 0, height: 0 },
    },
    scroll: { flex: 1 },
    content: {
      paddingHorizontal: 20,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: 100 + (Platform.OS === "web" ? 34 : 0),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      marginBottom: 20,
    },
    avatarCircle: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: "rgba(255,30,45,0.4)",
    },
    avatarText: {
      fontSize: 22,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    headerText: { flex: 1 },
    greeting: {
      fontSize: 20,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    subGreeting: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    affiliateCard: {
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    affiliateLabel: {
      fontSize: 12,
      color: "rgba(255,255,255,0.75)",
      fontFamily: "Inter_400Regular",
      marginBottom: 4,
    },
    affiliateCode: {
      fontSize: 15,
      color: "#fff",
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
    copyBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.2)",
      alignItems: "center",
      justifyContent: "center",
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: colors.foreground,
      marginBottom: 14,
      fontFamily: "Inter_700Bold",
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
  });
