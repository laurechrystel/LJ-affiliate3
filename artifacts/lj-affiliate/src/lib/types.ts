/**
 * 📋 Types TypeScript pour les nouvelles fonctionnalités PDG
 * À ajouter dans src/lib/types.ts ou types/admin.ts
 */

// ============================================================================
// PRODUITS
// ============================================================================

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  promo_price?: number;
  image_url?: string;
  pdf_url?: string;
  affiliate_link: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  promo_price: string;
}

// ============================================================================
// COMMANDES
// ============================================================================

export type OrderStatus = "pending" | "paid" | "rejected";

export interface Order {
  id: string;
  product_id: string;
  product_name?: string;
  product_price?: number;
  affiliate_code?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  payment_method: "flooz" | "wave" | "orange" | "mixx";
  payer_number: string;
  transaction_reference?: string;
  status: OrderStatus;
  amount?: number;
  created_at: string;
  updated_at?: string;
  validated_at?: string;
  rejected_at?: string;
  rejection_reason?: string;
}

export interface OrderCheckoutPayload {
  product_id: string;
  affiliate_code?: string;
  first_name: string;
  last_name: string;
  email: string;
  payment_method: string;
  payer_number: string;
  transaction_reference?: string;
}

// ============================================================================
// AFFILIÉS / PROFILS
// ============================================================================

export interface Profile {
  id: string;
  username: string;
  email: string;
  affiliate_code: string;
  commission_rate: number;
  total_revenue: number;
  total_sales: number;
  last_sale_date?: string;
  affiliate_link?: string;
  created_at: string;
  updated_at?: string;
}

export interface ProfileEditData {
  username: string;
  email: string;
  affiliate_code: string;
  commission_rate: number;
  total_revenue: number;
  total_sales?: number;
}

// ============================================================================
// COMMISSIONS
// ============================================================================

export type CommissionStatus = "pending" | "paid" | "processed";

export interface Commission {
  id: string;
  affiliate_code: string;
  order_id: string;
  amount: number;
  status: CommissionStatus;
  created_at: string;
  paid_at?: string;
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export type NotificationType = "success" | "error" | "info" | "warning" | "pending";

export interface Notification {
  id: string;
  affiliate_code: string;
  message: string;
  type: NotificationType;
  read: boolean;
  created_at: string;
}

// ============================================================================
// STATISTIQUES PDG
// ============================================================================

export interface PDGStatistics {
  id: string;
  total_revenue: number;
  total_sales: number;
  total_affiliates: number;
  total_products: number;
  updated_at: string;
}

export interface PDGStats {
  total_revenue: number;
  total_sales: number;
  total_affiliates: number;
  total_products: number;
}

// ============================================================================
// PARAMÈTRES PDG
// ============================================================================

export interface PDGSettings {
  commission_default: number;
  platform_name: string;
  platform_description: string;
  email_notifications: boolean;
  auto_approve_orders: boolean;
  payment_gateway: "flooz" | "wave" | "orange";
  support_email: string;
}

// ============================================================================
// EMAIL / PDF SERVICE
// ============================================================================

export interface EmailPayload {
  to: string;
  clientName: string;
  productName: string;
  pdfUrl: string;
  orderReference: string;
}

export interface SendPdfResult {
  success: boolean;
  message: string;
  order?: Order;
}

export interface ApproveOrderResult {
  success: boolean;
  message: string;
  order: Order;
}

export interface RejectOrderResult {
  success: boolean;
  message: string;
}

// ============================================================================
// COMPONENTE PROPS
// ============================================================================

export interface AdminProductFormProps {
  product?: Product;
  onSave: () => void;
  onCancel: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export interface AdminDashboardPDGProps {
  orders: Order[];
  products: Product[];
  users: Profile[];
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export interface AdminSettingsPDGProps {
  users: Profile[];
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export interface OrderActionsProps {
  order: Order;
  onSuccess: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

// ============================================================================
// TOAST
// ============================================================================

export interface Toast {
  id: number;
  msg: string;
  type: "success" | "error" | "info";
}

// ============================================================================
// ANALYTICS
// ============================================================================

export interface AffiliateSalesSummary {
  affiliate_code: string;
  username: string;
  total_sales: number;
  paid_sales: number;
  total_revenue: number;
  last_sale_date?: string;
}

export interface AffiliateCommissionsSummary {
  affiliate_code: string;
  total_commissions: number;
  paid_amount: number;
  pending_amount: number;
  total_amount: number;
}

export interface DailyRevenueSummary {
  revenue_date: string;
  sales_count: number;
  daily_revenue: number;
}

// ============================================================================
// HELPER TYPES
// ============================================================================

export type MenuKey =
  | "pdg-dashboard"
  | "dashboard"
  | "revenus"
  | "ventes"
  | "users"
  | "products"
  | "orders"
  | "notifications"
  | "payments"
  | "settings";

export interface MenuOption {
  key: MenuKey;
  label: string;
  icon: React.ReactNode;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  total: number;
}
