import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/hooks/useColors";

type Menu = "dashboard" | "products" | "users" | "orders";

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  promo_price: string;
  active: boolean;
  affiliate_link: string;
  image_url: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  affiliate_code: string;
  total_revenue: number;
}

interface Order {
  id: string;
  email: string;
  product_name: string;
  status: string;
  affiliate_code: string;
}

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [menu, setMenu] = useState<Menu>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", promo_price: "", image_url: "" });

  useEffect(() => {
    const checkAdmin = async () => {
      const val = await AsyncStorage.getItem("admin");
      if (val !== "true") {
        router.replace("/admin-login");
      } else {
        setAuthorized(true);
        load();
      }
    };
    checkAdmin();
  }, []);

  const load = useCallback(async () => {
    const [{ data: p }, { data: u }, { data: o }] = await Promise.all([
      supabase.from("products").select("*"),
      supabase.from("profiles").select("*"),
      supabase.from("orders").select("*"),
    ]);
    setProducts(p || []);
    setUsers(u || []);
    setOrders(o || []);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleSignOut = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.removeItem("admin");
    router.replace("/");
  };

  const saveProduct = async () => {
    if (!form.name || !form.price) {
      Alert.alert("Erreur", "Nom et prix requis.");
      return;
    }
    if (editProduct) {
      await supabase.from("products").update({ ...form }).eq("id", editProduct.id);
    } else {
      await supabase.from("products").insert({
        ...form,
        active: true,
        affiliate_link: "lj-" + Date.now(),
      });
    }
    setShowAdd(false);
    setEditProduct(null);
    setForm({ name: "", description: "", price: "", promo_price: "", image_url: "" });
    load();
  };

  const deleteProduct = (id: string) => {
    Alert.alert("Confirmer", "Supprimer ce produit ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive",
        onPress: async () => {
          await supabase.from("products").delete().eq("id", id);
          load();
        },
      },
    ]);
  };

  const toggleProduct = async (p: Product) => {
    await supabase.from("products").update({ active: !p.active }).eq("id", p.id);
    load();
  };

  const deleteUser = (id: string) => {
    Alert.alert("Confirmer", "Supprimer cet affilié ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive",
        onPress: async () => {
          await supabase.from("profiles").delete().eq("id", id);
          load();
        },
      },
    ]);
  };

  const s = styles(colors, insets);

  if (authorized === null) {
    return (
      <View style={[s.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const menuItems: { key: Menu; label: string; icon: React.ComponentProps<typeof Feather>["name"] }[] = [
    { key: "dashboard", label: "Dashboard", icon: "layout" },
    { key: "products", label: "Produits", icon: "package" },
    { key: "users", label: "Affiliés", icon: "users" },
    { key: "orders", label: "Commandes", icon: "shopping-cart" },
  ];

  return (
    <View style={s.container}>
      <View style={s.glow} />
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <View style={s.header}>
          <Text style={s.headerTitle}>
            LJ<Text style={s.headerRed}>AFFILIATE</Text>
          </Text>
          <TouchableOpacity onPress={handleSignOut} testID="admin-signout-btn">
            <Feather name="log-out" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
          <View style={s.menuRow}>
            {menuItems.map((m) => (
              <TouchableOpacity
                key={m.key}
                style={[s.menuItem, menu === m.key && s.menuItemActive]}
                onPress={() => setMenu(m.key)}
              >
                <Feather name={m.icon} size={14} color={menu === m.key ? "#fff" : colors.mutedForeground} />
                <Text style={[s.menuText, menu === m.key && s.menuTextActive]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {menu === "dashboard" && (
          <View>
            <Text style={s.sectionTitle}>Revenus plateforme</Text>
            <View style={s.statsGrid}>
              {[
                { label: "Revenus", value: "0 FCFA", icon: "trending-up" as const },
                { label: "Ventes", value: String(orders.length), icon: "shopping-cart" as const },
                { label: "Affiliés", value: String(users.length), icon: "users" as const },
                { label: "Produits actifs", value: String(products.filter((p) => p.active).length), icon: "package" as const },
              ].map((c) => (
                <View key={c.label} style={s.statCard}>
                  <Feather name={c.icon} size={16} color={colors.primary} />
                  <Text style={s.statValue}>{c.value}</Text>
                  <Text style={s.statLabel}>{c.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {menu === "products" && (
          <View>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Gestion Produits</Text>
              <TouchableOpacity
                style={s.addBtn}
                onPress={() => { setShowAdd(true); setEditProduct(null); setForm({ name: "", description: "", price: "", promo_price: "", image_url: "" }); }}
              >
                <Feather name="plus" size={14} color="#fff" />
                <Text style={s.addBtnText}>Ajouter</Text>
              </TouchableOpacity>
            </View>

            {(showAdd || editProduct) && (
              <View style={s.formCard}>
                {(["name", "description", "price", "promo_price"] as const).map((f) => (
                  <TextInput
                    key={f}
                    style={s.input}
                    placeholder={{ name: "Nom produit", description: "Description", price: "Prix (FCFA)", promo_price: "Prix promotion" }[f]}
                    placeholderTextColor={colors.mutedForeground}
                    value={form[f]}
                    onChangeText={(v) => setForm({ ...form, [f]: v })}
                    keyboardType={f === "price" || f === "promo_price" ? "numeric" : "default"}
                  />
                ))}
                <View style={s.formBtns}>
                  <TouchableOpacity style={s.btnRed} onPress={saveProduct}>
                    <Text style={s.btnRedText}>Enregistrer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.btnGhost} onPress={() => { setShowAdd(false); setEditProduct(null); }}>
                    <Text style={s.btnGhostText}>Annuler</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {products.map((p) => (
              <View key={p.id} style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.rowTitle}>{p.name}</Text>
                  <Text style={s.rowSub}>{p.price} FCFA</Text>
                </View>
                <View style={s.rowActions}>
                  <TouchableOpacity
                    style={s.actionBtn}
                    onPress={() => { setEditProduct(p); setForm({ name: p.name, description: p.description || "", price: p.price, promo_price: p.promo_price || "", image_url: p.image_url || "" }); }}
                  >
                    <Feather name="edit-2" size={14} color="#60a5fa" />
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: p.active ? "#166534" : "#374151" }]} onPress={() => toggleProduct(p)}>
                    <Text style={{ color: "#fff", fontSize: 11, fontFamily: "Inter_400Regular" }}>{p.active ? "Actif" : "Inactif"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#7f1d1d" }]} onPress={() => deleteProduct(p.id)}>
                    <Feather name="trash-2" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {products.length === 0 && <Text style={s.emptyText}>Aucun produit</Text>}
          </View>
        )}

        {menu === "users" && (
          <View>
            <Text style={s.sectionTitle}>Affiliés</Text>
            {users.map((u) => (
              <View key={u.id} style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.rowTitle}>{u.username}</Text>
                  <Text style={s.rowSub}>{u.email}</Text>
                  <Text style={[s.rowSub, { color: colors.primary }]}>Code: {u.affiliate_code}</Text>
                </View>
                <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#7f1d1d" }]} onPress={() => deleteUser(u.id)}>
                  <Feather name="trash-2" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            {users.length === 0 && <Text style={s.emptyText}>Aucun affilié</Text>}
          </View>
        )}

        {menu === "orders" && (
          <View>
            <Text style={s.sectionTitle}>Commandes</Text>
            {orders.map((o) => (
              <View key={o.id} style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.rowTitle}>{o.email}</Text>
                  <Text style={s.rowSub}>{o.product_name}</Text>
                  {o.affiliate_code && <Text style={[s.rowSub, { color: colors.primary }]}>ref: {o.affiliate_code}</Text>}
                </View>
                <View style={[s.statusBadge, { backgroundColor: o.status === "pending" ? "#92400e" : "#166534" }]}>
                  <Text style={{ color: "#fff", fontSize: 11, fontFamily: "Inter_400Regular" }}>{o.status}</Text>
                </View>
              </View>
            ))}
            {orders.length === 0 && <Text style={s.emptyText}>Aucune commande</Text>}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    glow: {
      position: "absolute", top: 0, left: 0, right: 0, height: 250,
      backgroundColor: "transparent", shadowColor: colors.primary,
      shadowOpacity: 0.1, shadowRadius: 80, shadowOffset: { width: 0, height: 0 },
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: 40 + (Platform.OS === "web" ? 34 : 0),
    },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
    headerTitle: { fontSize: 22, fontWeight: "900" as const, color: "#fff", fontFamily: "Inter_700Bold" },
    headerRed: { color: colors.primary },
    menuRow: { flexDirection: "row", gap: 8 },
    menuItem: {
      flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8,
      borderRadius: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    },
    menuItemActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    menuText: { fontSize: 13, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    menuTextActive: { color: "#fff", fontWeight: "600" as const, fontFamily: "Inter_600SemiBold" },
    sectionTitle: { fontSize: 20, fontWeight: "700" as const, color: colors.foreground, fontFamily: "Inter_700Bold", marginBottom: 14 },
    sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
    statsGrid: { flexDirection: "row", flexWrap: "wrap" as const, gap: 10 },
    statCard: {
      flex: 1, minWidth: "45%", backgroundColor: colors.card, borderRadius: 12,
      borderWidth: 1, borderColor: colors.border, padding: 14, gap: 4,
    },
    statValue: { fontSize: 18, fontWeight: "700" as const, color: colors.foreground, fontFamily: "Inter_700Bold" },
    statLabel: { fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    formCard: {
      backgroundColor: colors.card, borderRadius: 12, borderWidth: 1,
      borderColor: colors.border, padding: 16, marginBottom: 16,
    },
    input: {
      backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
      borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: colors.foreground,
      fontSize: 14, marginBottom: 10, fontFamily: "Inter_400Regular",
    },
    formBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
    addBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    addBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" as const, fontFamily: "Inter_600SemiBold" },
    row: {
      flexDirection: "row", alignItems: "center", backgroundColor: colors.card,
      borderRadius: 12, borderWidth: 1, borderColor: colors.border,
      padding: 14, marginBottom: 10, gap: 10,
    },
    rowTitle: { fontSize: 14, fontWeight: "600" as const, color: colors.foreground, fontFamily: "Inter_600SemiBold" },
    rowSub: { fontSize: 12, color: colors.mutedForeground, marginTop: 2, fontFamily: "Inter_400Regular" },
    rowActions: { flexDirection: "row", gap: 8, alignItems: "center" },
    actionBtn: {
      paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
      backgroundColor: colors.muted, alignItems: "center", justifyContent: "center",
    },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    btnRed: { flex: 1, backgroundColor: colors.primary, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
    btnRedText: { color: "#fff", fontWeight: "600" as const, fontSize: 14, fontFamily: "Inter_600SemiBold" },
    btnGhost: { flex: 1, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
    btnGhostText: { color: colors.foreground, fontSize: 14, fontFamily: "Inter_400Regular" },
    emptyText: { textAlign: "center", color: colors.mutedForeground, fontSize: 14, paddingVertical: 20, fontFamily: "Inter_400Regular" },
  });
