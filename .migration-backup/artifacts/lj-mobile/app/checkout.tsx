import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/hooks/useColors";

const PAYMENT_OPTIONS = [
  "Choisir paiement",
  "Moovmoney (+228 97 26 62 32)",
  "Mixx by Yas (+228 71 56 78 19)",
];

export default function CheckoutScreen() {
  const { product } = useLocalSearchParams<{ product?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [paymentIndex, setPaymentIndex] = useState(0);
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    country: "",
    reference: "",
  });

  const update = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });

  const handleOrder = async () => {
    if (!form.firstname || !form.lastname || !form.email || !form.phone || !form.country) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (paymentIndex === 0) {
      Alert.alert("Erreur", "Veuillez choisir un mode de paiement.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    const affiliateCode = await AsyncStorage.getItem("affiliate_ref");

    const { error } = await supabase.from("orders").insert({
      product_name: product || "",
      firstname: form.firstname,
      lastname: form.lastname,
      email: form.email,
      phone: form.phone,
      country: form.country,
      payment_method: PAYMENT_OPTIONS[paymentIndex],
      payment_reference: form.reference || null,
      affiliate_code: affiliateCode,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      Alert.alert("Erreur", error.message);
      return;
    }

    Alert.alert("Commande envoyée", "Validation en cours.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const s = styles(colors, insets);

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={s.back} onPress={() => router.back()}>
          <Text style={s.backText}>← Retour</Text>
        </TouchableOpacity>

        <Text style={s.title}>Finaliser votre commande</Text>
        {product ? (
          <Text style={s.productLabel}>
            Produit : <Text style={s.productName}>{product}</Text>
          </Text>
        ) : null}

        <View style={s.card}>
          {(
            [
              { key: "firstname", label: "Prénom", type: "default" },
              { key: "lastname", label: "Nom", type: "default" },
              { key: "email", label: "Email", type: "email-address" },
              { key: "phone", label: "Numéro payeur", type: "phone-pad" },
              { key: "country", label: "Pays", type: "default" },
            ] as const
          ).map((f) => (
            <TextInput
              key={f.key}
              style={s.input}
              placeholder={f.label}
              placeholderTextColor={colors.mutedForeground}
              value={form[f.key]}
              onChangeText={(v) => update(f.key, v)}
              keyboardType={f.type as any}
              autoCapitalize={f.key === "email" ? "none" : "words"}
            />
          ))}

          <View style={s.pickerBox}>
            {PAYMENT_OPTIONS.map((opt, i) => (
              <TouchableOpacity
                key={opt}
                style={[s.pickerOption, paymentIndex === i && s.pickerOptionActive]}
                onPress={() => setPaymentIndex(i)}
              >
                <Text style={[s.pickerText, paymentIndex === i && s.pickerTextActive]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={s.input}
            placeholder="Référence paiement (facultatif)"
            placeholderTextColor={colors.mutedForeground}
            value={form.reference}
            onChangeText={(v) => update("reference", v)}
          />

          <TouchableOpacity
            style={[s.btn, loading && s.btnDisabled]}
            onPress={handleOrder}
            disabled={loading}
            testID="checkout-submit-btn"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.btnText}>Passer la commande →</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingHorizontal: 20,
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
      paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
    },
    back: { marginBottom: 20 },
    backText: { color: colors.mutedForeground, fontSize: 14, fontFamily: "Inter_400Regular" },
    title: {
      fontSize: 26, fontWeight: "900" as const, color: colors.foreground,
      fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 8,
    },
    productLabel: {
      fontSize: 14, color: colors.mutedForeground, textAlign: "center",
      marginBottom: 24, fontFamily: "Inter_400Regular",
    },
    productName: { color: colors.primary, fontFamily: "Inter_600SemiBold" },
    card: {
      backgroundColor: colors.card, borderRadius: colors.radius,
      borderWidth: 1, borderColor: colors.border, padding: 20,
    },
    input: {
      backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
      borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
      color: colors.foreground, fontSize: 15, marginBottom: 12,
      fontFamily: "Inter_400Regular",
    },
    pickerBox: { marginBottom: 12, gap: 8 },
    pickerOption: {
      paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10,
      backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
    },
    pickerOptionActive: { borderColor: colors.primary, backgroundColor: colors.primary + "22" },
    pickerText: { fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    pickerTextActive: { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
    btn: {
      backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12,
      alignItems: "center", marginTop: 8,
    },
    btnDisabled: { opacity: 0.6 },
    btnText: { color: "#fff", fontSize: 16, fontWeight: "600" as const, fontFamily: "Inter_600SemiBold" },
  });
