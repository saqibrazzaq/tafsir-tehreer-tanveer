"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ReaderNav } from "./reader-nav";
import { QuranAyahCard } from "./quran-ayah-card";
import { ArabicPane } from "./arabic-pane";
import { TranslationPane } from "./translation-pane";
import { getNextAyah, getPrevAyah } from "@/lib/quran-meta";
import { Skeleton } from "@/components/ui/skeleton";

export interface AyahData {
  id: number;
  sura: number;
  aya: number;
  juz: number;
  quranText: string | null;
  arabicText: string;
  urduText: string | null;
  englishText: string | null;
}

interface ReaderViewProps {
  initialAyah: AyahData;
}

export function ReaderView({ initialAyah }: ReaderViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [currentAyah, setCurrentAyah] = useState<AyahData>(initialAyah);
  const [targetLang, setTargetLang] = useState<"urdu" | "english">("urdu");
  const [fontSize, setFontSize] = useState<number>(20);
  const [collapsedPane, setCollapsedPane] = useState<"none" | "arabic" | "translation">("none");
  const [loading, setLoading] = useState<boolean>(false);

  const toggleCollapsePane = (pane: "arabic" | "translation") => {
    setCollapsedPane((prev) => (prev === pane ? "none" : pane));
  };

  // Navigate to specific sura and aya
  const navigateTo = useCallback(
    async (sura: number, aya: number) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/ayah?sura=${sura}&aya=${aya}`);
        if (!res.ok) throw new Error("Failed to load Ayah");
        const data = await res.json();
        setCurrentAyah(data);

        // Update URL search parameters without full reload
        startTransition(() => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("sura", String(sura));
          params.set("aya", String(aya));
          router.replace(`/?${params.toString()}`, { scroll: false });
        });
      } catch (err) {
        console.error("Navigation error:", err);
      } finally {
        setLoading(false);
      }
    },
    [router, searchParams]
  );

  // Keyboard navigation: ArrowLeft (Next Ayah) / ArrowRight (Prev Ayah)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        const next = getNextAyah(currentAyah.sura, currentAyah.aya);
        if (next) navigateTo(next.sura, next.aya);
      } else if (e.key === "ArrowRight") {
        const prev = getPrevAyah(currentAyah.sura, currentAyah.aya);
        if (prev) navigateTo(prev.sura, prev.aya);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentAyah, navigateTo]);

  const activeTranslation =
    targetLang === "urdu" ? currentAyah.urduText : currentAyah.englishText;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      {/* Top Navigation Bar */}
      <ReaderNav
        sura={currentAyah.sura}
        aya={currentAyah.aya}
        juz={currentAyah.juz}
        targetLang={targetLang}
        fontSize={fontSize}
        onNavigate={navigateTo}
        onLanguageChange={setTargetLang}
        onFontSizeChange={(delta) =>
          setFontSize((prev) => Math.min(28, Math.max(15, prev + delta)))
        }
      />

      {/* Main Reader View */}
      <main className="flex-1 flex flex-col overflow-hidden p-2.5 sm:p-3 lg:p-4 gap-2.5 min-h-0">
        {/* Compact Quran Ayah Card */}
        <QuranAyahCard
          sura={currentAyah.sura}
          aya={currentAyah.aya}
          juz={currentAyah.juz}
          quranText={currentAyah.quranText}
          targetLang={targetLang}
        />

        {/* Dual-Pane Tafsir & Translation (Collapsible Sidebars) */}
        {loading ? (
          <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0">
            <Skeleton className="flex-1 h-full w-full rounded-xl" />
            <Skeleton className="flex-1 h-full w-full rounded-xl" />
          </div>
        ) : (
          <div className="flex-1 flex flex-col lg:flex-row gap-3 overflow-hidden min-h-0">
            {/* Translation Pane (Urdu or English) */}
            <div
              className={`order-2 lg:order-1 overflow-hidden motion-safe:transition-[width,flex-grow] motion-safe:duration-200 ${
                collapsedPane === "translation"
                  ? "shrink-0 lg:w-12 lg:h-full"
                  : "flex-1 min-h-0 min-w-0 lg:h-full"
              }`}
            >
              <TranslationPane
                sura={currentAyah.sura}
                aya={currentAyah.aya}
                lang={targetLang}
                translation={activeTranslation}
                fontSize={fontSize}
                collapsed={collapsedPane === "translation"}
                canCollapse={collapsedPane !== "arabic"}
                onToggleCollapse={() => toggleCollapsePane("translation")}
              />
            </div>

            {/* Arabic Tafsir Pane (Original) */}
            <div
              className={`order-1 lg:order-2 overflow-hidden motion-safe:transition-[width,flex-grow] motion-safe:duration-200 ${
                collapsedPane === "arabic"
                  ? "shrink-0 lg:w-12 lg:h-full"
                  : "flex-1 min-h-0 min-w-0 lg:h-full"
              }`}
            >
              <ArabicPane
                sura={currentAyah.sura}
                aya={currentAyah.aya}
                juz={currentAyah.juz}
                arabicHtml={currentAyah.arabicText}
                fontSize={fontSize}
                targetLang={targetLang}
                collapsed={collapsedPane === "arabic"}
                canCollapse={collapsedPane !== "translation"}
                onToggleCollapse={() => toggleCollapsePane("arabic")}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
