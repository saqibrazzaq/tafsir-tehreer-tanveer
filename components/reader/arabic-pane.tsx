"use client";

import { useState } from "react";
import { Copy, Check, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CollapsiblePane } from "./collapsible-pane";
import { getSurah } from "@/lib/quran-meta";

interface ArabicPaneProps {
  sura: number;
  aya: number;
  juz: number;
  arabicHtml: string;
  fontSize: number;
  targetLang: "urdu" | "english";
  collapsed: boolean;
  canCollapse: boolean;
  onToggleCollapse: () => void;
}

export function ArabicPane({
  sura,
  aya,
  juz,
  arabicHtml,
  fontSize,
  targetLang,
  collapsed,
  canCollapse,
  onToggleCollapse,
}: ArabicPaneProps) {
  const [copied, setCopied] = useState(false);
  const isUrdu = targetLang === "urdu";
  const surahInfo = getSurah(sura);

  const handleCopy = async () => {
    try {
      const plainText = arabicHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const header = isUrdu
        ? `تفسیر التحریر والتنویر (عربی متن) - سورۃ ${surahInfo?.urduName || sura}، آیت ${aya}:`
        : `Tafsir al-Tahrir wa al-Tanwir (Arabic Text) - Surah ${surahInfo?.transliteration || sura}, Ayah ${aya}:`;
      await navigator.clipboard.writeText(`${header}\n\n${plainText}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const title = isUrdu ? "اصل عربی تفسیر" : "Original Arabic Tafsir";
  const copyLabel = isUrdu ? "عربی کاپی کریں" : "Copy Arabic";
  const copiedLabel = isUrdu ? "کاپی ہو گیا" : "Copied";

  return (
    <CollapsiblePane
      railSide="left"
      title={title}
      collapsed={collapsed}
      canCollapse={canCollapse}
      onToggleCollapse={onToggleCollapse}
      collapseLabel={isUrdu ? "عربی حصہ سمیٹیں" : "Collapse Arabic pane"}
      expandLabel={isUrdu ? "عربی حصہ کھولیں" : "Expand Arabic pane"}
      cannotCollapseLabel={isUrdu ? "کم از کم ایک حصہ کھلا رہنا ضروری ہے" : "Keep at least one pane open"}
      icon={<ScrollText className="size-4" />}
      isUrdu={isUrdu}
      headerStart={
        <>
          <Badge variant="outline" className={`text-xs font-semibold px-2.5 py-0.5 ${isUrdu ? "font-urdu" : ""}`}>
            {isUrdu ? `سورۃ ${surahInfo?.urduName || sura}` : `Surah ${surahInfo?.transliteration || sura}`}
          </Badge>
          <Badge variant="secondary" className={`text-xs ${isUrdu ? "font-urdu" : ""}`}>
            {isUrdu ? `آیت ${aya}` : `Ayah ${aya}`}
          </Badge>
          <span className={`text-xs text-muted-foreground hidden sm:inline ${isUrdu ? "font-urdu" : ""}`}>
            {isUrdu ? `پارہ ${juz}` : `Para ${juz}`}
          </span>
          <Badge variant="outline" className="hidden md:inline-flex text-[11px] text-muted-foreground">
            {isUrdu ? "اصل عربی تفسیر" : "Original Arabic"}
          </Badge>
        </>
      }
      headerActions={
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className={`h-7 gap-1 px-2 text-xs cursor-pointer ${isUrdu ? "font-urdu" : ""}`}
          title="Copy Arabic Tafsir text"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-500">{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </Button>
      }
      railActions={
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                aria-label={copyLabel}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <Check className="size-4 text-emerald-500" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            }
          />
          <TooltipContent side="right">
            <span className={isUrdu ? "font-urdu" : ""}>
              {copied ? copiedLabel : copyLabel}
            </span>
          </TooltipContent>
        </Tooltip>
      }
    >
      {/* Pane Content */}
      <div
        dir="rtl"
        className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 selection:bg-amber-100 selection:text-amber-900 dark:selection:bg-amber-950 dark:selection:text-amber-100"
      >
        <article
          className="font-arabic leading-loose text-foreground/95"
          style={{ fontSize: `${fontSize}px` }}
          dangerouslySetInnerHTML={{ __html: arabicHtml }}
        />
      </div>
    </CollapsiblePane>
  );
}
