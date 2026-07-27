-- 🔴 Migration Supabase pour les nouvelles fonctionnalités PDG
-- Exécutez ces commandes SQL dans la console Supabase

-- 1️⃣ AJOUTER LES COLONNES AU PDF POUR LES PRODUITS
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS pdf_url TEXT,
ADD COLUMN IF NOT EXISTS affiliate_link TEXT UNIQUE;

-- 2️⃣ AMÉLIORER LA TABLE COMMANDES
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS product_name TEXT,
ADD COLUMN IF NOT EXISTS product_price DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS validated_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS amount DECIMAL(10, 2);

-- 3️⃣ AMÉLIORATIONS PROFILS AFFILIÉS
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS total_sales INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_sale_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS affiliate_link TEXT;

-- 4️⃣ TABLE COMMISSIONS (si n'existe pas)
CREATE TABLE IF NOT EXISTS commissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_code TEXT NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'processed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_commissions_affiliate_code ON commissions(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_commissions_order_id ON commissions(order_id);
CREATE INDEX IF NOT EXISTS idx_commissions_status ON commissions(status);

-- 5️⃣ TABLE NOTIFICATIONS (amélioration)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_code TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('success', 'error', 'info', 'warning', 'pending')),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_affiliate_code ON notifications(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- 6️⃣ TABLE POUR LES STATISTIQUES PDG
CREATE TABLE IF NOT EXISTS pdg_statistics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  total_revenue DECIMAL(15, 2) DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  total_affiliates INTEGER DEFAULT 0,
  total_products INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insérer une ligne par défaut
INSERT INTO pdg_statistics DEFAULT VALUES ON CONFLICT DO NOTHING;

-- 7️⃣ TRIGGER POUR METTRE À JOUR LES STATISTIQUES PDG AUTOMATIQUEMENT
CREATE OR REPLACE FUNCTION update_pdg_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
    UPDATE pdg_statistics
    SET 
      total_revenue = total_revenue + COALESCE(NEW.amount, 0),
      total_sales = total_sales + 1,
      updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_pdg_stats ON orders;
CREATE TRIGGER trigger_update_pdg_stats
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_pdg_stats();

-- 8️⃣ VUES POUR ANALYTICS

-- Vente par affilié
CREATE OR REPLACE VIEW affiliate_sales_summary AS
SELECT 
  p.affiliate_code,
  p.username,
  COUNT(o.id) as total_sales,
  COUNT(o.id) FILTER (WHERE o.status = 'paid') as paid_sales,
  COALESCE(SUM(o.amount) FILTER (WHERE o.status = 'paid'), 0) as total_revenue,
  MAX(o.created_at) as last_sale_date
FROM profiles p
LEFT JOIN orders o ON p.affiliate_code = o.affiliate_code
GROUP BY p.id, p.affiliate_code, p.username;

-- Commissions par affilié
CREATE OR REPLACE VIEW affiliate_commissions_summary AS
SELECT 
  affiliate_code,
  COUNT(*) as total_commissions,
  COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0) as paid_amount,
  COALESCE(SUM(amount) FILTER (WHERE status = 'pending'), 0) as pending_amount,
  COALESCE(SUM(amount), 0) as total_amount
FROM commissions
GROUP BY affiliate_code;

-- Revenus par jour
CREATE OR REPLACE VIEW daily_revenue_summary AS
SELECT 
  DATE(created_at) as revenue_date,
  COUNT(*) as sales_count,
  COALESCE(SUM(amount), 0) as daily_revenue
FROM orders
WHERE status = 'paid'
GROUP BY DATE(created_at)
ORDER BY revenue_date DESC;

-- 9️⃣ DONNER LES PERMISSIONS APPROPRIÉES
GRANT SELECT ON pdg_statistics TO anon;
GRANT SELECT, UPDATE ON pdg_statistics TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON commissions TO authenticated;
GRANT SELECT, INSERT ON notifications TO authenticated;

-- 🔟 INDEX POUR LES PERFORMANCES
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_affiliate_code ON orders(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active) WHERE active = true;

-- ✅ VÉRIFICATION
-- Afficher les colonnes ajoutées
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'products' 
ORDER BY ordinal_position;

SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'orders' 
ORDER BY ordinal_position;
