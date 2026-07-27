import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/hooks/useColors";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category?: string;
  image_url?: string;
}

export default function ProductsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    const { data } = await supabase.from("products").select("*");
    setProducts(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  const goToCheckout = (product: Product) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/checkout", params: { product: product.name } });
  };

  const s = styles(colors, insets);

  if (loading) {
    return (
      <View style={[s.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={s.container}>
      <View style={s.glow} />

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={products.length > 0}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View style={s.listHeader}>
            <Text style={s.title}>Produits Digitaux</Text>
            <Text style={s.subtitle}>{products.length} produits disponibles</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="package" size={48} color={colors.mutedForeground} />
            <Text style={s.emptyText}>Aucun produit disponible</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard product={item} onBuy={() => goToCheckout(item)} colors={colors} />
        )}
      />
    </View>
  );
}

function ProductCard({ product, onBuy, colors }: { product: Product; onBuy: () => void; colors: ReturnType<typeof useColors> }) {
  const s = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      marginBottom: 14,
      marginHorizontal: 20,
    },
    topRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    badge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
    },
    badgeText: {
      color: "#fff",
      fontSize: 11,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
    price: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: "700" as const,
      fontFamily: "Inter_700Bold",
    },
    name: {
      fontSize: 17,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 6,
    },
    desc: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      lineHeight: 19,
      marginBottom: 14,
    },
    btn: {
      backgroundColor: colors.primary,
      paddingVertical: 13,
      borderRadius: 12,
      alignItems: "center",
    },
    btnText: {
      color: "#fff",
      fontSize: 14,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
  });

  return (
    <View style={s.card}>
      <View style={s.topRow}>
        <View style={s.badge}>
          <Text style={s.badgeText}>{product.category || "Digital"}</Text>
        </View>
        <Text style={s.price}>{product.price} FCFA</Text>
      </View>
      <Text style={s.name}>{product.name}</Text>
      <Text style={s.desc} numberOfLines={3}>{product.description}</Text>
      <TouchableOpacity style={s.btn} onPress={onBuy} testID={`buy-btn-${product.id}`}>
        <Text style={s.btnText}>Acheter le produit</Text>
      </TouchableOpacity>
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
    list: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: 100 + (Platform.OS === "web" ? 34 : 0),
    },
    listHeader: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    title: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginTop: 4,
      fontFamily: "Inter_400Regular",
    },
    empty: {
      alignItems: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyText: {
      fontSize: 16,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
  });
