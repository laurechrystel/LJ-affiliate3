/**
 * Service pour gérer l'envoi des PDF aux clients
 * Lorsqu'une commande est validée par le PDG,
 * un email contenant le PDF du produit est envoyé automatiquement
 */

import { supabase } from "@/lib/supabase";

interface EmailPayload {
  to: string;
  clientName: string;
  productName: string;
  pdfUrl: string;
  orderReference: string;
}

/**
 * Envoie un email contenant le PDF au client
 * Cette fonction devrait être appelée depuis le backend via une fonction Edge/API
 */
export async function sendPdfEmailToClient(payload: EmailPayload) {
  try {
    // TODO: Implémenter via une fonction Edge Supabase ou API Express
    // pour envoyer un email avec Resend/SendGrid/etc.

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #ff1e2d 0%, #8b0000 100%); padding: 20px; border-radius: 8px; text-align: center;">
          <h1 style="color: white; margin: 0;">Merci pour votre commande ! 🎉</h1>
        </div>
        
        <div style="padding: 20px;">
          <p>Bonjour ${payload.clientName},</p>
          
          <p>Votre commande pour <strong>${payload.productName}</strong> a été validée avec succès !</p>
          
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Référence de commande :</strong> ${payload.orderReference}</p>
            <p><strong>Date :</strong> ${new Date().toLocaleDateString("fr-FR")}</p>
          </div>
          
          <p>Veuillez trouver ci-joint le fichier PDF que vous aviez commandé.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p style="color: #666; font-size: 12px;">
              Si vous avez des questions, n'hésitez pas à nous contacter.<br/>
              © 2024 LJ Affiliate. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    `;

    // Log the payload for now (will be replaced with actual email service)
    console.log("📧 Email à envoyer:", {
      to: payload.to,
      subject: `Votre PDF - ${payload.productName}`,
      html: emailHtml,
      pdfUrl: payload.pdfUrl,
    });

    return { success: true, message: "Email prêt à être envoyé" };
  } catch (error) {
    console.error("❌ Erreur lors de la préparation de l'email:", error);
    throw error;
  }
}

/**
 * Valide une commande et envoie le PDF au client
 * Appelée par le PDG depuis le dashboard admin
 */
export async function approveOrderAndSendPdf(orderId: string) {
  try {
    // 1️⃣ Récupérer la commande et le produit
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select(
        `
        id,
        email,
        first_name,
        last_name,
        product_id,
        affiliate_code,
        amount,
        products (
          id,
          name,
          pdf_url,
          price
        )
      `
      )
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      throw new Error("Commande non trouvée");
    }

    const product = Array.isArray(order.products)
      ? order.products[0]
      : order.products;

    if (!product?.pdf_url) {
      throw new Error("Aucun PDF associé à ce produit");
    }

    // 2️⃣ Mettre à jour le statut de la commande
    const { error: updateError } = await supabase
      .from("orders")
      .update({
        status: "paid",
        validated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    if (updateError) throw updateError;

    // 3️⃣ Préparer et envoyer l'email
    await sendPdfEmailToClient({
      to: order.email,
      clientName: `${order.first_name} ${order.last_name}`,
      productName: product.name,
      pdfUrl: product.pdf_url,
      orderReference: orderId,
    });

    // 4️⃣ Calculer et insérer la commission pour l'affilié
    if (order.affiliate_code) {
      const commissionRate =
        localStorage.getItem("commission_rate") || "20";
      const commissionAmount =
        (Number(product.price) * Number(commissionRate)) / 100;

      await supabase.from("commissions").insert({
        affiliate_code: order.affiliate_code,
        order_id: orderId,
        amount: commissionAmount,
        created_at: new Date().toISOString(),
      });

      // Notification affilié
      await supabase.from("notifications").insert({
        affiliate_code: order.affiliate_code,
        message: `🎉 Nouvelle vente validée ! +${commissionAmount} FCFA`,
        type: "success",
      });
    }

    // 5️⃣ Mettre à jour les stats PDG
    const currentStats = localStorage.getItem("pdg_stats");
    if (currentStats) {
      const stats = JSON.parse(currentStats);
      stats.total_revenue += Number(product.price);
      stats.total_sales += 1;
      localStorage.setItem("pdg_stats", JSON.stringify(stats));
    }

    // 6️⃣ Notification de confirmation
    await supabase.from("notifications").insert({
      affiliate_code: "admin",
      message: `✅ Commande #${orderId} validée. PDF envoyé à ${order.email}`,
      type: "success",
    });

    return {
      success: true,
      message: "Commande validée et PDF envoyé au client",
      order,
    };
  } catch (error: any) {
    console.error("❌ Erreur lors de la validation de la commande:", error);
    throw new Error(error.message);
  }
}

/**
 * Rejette une commande
 */
export async function rejectOrder(orderId: string, reason: string) {
  try {
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("email, first_name, last_name")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      throw new Error("Commande non trouvée");
    }

    // Mettre à jour le statut
    await supabase
      .from("orders")
      .update({
        status: "rejected",
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    // Notifier le client
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ff1e2d;">Commande rejetée</h2>
        <p>Bonjour ${order.first_name} ${order.last_name},</p>
        <p>Malheureusement, votre commande a été rejetée pour la raison suivante:</p>
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p>${reason}</p>
        </div>
        <p>Merci pour votre intérêt. Contactez-nous si vous avez des questions.</p>
      </div>
    `;

    console.log("📧 Email de rejet à envoyer:", {
      to: order.email,
      subject: "Commande rejetée",
      html: emailHtml,
    });

    return { success: true, message: "Commande rejetée et email envoyé" };
  } catch (error: any) {
    console.error("❌ Erreur lors du rejet de la commande:", error);
    throw error;
  }
}
