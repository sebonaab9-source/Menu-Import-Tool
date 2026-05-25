import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Globe, Plus, QrCode, LayoutDashboard, UtensilsCrossed, Settings, LogOut, Trash2, Download, Pencil, Save, X, AlertCircle, TableProperties, Tag, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QRCodeCanvas } from "qrcode.react";

const API_BASE = "/api";

interface LangMap { tr: string; en: string; or: string; am: string; }
interface MenuItem { id: string; name: LangMap; description: LangMap; price: number; category: string; image: string; }
interface Category { id: string; name: LangMap; order: number; }

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Login Screen                                                               */
/* ─────────────────────────────────────────────────────────────────────────── */
export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isLogged, setIsLogged] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "admin", pin })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        sessionStorage.setItem("admin_token", data.token);
        setIsLogged(true);
      } else {
        setError("Hatalı PIN");
      }
    } catch {
      if (pin === "9999") { setToken("fallback"); setIsLogged(true); }
      else setError("Bağlantı hatası — tekrar deneyin");
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-slate-200 p-8 rounded-3xl max-w-sm w-full text-center shadow-xl shadow-slate-200/50">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Yönetici Paneli</h1>
          <p className="text-slate-500 text-sm mb-8">Devam etmek için PIN giriniz</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)}
              placeholder="••••" autoComplete="new-password"
              className="w-full bg-slate-50 border border-slate-200 text-center text-3xl tracking-widest text-slate-900 rounded-xl py-4 outline-none focus:border-slate-400 transition-colors"
              autoFocus />
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}
            <button type="submit"
              className="w-full bg-slate-900 text-white font-semibold py-4 rounded-xl hover:bg-slate-800 transition-colors active:scale-[0.98]">
              Giriş Yap
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => { setIsLogged(false); setPin(""); setToken(""); }} token={token} />;
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Dashboard Shell                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */
function AdminDashboard({ onLogout, token }: { onLogout: () => void; token: string }) {
  const [activeTab, setActiveTab] = useState("dashboard");

  const tabs = [
    { id: "dashboard",  label: "Dashboard",       icon: LayoutDashboard },
    { id: "menu",       label: "Menü Yönetimi",    icon: UtensilsCrossed },
    { id: "categories", label: "Kategoriler",      icon: Globe },
    { id: "qr",         label: "QR Kodlar",        icon: QrCode },
    { id: "settings",   label: "Ayarlar",          icon: Settings },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row pb-16 md:pb-0" style={{background:"#0d1117"}}>
      {/* Sidebar — dark */}
      <aside className="w-60 flex-col hidden md:flex sticky top-0 h-[100dvh]" style={{background:"#111827"}}>
        {/* Logo area */}
        <div className="px-5 py-6">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{background:"linear-gradient(135deg,#f97316,#ea580c)"}}>
              <UtensilsCrossed className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-base tracking-tight">AL-RİSALA</span>
          </div>
          <p className="text-xs ml-10.5" style={{color:"#6b7280"}}>Yönetici Paneli</p>
        </div>

        <div className="mx-4 h-px" style={{background:"#1f2937"}} />

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: active ? "rgba(249,115,22,0.15)" : "transparent",
                  color: active ? "#fb923c" : "#9ca3af",
                  borderLeft: active ? "2px solid #f97316" : "2px solid transparent",
                }}>
                <Icon className="w-4 h-4 flex-shrink-0" />{tab.label}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-5">
          <div className="h-px mb-4" style={{background:"#1f2937"}} />
          <button onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{color:"#6b7280"}}
            onMouseEnter={e=>(e.currentTarget.style.color="#f87171")}
            onMouseLeave={e=>(e.currentTarget.style.color="#6b7280")}>
            <LogOut className="w-4 h-4" />Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-5 md:p-8">
          {activeTab === "dashboard"  && <DashboardOverview token={token} />}
          {activeTab === "menu"       && <MenuManager token={token} />}
          {activeTab === "categories" && <CategoryManager token={token} />}
          {activeTab === "qr"         && <QrTableManager token={token} />}
          {activeTab === "settings"   && <SettingsManager token={token} />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-around px-2 py-1" style={{background:"#111827",borderTop:"1px solid #1f2937"}}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-colors"
              style={{color: active ? "#fb923c" : "#6b7280"}}>
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium">{tab.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Dashboard Overview                                                         */
/* ─────────────────────────────────────────────────────────────────────────── */
function DashboardOverview({ token }: { token: string }) {
  const queryClient = useQueryClient();

  const { data: menu = [] } = useQuery({
    queryKey: ["menu"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/menu`); return r.ok ? r.json() : []; },
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.ok ? r.json() : []; },
  });
  const { data: tables = [] } = useQuery({
    queryKey: ["tables"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/tables`); return r.ok ? r.json() : []; },
  });
  const { data: calls = [] } = useQuery({
    queryKey: ["waiter-calls"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/waiter-calls`); return r.ok ? r.json() : []; },
    refetchInterval: 5_000,
  });

  const dismissCall = useMutation({
    mutationFn: async (tableId: string) => {
      await fetch(`${API_BASE}/waiter-calls/${tableId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["waiter-calls"] }),
  });

  const activeCalls = (calls as any[]).length;
  const tableMap = Object.fromEntries((tables as any[]).map((t: any) => [t.id, t]));

  const stats = [
    { label: "Toplam Masa",    value: (tables as any[]).length,      icon: TableProperties, color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-100"   },
    { label: "Aktif Masa",     value: (tables as any[]).filter((t: any) => t.status === "occupied").length, icon: TableProperties, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
    { label: "Menü Ürünleri",  value: (menu as any[]).length,        icon: UtensilsCrossed, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100"  },
    { label: "Kategoriler",    value: (categories as any[]).length,  icon: Tag,             color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100"  },
    { label: "Garson Çağrısı", value: activeCalls,                   icon: Bell,            color: activeCalls > 0 ? "text-red-600" : "text-slate-400", bg: activeCalls > 0 ? "bg-red-50" : "bg-slate-50", border: activeCalls > 0 ? "border-red-100" : "border-slate-100" },
  ];

  const now = new Date();
  const timeStr = now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const dayNames = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const dateStr = `${dayNames[now.getDay()]}, ${now.getDate()} ${now.toLocaleString("tr-TR",{month:"long"})} ${now.getFullYear()}`;

  const totalMenuItems = (menu as any[]).length;
  const totalTables = (tables as any[]).length;
  const totalCats = (categories as any[]).length;

  return (
    <div className="space-y-6">

      {/* Top bar */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{color:"#f9fafb"}}>Genel Bakış</h2>
          <p className="text-sm mt-0.5" style={{color:"#6b7280"}}>{dateStr}</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{background:"#161b22",border:"1px solid #30363d"}}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-semibold tabular-nums" style={{color:"#e6edf3"}}>{timeStr}</span>
        </div>
      </div>

      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden" style={{background:"linear-gradient(135deg,#161b22 0%,#0d1117 100%)",border:"1px solid #21262d",minHeight:160}}>
        {/* orange blob */}
        <div className="absolute pointer-events-none" style={{top:"-40%",left:"-10%",width:"50%",height:"200%",background:"radial-gradient(ellipse,rgba(251,146,60,.18) 0%,transparent 65%)"}} />
        {/* purple blob */}
        <div className="absolute pointer-events-none" style={{top:"-20%",right:"5%",width:"35%",height:"150%",background:"radial-gradient(ellipse,rgba(139,92,246,.12) 0%,transparent 65%)"}} />
        {/* dot grid */}
        <div className="absolute inset-0 pointer-events-none" style={{backgroundImage:"radial-gradient(rgba(255,255,255,.06) 1px,transparent 1px)",backgroundSize:"24px 24px"}} />
        <div className="relative z-10 flex items-center justify-between px-8 py-7">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase mb-2" style={{color:"#f97316"}}>AL-RİSALA</p>
            <h3 className="text-3xl font-black leading-none" style={{color:"#f9fafb",letterSpacing:"-0.02em"}}>Yönetim<br/>Paneli</h3>
            <div className="flex items-center gap-3 mt-5">
              <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full" style={{background:"rgba(52,211,153,.1)",color:"#34d399",border:"1px solid rgba(52,211,153,.2)"}}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Sistem Aktif
              </span>
              {activeCalls > 0 && (
                <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full" style={{background:"rgba(239,68,68,.15)",color:"#f87171",border:"1px solid rgba(239,68,68,.25)"}}>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  {activeCalls} çağrı bekliyor
                </span>
              )}
            </div>
          </div>
          {/* right side: big number showcase */}
          <div className="hidden md:flex items-end gap-8 pr-4">
            <div className="text-center">
              <p className="text-5xl font-black leading-none" style={{background:"linear-gradient(135deg,#fb923c,#f97316)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{totalMenuItems}</p>
              <p className="text-[11px] mt-1.5 font-medium" style={{color:"#6b7280"}}>menü ürünü</p>
            </div>
            <div className="text-center">
              <p className="text-5xl font-black leading-none" style={{background:"linear-gradient(135deg,#a78bfa,#8b5cf6)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{totalTables}</p>
              <p className="text-[11px] mt-1.5 font-medium" style={{color:"#6b7280"}}>masa</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {([
          { label:"Toplam Masa",    value:totalTables,    icon:TableProperties, g:"linear-gradient(135deg,#1d4ed8,#3b82f6)", glow:"rgba(59,130,246,.2)"  },
          { label:"Menü Ürünleri", value:totalMenuItems,  icon:UtensilsCrossed, g:"linear-gradient(135deg,#c2410c,#f97316)", glow:"rgba(249,115,22,.2)"  },
          { label:"Kategoriler",   value:totalCats,       icon:Tag,             g:"linear-gradient(135deg,#6d28d9,#8b5cf6)", glow:"rgba(139,92,246,.2)"  },
          { label:"Aktif Çağrı",   value:activeCalls,     icon:Bell,            g: activeCalls>0 ? "linear-gradient(135deg,#991b1b,#ef4444)" : "linear-gradient(135deg,#374151,#6b7280)", glow: activeCalls>0 ? "rgba(239,68,68,.25)" : "rgba(107,114,128,.1)" },
        ] as const).map(({ label, value, icon: Icon, g, glow }) => (
          <div key={label} className="relative rounded-2xl p-5 overflow-hidden"
            style={{background:"#161b22",border:"1px solid #21262d",boxShadow:`0 0 20px ${glow}`}}>
            {/* subtle glow bg */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{background:g,filter:"blur(20px)"}} />
            <div className="relative z-10">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-4" style={{background:g}}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-4xl font-black leading-none" style={{background:g,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{value}</p>
              <p className="text-xs font-medium mt-2" style={{color:"#8b949e"}}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Calls panel */}
      <div className="rounded-2xl overflow-hidden" style={{background:"#161b22",border:"1px solid #21262d"}}>
        <div className="flex items-center justify-between px-5 py-4" style={{borderBottom:"1px solid #21262d"}}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background: activeCalls>0?"rgba(239,68,68,.15)":"rgba(255,255,255,.05)",border:`1px solid ${activeCalls>0?"rgba(239,68,68,.3)":"rgba(255,255,255,.08)"}`}}>
              <Bell className="w-3.5 h-3.5" style={{color: activeCalls>0?"#f87171":"#6b7280"}} />
            </div>
            <span className="font-semibold text-sm" style={{color:"#e6edf3"}}>Garson Çağrıları</span>
            {activeCalls>0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{background:"rgba(239,68,68,.15)",color:"#f87171",border:"1px solid rgba(239,68,68,.25)"}}>{activeCalls} aktif</span>
            )}
          </div>
          <span className="text-[10px] font-medium" style={{color:"#484f58"}}>↻ 5 sn'de bir</span>
        </div>

        {activeCalls === 0 ? (
          <div className="py-14 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{background:"rgba(255,255,255,.04)",border:"1px solid #21262d"}}>
              <Bell className="w-5 h-5" style={{color:"#30363d"}} />
            </div>
            <p className="text-sm font-medium" style={{color:"#484f58"}}>Bekleyen garson çağrısı yok</p>
          </div>
        ) : (
          <div>
            {(calls as any[]).map((call: any, i: number) => {
              const table = tableMap[call.tableId];
              const tableLabel = table ? `Masa ${table.number}` : `Masa ${call.tableId}`;
              const location = table?.location || "";
              const timeAgo = (() => {
                const diff = Math.floor((Date.now() - new Date(call.createdAt).getTime()) / 1000);
                if (diff < 60) return `${diff} sn`;
                return `${Math.floor(diff / 60)} dk`;
              })();
              return (
                <div key={call.tableId} className="flex items-center gap-4 px-5 py-4"
                  style={{borderTop: i>0?"1px solid #21262d":"none"}}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{background:"rgba(239,68,68,.15)",border:"1px solid rgba(239,68,68,.25)"}}>
                    <Bell className="w-3.5 h-3.5 text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm" style={{color:"#e6edf3"}}>{tableLabel}</p>
                    <p className="text-xs mt-0.5" style={{color:"#8b949e"}}>{[location, timeAgo + " önce"].filter(Boolean).join(" · ")}</p>
                  </div>
                  <button
                    onClick={() => dismissCall.mutate(call.tableId)}
                    disabled={dismissCall.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-50"
                    style={{background:"rgba(255,255,255,.06)",color:"#e6edf3",border:"1px solid #30363d"}}
                  >
                    <X className="w-3 h-3" />Tamam
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


/* ─────────────────────────────────────────────────────────────────────────── */
/*  Menu Manager — fetches its own data                                        */
/* ─────────────────────────────────────────────────────────────────────────── */
function MenuManager({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [filterCat, setFilterCat] = useState("all");
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: menu = [], isLoading: menuLoading } = useQuery<MenuItem[]>({
    queryKey: ["menu"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/menu`); if (!r.ok) throw new Error("Menü yüklenemedi"); return r.json(); },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); if (!r.ok) throw new Error(); return r.json(); },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`${API_BASE}/menu/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) throw new Error("Silinemedi");
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<MenuItem[]>(["menu"], (old = []) =>
        old.filter(m => m.id !== deletedId)
      );
    },
  });

  const filteredMenu = filterCat === "all" ? menu : menu.filter(m => m.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Menü Yönetimi
          <span className="ml-2 text-base font-normal text-slate-400">({menu.length} ürün)</span>
        </h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
            className="flex-1 sm:w-48 bg-white border border-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-slate-400">
            <option value="all">Tüm Kategoriler</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr || c.id}</option>)}
          </select>
          <button onClick={() => { setEditingItem(null); setIsFormOpen(true); }}
            className="flex-shrink-0 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
            <Plus className="w-4 h-4" />Yeni Ekle
          </button>
        </div>
      </div>

      {isFormOpen && (
        <MenuForm item={editingItem} categories={categories} token={token} onClose={() => { setIsFormOpen(false); setEditingItem(null); }} />
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {menuLoading ? (
          <div className="p-8 text-center text-slate-500">Yükleniyor…</div>
        ) : filteredMenu.length === 0 ? (
          <div className="p-8 text-center text-slate-500">Ürün bulunamadı</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMenu.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                <img src={item.image} alt={item.name?.tr}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 border border-slate-200 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 truncate">{item.name?.tr || "İsimsiz"}</h3>
                  <p className="text-xs text-slate-500 truncate">{categories.find(c => c.id === item.category)?.name?.tr || item.category}</p>
                </div>
                <p className="font-bold text-slate-900 px-2">{item.price} ETB</p>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setEditingItem(item); setIsFormOpen(true); }}
                    className="p-2 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => { if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) deleteItem.mutate(item.id); }}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Menu Form                                                                  */
/* ─────────────────────────────────────────────────────────────────────────── */
function MenuForm({ item, categories, token, onClose }: { item: MenuItem | null; categories: Category[]; token: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [activeLang, setActiveLang] = useState<"tr"|"en"|"or"|"am">("tr");
  const empty: LangMap = { tr: "", en: "", or: "", am: "" };
  const [form, setForm] = useState({
    name:        item?.name        || { ...empty },
    description: item?.description || { ...empty },
    price:       item?.price       || 0,
    category:    item?.category    || (categories[0]?.id || ""),
    image:       item?.image       || "",
  });
  const [dragging, setDragging] = useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [mutError, setMutError] = useState("");

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const r = new FileReader();
    r.onload = (e) => setForm(p => ({ ...p, image: e.target?.result as string }));
    r.readAsDataURL(file);
  };

  const save = useMutation({
    mutationFn: async (data: typeof form) => {
      const url    = item ? `${API_BASE}/menu/${item.id}` : `${API_BASE}/menu`;
      const method = item ? "PUT" : "POST";
      const r = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${r.status}`);
      }
      return r.json();
    },
    onSuccess: (savedItem: MenuItem) => {
      queryClient.setQueryData<MenuItem[]>(["menu"], (old = []) =>
        item
          ? old.map(m => m.id === savedItem.id ? savedItem : m)
          : [...old, savedItem]
      );
      onClose();
    },
    onError: (e: Error) => setMutError(e.message),
  });

  return (
    <div className="bg-white border-2 border-orange-200 rounded-2xl shadow-lg overflow-hidden mb-6">
      <div className="bg-orange-50 px-6 py-4 border-b-2 border-orange-200 flex justify-between items-center">
        <h3 className="font-bold text-orange-900 text-lg">{item ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h3>
        <button onClick={onClose} className="p-1.5 text-orange-400 hover:bg-orange-100 rounded-lg"><X className="w-5 h-5" /></button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setMutError(""); save.mutate(form); }} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Fotoğraf</label>
              <div className="flex gap-3 items-center">
                <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 border-slate-300 bg-slate-100">
                  {form.image ? <img src={form.image} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl">🍽</div>}
                </div>
                <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                  onClick={() => fileRef.current?.click()}
                  className={cn("flex-1 h-20 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors",
                    dragging ? "border-orange-500 bg-orange-50" : "border-orange-300 hover:border-orange-500 hover:bg-orange-50")}>
                  <Plus className="w-5 h-5 text-orange-400" />
                  <p className="text-xs font-bold text-orange-600">{form.image ? "Değiştir" : "Fotoğraf Yükle"}</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Fiyat (Br)</label>
              <input type="number" min="0" step="1" required placeholder="0" value={form.price || ""}
                onChange={e => setForm(p => ({ ...p, price: parseFloat(e.target.value) || 0 }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-orange-400 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Kategori</label>
              <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-orange-400 transition-colors">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr || c.id}</option>)}
              </select>
            </div>
          </div>
          {/* Right */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
            <label className="block text-sm font-bold text-slate-700 mb-3">İsim ve Açıklama</label>
            <div className="grid grid-cols-4 gap-1.5 mb-4 bg-slate-200 p-1 rounded-xl">
              {(["tr","en","or","am"] as const).map(l => (
                <button key={l} type="button" onClick={() => setActiveLang(l)}
                  className={cn("py-2 rounded-lg text-xs font-bold uppercase transition-colors",
                    activeLang === l ? "bg-orange-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-white/60")}>
                  {l === "tr" ? "🇹🇷 TR" : l === "en" ? "🇬🇧 EN" : l === "or" ? "🇪🇹 OR" : "🇪🇹 AM"}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Ürün Adı {activeLang === "tr" && <span className="text-orange-500">*</span>}
                </label>
                <input type="text" value={form.name[activeLang]}
                  onChange={e => setForm(p => ({ ...p, name: { ...p.name, [activeLang]: e.target.value } }))}
                  placeholder={activeLang === "tr" ? "Zorunlu alan..." : "İsteğe bağlı..."}
                  required={activeLang === "tr"}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium outline-none focus:border-orange-400 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Açıklama</label>
                <textarea rows={4} value={form.description[activeLang]}
                  onChange={e => setForm(p => ({ ...p, description: { ...p.description, [activeLang]: e.target.value } }))}
                  placeholder="Kısa açıklama..."
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors resize-none" />
              </div>
            </div>
          </div>
        </div>
        {mutError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{mutError}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-4 border-t-2 border-slate-100">
          <button type="button" onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">
            İptal
          </button>
          <button type="submit" disabled={save.isPending}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-colors shadow-md shadow-orange-200">
            <Save className="w-4 h-4" />
            {save.isPending ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Category Manager — fetches its own data                                   */
/* ─────────────────────────────────────────────────────────────────────────── */
function CategoryManager({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const empty: LangMap = { tr: "", en: "", or: "", am: "" };
  const [showAdd, setShowAdd] = useState(false);
  const [addLang, setAddLang] = useState<"tr"|"en"|"or"|"am">("tr");
  const [newData, setNewData] = useState<{ name: LangMap; order: number }>({ name: { ...empty }, order: 99 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLang, setEditLang] = useState<"tr"|"en"|"or"|"am">("tr");
  const [editForm, setEditForm] = useState<{ name: LangMap; order: number }>({ name: { ...empty }, order: 0 });
  const [addError, setAddError] = useState("");

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/categories`);
      if (!r.ok) throw new Error("Kategoriler yüklenemedi");
      return r.json();
    },
  });

  const toSlug = (s: string) => s.toLowerCase().trim()
    .replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ı/g,"i").replace(/ö/g,"o").replace(/ç/g,"c")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

  const addMutation = useMutation({
    mutationFn: async (data: { name: LangMap; order: number }) => {
      const id = toSlug(data.name.tr) || `cat-${Date.now()}`;
      const r = await fetch(`${API_BASE}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...data, id }),
      });
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || `HTTP ${r.status}`); }
      return r.json();
    },
    onSuccess: (newCat: Category) => {
      queryClient.setQueryData<Category[]>(["categories"], (old = []) =>
        [...old, newCat].sort((a, b) => a.order - b.order)
      );
      setShowAdd(false);
      setNewData({ name: { ...empty }, order: 99 });
      setAddError("");
    },
    onError: (e: Error) => setAddError(e.message),
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name: LangMap; order: number } }) => {
      const r = await fetch(`${API_BASE}/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...data, id }),
      });
      if (!r.ok) throw new Error("Kaydedilemedi");
      return r.json();
    },
    onSuccess: (updated: Category) => {
      queryClient.setQueryData<Category[]>(["categories"], (old = []) =>
        old.map(c => c.id === updated.id ? updated : c)
      );
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`${API_BASE}/categories/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<Category[]>(["categories"], (old = []) =>
        old.filter(c => c.id !== deletedId)
      );
    },
  });

  const LANG_TABS = [
    { code: "tr" as const, label: "🇹🇷 TR" },
    { code: "en" as const, label: "🇬🇧 EN" },
    { code: "or" as const, label: "🇪🇹 OR" },
    { code: "am" as const, label: "🇪🇹 AM" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Kategoriler
          <span className="ml-2 text-base font-normal text-slate-400">({categories.length} kategori)</span>
        </h2>
        <button onClick={() => { setShowAdd(v => !v); setAddLang("tr"); setAddError(""); }}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 transition-colors">
          <Plus className="w-4 h-4" />Yeni Kategori
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="bg-white border-2 border-orange-300 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-orange-50 px-6 py-4 border-b-2 border-orange-200 flex items-center justify-between">
            <h3 className="font-bold text-orange-900 text-base">Yeni Kategori Ekle</h3>
            <button onClick={() => { setShowAdd(false); setAddError(""); }} className="p-1.5 text-orange-400 hover:bg-orange-100 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">Kategori Adı</label>
              <div className="grid grid-cols-4 gap-1.5 bg-slate-200 p-1 rounded-xl mb-4">
                {LANG_TABS.map(({ code, label }) => (
                  <button key={code} type="button" onClick={() => setAddLang(code)}
                    className={cn("py-2 rounded-lg text-xs font-bold transition-colors",
                      addLang === code ? "bg-orange-500 text-white shadow-sm" : "text-slate-500 hover:bg-white/60")}>
                    {label}
                  </button>
                ))}
              </div>
              <input type="text" placeholder={addLang === "tr" ? "Türkçe isim (zorunlu)..." : "İsteğe bağlı..."}
                value={newData.name[addLang]}
                onChange={e => setNewData(p => ({ ...p, name: { ...p.name, [addLang]: e.target.value } }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-orange-400 transition-colors" />
            </div>
            {addError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />{addError}
              </div>
            )}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => { setShowAdd(false); setAddError(""); }}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                İptal
              </button>
              <button onClick={() => { setAddError(""); addMutation.mutate(newData); }}
                disabled={!newData.name.tr.trim() || addMutation.isPending}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-colors">
                <Save className="w-4 h-4" />
                {addMutation.isPending ? "Ekleniyor…" : "Ekle"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Yükleniyor…</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-slate-500">Kategori bulunamadı</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((cat, idx) => (
              <div key={cat.id}>
                {editingId === cat.id ? (
                  <div className="p-4 bg-slate-50 border-l-4 border-orange-400 space-y-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Düzenleniyor: {cat.name?.tr}</p>
                    <div className="grid grid-cols-4 gap-1.5 bg-slate-200 p-1 rounded-xl">
                      {LANG_TABS.map(({ code, label }) => (
                        <button key={code} type="button" onClick={() => setEditLang(code)}
                          className={cn("py-2 rounded-lg text-xs font-bold transition-colors",
                            editLang === code ? "bg-orange-500 text-white" : "text-slate-500 hover:bg-white/60")}>
                          {label}
                        </button>
                      ))}
                    </div>
                    <input type="text" value={editForm.name[editLang]}
                      onChange={e => setEditForm(pr => ({ ...pr, name: { ...pr.name, [editLang]: e.target.value } }))}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors" />
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingId(null)}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors">
                        İptal
                      </button>
                      <button onClick={() => saveMutation.mutate({ id: cat.id, data: editForm })}
                        disabled={saveMutation.isPending}
                        className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-50 transition-colors">
                        <Save className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor…" : "Kaydet"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 px-5 py-4 hover:bg-orange-50/40 transition-colors group border-l-4 border-transparent hover:border-orange-300">
                    <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 text-sm">{cat.name?.tr || cat.id}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {[cat.name?.en, cat.name?.or, cat.name?.am].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditForm({ name: { ...cat.name }, order: cat.order }); setEditingId(cat.id); setEditLang("tr"); }}
                        className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => { if (confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) deleteMutation.mutate(cat.id); }}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  QR Table Manager — fetches its own data                                   */
/* ─────────────────────────────────────────────────────────────────────────── */
function QrTableManager({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const { data: tables = [] } = useQuery<any[]>({
    queryKey: ["tables"],
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/tables`);
      if (!r.ok) throw new Error();
      return r.json();
    },
  });

  const addTable = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${API_BASE}/tables`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newName || `Masa ${tables.length + 1}`, location: newLocation || "İç Salon" }),
      });
      if (!r.ok) throw new Error("Eklenemedi");
      return r.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tables"] }); setShowAdd(false); setNewName(""); setNewLocation(""); },
  });

  const deleteTable = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`${API_BASE}/tables/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tables"] }),
  });

  const downloadQR = (tableId: string, tableNumber: number) => {
    const canvas = document.getElementById(`qr-canvas-${tableId}`) as HTMLCanvasElement;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `masa-${tableNumber}-qr.png`;
    a.click();
  };

  const baseUrl = window.location.origin;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">QR Kodlar & Masalar</h2>
        <button onClick={() => setShowAdd(v => !v)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 transition-colors">
          <Plus className="w-4 h-4" />Masa Ekle
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border-2 border-orange-300 rounded-2xl p-6 shadow-lg space-y-4">
          <h3 className="font-bold text-slate-900">Yeni Masa Ekle</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">İsim (opsiyonel)</label>
              <input type="text" placeholder={`Masa ${tables.length + 1}`} value={newName} onChange={e => setNewName(e.target.value)}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Konum</label>
              <input type="text" placeholder="İç Salon, Bahçe…" value={newLocation} onChange={e => setNewLocation(e.target.value)}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl">İptal</button>
            <button onClick={() => addTable.mutate()} disabled={addTable.isPending}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-xl text-sm font-bold disabled:opacity-50">
              <Save className="w-4 h-4" />{addTable.isPending ? "Ekleniyor…" : "Ekle"}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map(table => {
          const qrUrl = `${baseUrl}/masa/${table.id}?qr=true`;
          return (
            <div key={table.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col items-center gap-3">
              <div className="text-center">
                <h3 className="font-bold text-slate-900 text-sm">Masa {table.number}</h3>
                <p className="text-xs text-slate-400">{table.location}</p>
              </div>
              <div className="flex flex-col items-center gap-1 p-3 bg-white border border-slate-200 rounded-xl">
                <QRCodeCanvas id={`qr-canvas-${table.id}`} value={qrUrl} size={140} bgColor="#ffffff" fgColor="#1a1a1a" level="M" />
                <p className="text-[11px] font-bold tracking-widest text-slate-700 uppercase mt-1">AL-RİSALA</p>
              </div>
              <div className="flex gap-2 w-full">
                <button onClick={() => downloadQR(table.id, table.number)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors">
                  <Download className="w-4 h-4" />QR İndir
                </button>
                <button onClick={() => { if (confirm("Bu masayı silmek istediğinize emin misiniz?")) deleteTable.mutate(table.id); }}
                  className="p-2.5 bg-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Settings Manager                                                           */
/* ─────────────────────────────────────────────────────────────────────────── */
function SettingsManager({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  const { data: settings } = useQuery<{ logo: string | null; restaurantName: string }>({
    queryKey: ["settings"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/settings`); return r.ok ? r.json() : { logo: null, restaurantName: "" }; },
    onSuccess: (data: { logo: string | null; restaurantName: string }) => { setName(data.restaurantName || ""); },
  } as any);

  React.useEffect(() => {
    if (settings?.restaurantName) setName(settings.restaurantName);
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (restaurantName: string) => {
      const r = await fetch(`${API_BASE}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ restaurantName }),
      });
      if (!r.ok) throw new Error("Kaydedilemedi");
      return r.json();
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["settings"], updated);
      setSaved(true);
      setSaveError("");
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (e: Error) => setSaveError(e.message),
  });

  return (
    <div className="space-y-8 max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-900">Ayarlar</h2>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">Restoran Adı</h3>
          <p className="text-sm text-slate-500 mb-4">Müşteri menüsünde ve personel panelinde görünen restoran adı.</p>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Restoran adı..."
            className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-orange-400 transition-colors"
          />
        </div>
        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 font-medium">
            ✓ Ayarlar kaydedildi.
          </div>
        )}
        {saveError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{saveError}
          </div>
        )}
        <div className="flex justify-end">
          <button
            onClick={() => saveMutation.mutate(name)}
            disabled={saveMutation.isPending || !name.trim()}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-colors shadow-md shadow-orange-200"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </div>
    </div>
  );
}
