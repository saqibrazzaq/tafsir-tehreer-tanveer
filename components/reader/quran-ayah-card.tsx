"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSurah } from "@/lib/quran-meta";

interface QuranAyahCardProps {
  sura: number;
  aya: number;
  juz: number;
  quranText: string | null;
  targetLang: "urdu" | "english";
}

export function QuranAyahCard({
  sura,
  aya,
  juz,
  quranText,
  targetLang,
}: QuranAyahCardProps) {
  const [copied, setCopied] = useState(false);
  const isUrdu = targetLang === "urdu";
  const surahInfo = getSurah(sura);

  const handleCopyAyah = async () => {
    if (!quranText) return;
    try {
      await navigator.clipboard.writeText(
        `${quranText} ﴿${aya}﴾ [${surahInfo?.transliteration || sura}:${aya}]`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  if (!quranText) return null;

  return (
    <section
      aria-label="Quran Ayah"
      className="relative rounded-xl border border-primary/20 bg-linear-to-b from-card via-card/90 to-primary/5 px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-xs"
    >
      {/* Header with Badges and Copy */}
      <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="default"
            className={`text-xs font-semibold px-2.5 py-0.5 ${isUrdu ? "font-urdu" : ""}`}
          >
            {isUrdu
              ? `سورۃ ${surahInfo?.urduName || sura}`
              : `Surah ${surahInfo?.transliteration || sura}`}
          </Badge>
          <Badge variant="outline" className={`text-xs ${isUrdu ? "font-urdu" : ""}`}>
            {isUrdu ? `آیت ${aya}` : `Ayah ${aya}`}
          </Badge>
          <span className={`text-xs text-muted-foreground hidden sm:inline ${isUrdu ? "font-urdu" : ""}`}>
            {isUrdu ? `پارہ ${juz}` : `Para ${juz}`}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopyAyah}
          className={`h-7 gap-1 px-2 text-xs cursor-pointer text-muted-foreground hover:text-foreground ${
            isUrdu ? "font-urdu" : ""
          }`}
          title="Copy Quran verse"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-500">{isUrdu ? "آیت کاپی ہو گئی" : "Ayah Copied"}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{isUrdu ? "آیت کاپی کریں" : "Copy Ayah"}</span>
            </>
          )}
        </Button>
      </div>

      {/* Compact Uthmanic Arabic Ayah Text */}
      <div dir="rtl" className="text-center py-0.5 px-1 sm:px-4 max-h-[24dvh] overflow-y-auto overscroll-contain">
        <p className="font-arabic text-lg sm:text-xl lg:text-2xl leading-[1.85] text-foreground font-bold tracking-wide select-text">
          {quranText}
          <span className="relative inline-flex items-center justify-center mx-1.5 text-primary font-normal text-xl select-none align-middle">
            <span>۝</span>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-sans font-bold pt-0.5">
              {aya}
            </span>
          </span>
        </p>
      </div>
    </section>
  );
}
