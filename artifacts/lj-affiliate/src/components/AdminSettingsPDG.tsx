import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Settings,
  Save,
  X,
  ChevronDown,
  AlertCircle,
  Info,
  Eye,
  EyeOff,
  Users,
  Edit3,
} from "lucide-react";

interface PDGSettings {
  commission_default: number;
  platform_name: string;
  platform_description: string;
  email_notifications: boolean;
  auto_approve_orders: boolean;
  payment_gateway: string;
  support_email: string;
}

interface AffiliateData {
  id: string;
  username: string;
  email: string;
  affiliate_code: string;
  commission_rate: number;
  total_revenue: number;
  total_sales: number;
  status: string;
}

export default function AdminSettingsPDG({ users, addToast }: any) {
  const [settings, setSettings] = useState<PDGSettings>({
    commission_default: 20,
    platform_name: localStorage.getItem("platform_name") || "LJ Affiliate",
    platform_description:
      localStorage.getItem("platform_desc") || "Plateforme d'affiliation",
    email_notifications: true,
    auto_approve_orders: false,
    payment_gateway: "flooz",
    support_email: localStorage.getItem("support_email") || "",
  });

  const [editSettings, setEditSettings] = useState(false);
  const [editForm, setEditForm] = useState<PDGSettings>(settings);
  const [loading, setLoading] = useState(false);

  const [expandedAffiliate, setExpandedAffiliate] = useState<string | null>(
    null
  );
  const [editAffiliate, setEditAffiliate] = useState<AffiliateData | null>(
    null
  );
  const [editAffiliateForm, setEditAffiliateForm] =
    useState<AffiliateData | null>(null);

  // Load settings
  useEffect(() => {
    const savedSettings = localStorage.getItem("pdg_settings");
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setSettings(parsed);
      setEditForm(parsed);
    }
  }, []);

  /* ─── SAVE PLATFORM SETTINGS ─── */
  async function saveSettings() {
    setLoading(true);
    try {
      localStorage.setItem("platform_name", editForm.platform_name);
      localStorage.setItem("platform_desc", editForm.platform_description);
      localStorage.setItem("support_email", editForm.support_email);
      localStorage.setItem("pdg_settings", JSON.stringify(editForm));
      setSettings(editForm);
      addToast("Paramètres enregistrés ✓", "success");
      setEditSettings(false);
    } catch (error) {
      addToast("Erreur lors de la sauvegarde", "error");
    } finally {
      setLoading(false);
    }
  }

  /* ─── SAVE AFFILIATE DATA ─── */
  async function saveAffiliateData() {
    if (!editAffiliate || !editAffiliateForm) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          commission_rate: editAffiliateForm.commission_rate,
          total_revenue: editAffiliateForm.total_revenue,
          total_sales: editAffiliateForm.total_sales,
          username: editAffiliateForm.username,
          email: editAffiliateForm.email,
        })
        .eq("id", editAffiliate.id);

      if (error) throw new Error(error.message);
      addToast("Données de l'affilié mises à jour ✓", "success");
      setEditAffiliate(null);
      setExpandedAffiliate(null);
    } catch (error: any) {
      addToast("Erreur: " + error.message, "error");
    }
  }

  return (
    <div className="fade-in space-y-6">
      {/* ═══ PLATFORM SETTINGS ═══ */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Settings size={18} /> Paramètres de la plateforme
        </h2>

        {editSettings ? (
          <div className="glass rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold text-sm text-white/70">
              Configuration générale
            </h3>

            <div>
              <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
                Nom de la plateforme
              </label>
              <input
                className="input"
                value={editForm.platform_name}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    platform_name: e.target.value,
                  })
                }
                placeholder="LJ Affiliate"
              />
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
                Description
              </label>
              <textarea
                className="input resize-none"
                rows={2}
                value={editForm.platform_description}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    platform_description: e.target.value,
                  })
                }
                placeholder="Description de votre plateforme"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
                  Commission par défaut (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="input mb-0"
                  value={editForm.commission_default}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      commission_default: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
                  Passerelle de paiement
                </label>
                <select
                  className="input mb-0"
                  value={editForm.payment_gateway}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      payment_gateway: e.target.value,
                    })
                  }
                >
                  <option value="flooz">Flooz</option>
                  <option value="wave">Wave</option>
                  <option value="orange">Orange Money</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
                Email de support
              </label>
              <input
                type="email"
                className="input"
                value={editForm.support_email}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    support_email: e.target.value,
                  })
                }
                placeholder="support@example.com"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.email_notifications}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      email_notifications: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-red-500"
                />
                <span className="text-sm text-white/70">
                  Notifications par email
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.auto_approve_orders}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      auto_approve_orders: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-red-500"
                />
                <span className="text-sm text-white/70">
                  Valider automatiquement les commandes
                </span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={saveSettings}
                disabled={loading}
                className="btn-red flex-1 text-sm px-4 py-2.5 h-auto rounded-xl"
              >
                <Save size={14} className="mr-1 inline" />
                {loading ? "Sauvegarde..." : "Enregistrer"}
              </button>
              <button
                onClick={() => setEditSettings(false)}
                className="btn-ghost flex-1 text-sm px-4 py-2.5 h-auto rounded-xl"
              >
                <X size={14} className="mr-1 inline" />
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div>
                <p className="font-medium text-sm">{settings.platform_name}</p>
                <p className="text-white/40 text-xs">
                  {settings.platform_description}
                </p>
              </div>
              <button
                onClick={() => setEditSettings(true)}
                className="btn-red text-sm px-3 py-1.5 h-auto rounded-lg"
              >
                <Settings size={13} className="inline mr-1" />
                Modifier
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-white/40">Commission défaut</p>
                <p className="font-semibold text-red-400">
                  {settings.commission_default}%
                </p>
              </div>
              <div>
                <p className="text-white/40">Passerelle paiement</p>
                <p className="font-semibold">{settings.payment_gateway}</p>
              </div>
              <div>
                <p className="text-white/40">Support</p>
                <p className="font-semibold text-blue-400 truncate">
                  {settings.support_email || "—"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══ AFFILIATE DATA MANAGEMENT ═══ */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Users size={18} /> Gestion des données affiliés
        </h2>
        <p className="text-white/40 text-sm mb-4">
          Modifiez les commissions, revenus et ventes de chaque affilié
        </p>

        <div className="space-y-2">
          {users && users.length > 0 ? (
            users.map((u: any) => (
              <div
                key={u.id}
                className="glass rounded-xl overflow-hidden transition"
              >
                {/* HEADER */}
                <button
                  onClick={() =>
                    setExpandedAffiliate(
                      expandedAffiliate === u.id ? null : u.id
                    )
                  }
                  className="w-full p-4 flex items-center justify-between hover:bg-white/[0.03] transition"
                >
                  <div className="flex items-center gap-3 flex-1 text-left">
                    <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center font-bold text-red-400 shrink-0">
                      {u.username?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{u.username}</p>
                      <p className="text-white/40 text-xs">{u.email}</p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-green-400 font-bold text-sm">
                        {u.total_revenue || 0} FCFA
                      </p>
                      <p className="text-white/30 text-xs">
                        {u.total_sales || 0} ventes
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-white/40 transition ${
                      expandedAffiliate === u.id ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* EXPANDED EDIT VIEW */}
                {expandedAffiliate === u.id && (
                  <div className="border-t border-white/5 bg-white/[0.01] p-4 space-y-3 fade-in">
                    {editAffiliate?.id === u.id && editAffiliateForm ? (
                      <>
                        <h4 className="text-xs uppercase tracking-wider text-white/50 mb-3">
                          ✏️ Modifier les données
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-white/50 mb-1">
                              Nom d'utilisateur
                            </label>
                            <input
                              className="input mb-0 text-sm h-9"
                              value={editAffiliateForm.username}
                              onChange={(e) =>
                                setEditAffiliateForm({
                                  ...editAffiliateForm,
                                  username: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/50 mb-1">
                              Email
                            </label>
                            <input
                              className="input mb-0 text-sm h-9"
                              type="email"
                              value={editAffiliateForm.email}
                              onChange={(e) =>
                                setEditAffiliateForm({
                                  ...editAffiliateForm,
                                  email: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/50 mb-1">
                              Commission (%)
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              className="input mb-0 text-sm h-9"
                              value={editAffiliateForm.commission_rate}
                              onChange={(e) =>
                                setEditAffiliateForm({
                                  ...editAffiliateForm,
                                  commission_rate: Number(e.target.value),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/50 mb-1">
                              Revenus totaux (FCFA)
                            </label>
                            <input
                              type="number"
                              className="input mb-0 text-sm h-9"
                              value={editAffiliateForm.total_revenue}
                              onChange={(e) =>
                                setEditAffiliateForm({
                                  ...editAffiliateForm,
                                  total_revenue: Number(e.target.value),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/50 mb-1">
                              Nombre de ventes
                            </label>
                            <input
                              type="number"
                              className="input mb-0 text-sm h-9"
                              value={editAffiliateForm.total_sales}
                              onChange={(e) =>
                                setEditAffiliateForm({
                                  ...editAffiliateForm,
                                  total_sales: Number(e.target.value),
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={saveAffiliateData}
                            className="btn-red text-xs px-3 py-1.5 h-auto rounded-lg"
                          >
                            <Save size={12} className="inline mr-1" />
                            Enregistrer
                          </button>
                          <button
                            onClick={() => {
                              setEditAffiliate(null);
                              setEditAffiliateForm(null);
                            }}
                            className="btn-ghost text-xs px-3 py-1.5 h-auto rounded-lg"
                          >
                            <X size={12} className="inline mr-1" />
                            Annuler
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h4 className="text-xs uppercase tracking-wider text-white/50 mb-2">
                          Données actuelles
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-white/40">Commission</p>
                            <p className="font-bold text-red-400">
                              {u.commission_rate || 20}%
                            </p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-white/40">Revenus</p>
                            <p className="font-bold text-green-400">
                              {u.total_revenue || 0} FCFA
                            </p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-white/40">Ventes</p>
                            <p className="font-bold text-blue-400">
                              {u.total_sales || 0}
                            </p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-white/40">Code</p>
                            <p className="font-mono font-bold text-white/70">
                              {u.affiliate_code}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setEditAffiliate(u);
                            setEditAffiliateForm({
                              id: u.id,
                              username: u.username,
                              email: u.email,
                              affiliate_code: u.affiliate_code,
                              commission_rate: u.commission_rate || 20,
                              total_revenue: u.total_revenue || 0,
                              total_sales: u.total_sales || 0,
                              status: u.status || "active",
                            });
                          }}
                          className="btn-red text-xs px-3 py-1.5 h-auto rounded-lg w-full"
                        >
                          <Edit3 size={12} className="inline mr-1" />
                          Modifier les données
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="glass rounded-2xl p-8 text-center text-white/20">
              <Users size={32} className="mx-auto mb-2 opacity-30" />
              <p>Aucun affilié pour le moment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
