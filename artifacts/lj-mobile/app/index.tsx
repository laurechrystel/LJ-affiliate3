import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/auth";
import { useColors } from "@/hooks/useColors";

const PRODUCTS_PREVIEW = [
  { title: "Masterclass E-commerce", price: "49 000", old: "79 000", sales: 214 },
  { title: "Formation Facebook Ads", price: "29 000", old: "59 000", sales: 132 },
  { title: "Pack Business Digital", price: "89 000", old: "129 000", sales: 89 },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const [tapCount, setTapCount] = useState(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (session) {
    router.replace("/(tabs)");
    return null;
  }

  const handleLogoTap = () => {
    const next = tapCount + 1;
    if (tapTimer.current) clearTimeout(tapTimer.current);
    if (next >= 3) {
      setTapCount(0);
      router.push("/admin-login");
      return;
    }
    setTapCount(next);
    tapTimer.current = setTimeout(() => setTapCount(0), 1500);
  };

  const s = styles(colors, insets);

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <View style={s.glow} />

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity onPress={handleLogoTap} activeOpacity={0.8} style={s.logoBtn}>
            <View style={s.logoIcon}>
              <Feather name="zap" size={20} color="#fff" />
            </View>
            <View>
              <Text style={s.logoText}>
                LJ <Text style={s.logoRed}>AFFILIATE</Text>
              </Text>
              <Text style={s.logoSub}>Produits digitaux premium</Text>
            </View>
          </TouchableOpacity>

          <View style={s.headerBtns}>
            <TouchableOpacity style={s.btnOutline} onPress={() => router.push("/auth")}>
              <Text style={s.btnOutlineText}>Connexion</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.heroBadge}>
          <Text style={s.heroBadgeText}>✦ La #1 des plateformes d'affiliation en Afrique</Text>
        </View>

        <Text style={s.heroTitle}>
          Transformez vos{" "}
          <Text style={s.heroRed}>ventes digitales</Text>
          {"\n"}en{" "}
          <Text style={s.heroAccent}>revenus automatiques</Text>
        </Text>

        <Text style={s.heroSub}>
          Plateforme moderne de vente de produits digitaux premium et d'affiliation.
          Recevez des commissions sur chaque vente.
        </Text>

        <View style={s.heroCtas}>
          <TouchableOpacity
            style={s.btnRed}
            onPress={() => router.push("/auth")}
          >
            <Text style={s.btnRedText}>Devenir Affilié →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.btnGhost}
            onPress={() => router.push("/auth")}
          >
            <Text style={s.btnGhostText}>Découvrir les Produits</Text>
          </TouchableOpacity>
        </View>

        <View style={s.trustRow}>
          <Text style={s.trustItem}>🔒 Paiement sécurisé</Text>
          <Text style={s.trustItem}>⚡ Livraison instantanée</Text>
          <Text style={s.trustItem}>💬 Support 24/7</Text>
        </View>

        <Text style={s.sectionTitle}>
          Nos Produits <Text style={s.heroRed}>Digitaux</Text>
        </Text>

        {PRODUCTS_PREVIEW.map((p) => (
          <View key={p.title} style={s.productCard}>
            <View style={s.productThumb}>
              <Text style={s.productThumbText}>{p.title}</Text>
            </View>
            <View style={s.productBody}>
              <Text style={s.productPrice}>{p.price} FCFA</Text>
              <Text style={s.productOld}>{p.old} FCFA</Text>
              <View style={s.productSalesRow}>
                <Feather name="shopping-bag" size={13} color={colors.mutedForeground} />
                <Text style={s.productSales}> {p.sales} ventes</Text>
              </View>
              <View style={s.productBtns}>
                <TouchableOpacity
                  style={s.btnRed}
                  onPress={() => router.push("/auth")}
                >
                  <Text style={s.btnRedText}>Acheter →</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        <Text style={s.sectionTitle}>
          Pourquoi devenir <Text style={s.heroRed}>affilié</Text> ?
        </Text>

        <View style={s.whyGrid}>
          {["Commissions élevées", "Paiements rapides", "Dashboard temps réel", "Support dédié", "Plateforme sécurisée"].map((v) => (
            <View key={v} style={s.whyCard}>
              <Feather name="shield" size={18} color={colors.primary} style={{ marginBottom: 8 }} />
              <Text style={s.whyText}>{v}</Text>
            </View>
          ))}
        </View>

        <View style={s.footer}>
          <Text style={s.footerTitle}>
            LJ <Text style={s.heroRed}>AFFILIATE</Text>
          </Text>
          <Text style={s.footerSub}>
            Plateforme d'affiliation et de vente de produits digitaux premium.
          </Text>
          <Text style={s.footerNames}>
            Fondé par Florent AKAKPO &amp; Justin OCLOO
          </Text>
          <Text style={s.footerCopy}>© 2026 LJ AFFILIATE — Tous droits réservés</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    glow: {
      position: "absolute", top: 0, left: 0, right: 0, height: 400,
      shadowColor: colors.primary, shadowOpacity: 0.2, shadowRadius: 120,
      shadowOffset: { width: 0, height: 0 }, backgroundColor: "transparent",
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
    },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
    logoBtn: { flexDirection: "row", alignItems: "center", gap: 10 },
    logoIcon: {
      width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center",
      shadowColor: colors.primary, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 0 },
    },
    logoText: { fontSize: 18, fontWeight: "900" as const, color: "#fff", fontFamily: "Inter_700Bold" },
    logoRed: { color: colors.primary },
    logoSub: { fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    headerBtns: { flexDirection: "row", gap: 8 },
    btnOutline: {
      paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
      borderWidth: 1, borderColor: colors.border,
    },
    btnOutlineText: { color: colors.foreground, fontSize: 13, fontFamily: "Inter_600SemiBold" },
    heroBadge: {
      alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 7, borderRadius: 30,
      backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 20,
    },
    heroBadgeText: { color: colors.primary, fontSize: 12, fontFamily: "Inter_400Regular" },
    heroTitle: {
      fontSize: 32, fontWeight: "900" as const, color: colors.foreground,
      fontFamily: "Inter_700Bold", lineHeight: 38, marginBottom: 14,
    },
    heroRed: { color: colors.primary },
    heroAccent: { color: "#f87171" },
    heroSub: {
      fontSize: 15, color: colors.mutedForeground, lineHeight: 24,
      fontFamily: "Inter_400Regular", marginBottom: 24,
    },
    heroCtas: { flexDirection: "row", gap: 12, marginBottom: 20, flexWrap: "wrap" as const },
    btnRed: {
      backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 13,
      borderRadius: 12, alignItems: "center",
    },
    btnRedText: { color: "#fff", fontWeight: "600" as const, fontSize: 14, fontFamily: "Inter_600SemiBold" },
    btnGhost: {
      paddingHorizontal: 20, paddingVertical: 13, borderRadius: 12,
      borderWidth: 1, borderColor: colors.border, alignItems: "center",
    },
    btnGhostText: { color: colors.foreground, fontSize: 14, fontFamily: "Inter_400Regular" },
    trustRow: { flexDirection: "row", flexWrap: "wrap" as const, gap: 8, marginBottom: 40 },
    trustItem: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    sectionTitle: {
      fontSize: 22, fontWeight: "900" as const, color: colors.foreground,
      fontFamily: "Inter_700Bold", marginBottom: 16, textAlign: "center",
    },
    productCard: {
      backgroundColor: colors.card, borderRadius: colors.radius,
      borderWidth: 1, borderColor: colors.border, overflow: "hidden", marginBottom: 16,
    },
    productThumb: {
      height: 140, backgroundColor: "#1a0000",
      alignItems: "center", justifyContent: "center", padding: 16,
    },
    productThumbText: {
      color: "#fff", fontSize: 18, fontWeight: "700" as const,
      fontFamily: "Inter_700Bold", textAlign: "center",
    },
    productBody: { padding: 16 },
    productPrice: { fontSize: 22, fontWeight: "900" as const, color: "#4ade80", fontFamily: "Inter_700Bold" },
    productOld: { fontSize: 13, color: colors.mutedForeground, textDecorationLine: "line-through" as const, marginBottom: 6 },
    productSalesRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
    productSales: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    productBtns: { flexDirection: "row" },
    whyGrid: { flexDirection: "row", flexWrap: "wrap" as const, gap: 10, marginBottom: 40 },
    whyCard: {
      flex: 1, minWidth: "45%", backgroundColor: colors.card,
      borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16,
    },
    whyText: { fontSize: 13, fontWeight: "600" as const, color: colors.foreground, fontFamily: "Inter_600SemiBold" },
    footer: {
      borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 24, gap: 4,
    },
    footerTitle: { fontSize: 18, fontWeight: "900" as const, color: "#fff", fontFamily: "Inter_700Bold", marginBottom: 4 },
    footerSub: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    footerNames: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 8 },
    footerCopy: { fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 4 },
  });
