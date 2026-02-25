import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, ArrowUpDown, Copy, Check } from "lucide-react";
import data from "./data/products.json";
import logo from "./assets/vetcamp-logo.png";
import { formatMoney, normalizeText } from "./utils";

const T = {
  ar: {
    portal: "بوابة الأسعار المهنية",
    subtitle: "برايس ليست للدكاترة — بحث سريع + أقسام + عرض أسعار مرتب",
    categories: "الأقسام",
    chooseCategory: "اختار قسم علشان تشوف المنتجات",
    searchPh: "ابحث داخل المنتجات…",
    back: "رجوع للأقسام",
    results: "النتائج",
    sort: "ترتيب",
    none: "بدون",
    name: "الاسم",
    wholesale: "جملة",
    retail: "تجزئة",
    ascending: "تصاعدي",
    descending: "تنازلي",
    view: "عرض",
    viewBoth: "جملة + تجزئة",
    viewWholesale: "جملة فقط",
    viewRetail: "تجزئة فقط",
    copy: "نسخ",
    copied: "اتنسخ",
    editHint: "تعديل الأسماء/الأسعار/الأقسام من src/data/products.json",
  },
  en: {
    portal: "Professional Price Portal",
    subtitle: "For vets — fast search, categories, clean pricing",
    categories: "Categories",
    chooseCategory: "Pick a category to browse items",
    searchPh: "Search items…",
    back: "Back to categories",
    results: "Results",
    sort: "Sort",
    none: "None",
    name: "Name",
    wholesale: "Wholesale",
    retail: "Retail",
    ascending: "Asc",
    descending: "Desc",
    view: "View",
    viewBoth: "Wholesale + Retail",
    viewWholesale: "Wholesale only",
    viewRetail: "Retail only",
    copy: "Copy",
    copied: "Copied",
    editHint: "Edit names/prices/categories in src/data/products.json",
  },
};

function CopyButton({ text, labelCopy, labelCopied }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 900);
        } catch {}
      }}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-vet-bg border border-black/10 transition"
      title={labelCopy}
    >
      {ok ? <Check size={16} /> : <Copy size={16} />}
      <span className="text-sm font-semibold">{ok ? labelCopied : labelCopy}</span>
    </button>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0, y: 6, transition: { duration: 0.2 } },
};

export default function App() {
  const [lang, setLang] = useState(data?.meta?.lang_default || "ar");
  const [q, setQ] = useState("");
  const [selectedCat, setSelectedCat] = useState(null);
  const [sortBy, setSortBy] = useState("none"); // none | name | wholesale | retail
  const [asc, setAsc] = useState(true);
  const [viewMode, setViewMode] = useState("both"); // both | wholesale | retail

  const tr = T[lang];

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const categories = data.categories;
  const items = data.items;

  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const currency = data.meta.currency;

  const categoryCounts = useMemo(() => {
    const m = new Map();
    for (const c of categories) m.set(c.key, 0);
    for (const it of items) {
      const k = it.category || "misc";
      m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
  }, [categories, items]);

  const filtered = useMemo(() => {
    const nq = normalizeText(q);
    let out = items;
    if (selectedCat) out = out.filter((x) => (x.category || "misc") === selectedCat);

    if (nq) {
      out = out.filter((x) => {
        const a = normalizeText(x.name_ar || "");
        const e = normalizeText(x.name_en || "");
        const n = normalizeText(x.name || "");
        return a.includes(nq) || e.includes(nq) || n.includes(nq);
      });
    }

    const dir = asc ? 1 : -1;
    if (sortBy === "name") {
      out = [...out].sort((a, b) => {
        const an = (lang === "ar" ? a.name_ar : a.name_en) || a.name || "";
        const bn = (lang === "ar" ? b.name_ar : b.name_en) || b.name || "";
        return an.localeCompare(bn, lang === "ar" ? "ar" : "en") * dir;
      });
    } else if (sortBy === "wholesale") {
      out = [...out].sort((a, b) => ((a.wholesale ?? -1) - (b.wholesale ?? -1)) * dir);
    } else if (sortBy === "retail") {
      out = [...out].sort((a, b) => ((a.retail ?? -1) - (b.retail ?? -1)) * dir);
    }

    return out;
  }, [items, q, selectedCat, sortBy, asc, lang]);

  const headerTitle = lang === "ar" ? "VetCamp" : "VetCamp";

  return (
    <div className="min-h-screen bg-vet-bg text-vet-ink">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/85 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={logo} alt="VetCamp" className="h-10 w-10 rounded-xl bg-white p-1 shadow-soft" />
            <div className="leading-tight">
              <div className="text-lg font-extrabold">{headerTitle}</div>
              <div className="text-sm text-black/60">{tr.portal}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang((v) => (v === "ar" ? "en" : "ar"))}
              className="px-3 py-2 rounded-xl border border-black/10 bg-white hover:bg-vet-bg transition font-semibold"
              title="AR / EN"
            >
              {lang === "ar" ? "EN" : "AR"}
            </button>

            {selectedCat && (
              <button
                onClick={() => setSelectedCat(null)}
                className="px-3 py-2 rounded-xl border border-black/10 bg-white hover:bg-vet-bg transition inline-flex items-center gap-2 font-semibold"
              >
                <ArrowLeft size={16} className={lang === "ar" ? "rotate-180" : ""} />
                {tr.back}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <motion.div initial="hidden" animate="show" variants={fadeUp} className="mb-6">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-vet-ink">
            {tr.portal}
          </h1>
          <p className="mt-2 text-black/65">{tr.subtitle}</p>
        </motion.div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6">
          <div className="md:col-span-6 relative">
            <Search className="absolute top-1/2 -translate-y-1/2 text-black/45" size={18} style={{ right: lang === "ar" ? 14 : "auto", left: lang === "en" ? 14 : "auto" }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr.searchPh}
              className={[
                "w-full py-3 rounded-2xl bg-white border border-black/10 outline-none focus:ring-2 focus:ring-vet-primary/30 transition",
                lang === "ar" ? "pr-11 pl-4" : "pl-11 pr-4",
              ].join(" ")}
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <div className="w-full px-3 py-3 rounded-2xl bg-white border border-black/10 inline-flex items-center gap-2">
              <ArrowUpDown size={18} className="text-black/45" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent outline-none w-full"
              >
                <option value="none">{tr.none}</option>
                <option value="name">{tr.name}</option>
                <option value="wholesale">{tr.wholesale}</option>
                <option value="retail">{tr.retail}</option>
              </select>
            </div>
            <button
              onClick={() => setAsc((v) => !v)}
              className="px-3 py-3 rounded-2xl bg-white border border-black/10 hover:bg-vet-bg transition font-semibold whitespace-nowrap"
            >
              {asc ? tr.ascending : tr.descending}
            </button>
          </div>

          <div className="md:col-span-3">
            <div className="w-full px-3 py-3 rounded-2xl bg-white border border-black/10 inline-flex items-center gap-2">
              <span className="text-sm font-semibold text-black/60">{tr.view}</span>
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                className="bg-transparent outline-none w-full"
              >
                <option value="both">{tr.viewBoth}</option>
                <option value="wholesale">{tr.viewWholesale}</option>
                <option value="retail">{tr.viewRetail}</option>
              </select>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!selectedCat ? (
            <motion.section
              key="cats"
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <div className="flex items-end justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-xl font-extrabold">{tr.categories}</h2>
                  <p className="text-black/60 mt-1">{tr.chooseCategory}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => {
                  const count = categoryCounts.get(c.key) || 0;
                  const label = lang === "ar" ? c.ar : c.en;
                  return (
                    <motion.button
                      key={c.key}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedCat(c.key)}
                      className="text-start rounded-3xl bg-white border border-black/10 p-5 shadow-soft hover:border-vet-primary/40 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-3xl leading-none">{c.icon}</div>
                          <div className="mt-3 text-lg font-extrabold">{label}</div>
                          <div className="mt-1 text-sm text-black/60">{count} {lang === "ar" ? "صنف" : "items"}</div>
                        </div>
                        <div className="h-10 w-10 rounded-2xl bg-vet-bg border border-black/5 flex items-center justify-center">
                          <div className="h-2.5 w-2.5 rounded-full bg-vet-primary" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-8 text-sm text-black/55">
                {tr.editHint}
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="list"
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <div className="flex items-end justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-extrabold">
                    {lang === "ar"
                      ? categories.find((c) => c.key === selectedCat)?.ar
                      : categories.find((c) => c.key === selectedCat)?.en}
                  </h2>
                  <p className="text-black/60 mt-1">
                    {tr.results}: <span className="font-bold text-vet-ink">{filtered.length}</span>
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-soft">
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-vet-bg text-black/70">
                      <tr>
                        <th className="px-4 py-3 text-start font-bold">{tr.name}</th>
                        {(viewMode === "both" || viewMode === "wholesale") && (
                          <th className="px-4 py-3 text-start font-bold whitespace-nowrap">{tr.wholesale}</th>
                        )}
                        {(viewMode === "both" || viewMode === "retail") && (
                          <th className="px-4 py-3 text-start font-bold whitespace-nowrap">{tr.retail}</th>
                        )}
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => {
                        const name = (lang === "ar" ? p.name_ar : p.name_en) || p.name || "";
                        return (
                          <tr key={p.id} className="border-t border-black/5 hover:bg-vet-bg/60 transition">
                            <td className="px-4 py-3 font-semibold">{name}</td>
                            {(viewMode === "both" || viewMode === "wholesale") && (
                              <td className="px-4 py-3 whitespace-nowrap text-vet-dark font-bold">
                                {formatMoney(p.wholesale, currency, locale)}
                              </td>
                            )}
                            {(viewMode === "both" || viewMode === "retail") && (
                              <td className="px-4 py-3 whitespace-nowrap text-vet-primary font-bold">
                                {formatMoney(p.retail, currency, locale)}
                              </td>
                            )}
                            <td className="px-4 py-3 text-end">
                              <CopyButton
                                text={name}
                                labelCopy={tr.copy}
                                labelCopied={tr.copied}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 text-sm text-black/55">
                {tr.editHint}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="pb-10">
        <div className="max-w-6xl mx-auto px-4 text-xs text-black/50">
          {lang === "ar"
            ? "ألوان الواجهة مبنية على ألوان لوجو VetCamp (Primary #1797A6)."
            : "UI colors follow VetCamp logo palette (Primary #1797A6)."}
        </div>
      </footer>
    </div>
  );
}
