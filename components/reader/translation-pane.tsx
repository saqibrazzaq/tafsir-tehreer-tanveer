"use client";

import { useState } from "react";
import { Copy, Check, BookOpen, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CollapsiblePane } from "./collapsible-pane";

interface TranslationPaneProps {
  sura: number;
  aya: number;
  lang: "urdu" | "english";
  translation: string | null | undefined;
  fontSize: number;
  collapsed: boolean;
  canCollapse: boolean;
  onToggleCollapse: () => void;
}

export function TranslationPane({
  sura,
  aya,
  lang,
  translation,
  fontSize,
  collapsed,
  canCollapse,
  onToggleCollapse,
}: TranslationPaneProps) {
  const [copied, setCopied] = useState(false);

  const isUrdu = lang === "urdu";
  const hasTranslation = Boolean(translation && translation.trim().length > 0);

  const handleCopy = async () => {
    if (!translation) return;
    try {
      const plainText = translation.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      await navigator.clipboard.writeText(
        `Tafsir al-Tahrir wa al-Tanwir (${isUrdu ? "اردو" : "English"}) - [${sura}:${aya}]:\n\n${plainText}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const title = isUrdu ? "اردو ترجمہ" : "English Translation";
  const copyLabel = isUrdu ? "کاپی" : "Copy";
  const copiedLabel = isUrdu ? "کاپی ہو گیا" : "Copied";

  return (
    <CollapsiblePane
      railSide="right"
      title={title}
      collapsed={collapsed}
      canCollapse={canCollapse}
      onToggleCollapse={onToggleCollapse}
      collapseLabel={isUrdu ? "ترجمہ سمیٹیں" : "Collapse translation pane"}
      expandLabel={isUrdu ? "ترجمہ کھولیں" : "Expand translation pane"}
      cannotCollapseLabel={isUrdu ? "کم از کم ایک حصہ کھلا رہنا ضروری ہے" : "Keep at least one pane open"}
      icon={<Languages className="size-4" />}
      isUrdu={isUrdu}
      headerStart={
        <>
          <Badge variant={hasTranslation ? "default" : "outline"} className="text-xs">
            {title}
          </Badge>
          {hasTranslation && (
            <span className="text-xs text-muted-foreground">
              {isUrdu ? "محفوظ شدہ" : "Available"}
            </span>
          )}
        </>
      }
      headerActions={
        hasTranslation ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 gap-1 px-2 text-xs cursor-pointer"
            title="Copy translation"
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
        ) : undefined
      }
      railActions={
        hasTranslation ? (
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
            <TooltipContent side="left">
              <span className={isUrdu ? "font-urdu" : ""}>
                {copied ? copiedLabel : copyLabel}
              </span>
            </TooltipContent>
          </Tooltip>
        ) : undefined
      }
    >
      {/* Pane Content */}
      <div
        dir={isUrdu ? "rtl" : "ltr"}
        className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 selection:bg-primary/20"
      >
        {hasTranslation ? (
          <article
            className={`${
              isUrdu ? "font-urdu leading-loose" : "font-sans leading-relaxed"
            } text-foreground/95`}
            style={{ fontSize: `${fontSize - (isUrdu ? 0 : 2)}px` }}
            dangerouslySetInnerHTML={{ __html: translation! }}
          />
        ) : (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center">
            <Card className="max-w-md w-full border-dashed shadow-none">
              <CardContent className="flex flex-col items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <BookOpen className="h-6 w-6" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-semibold text-base">
                    {isUrdu
                      ? "اردو ترجمہ ابھی دستیاب نہیں ہے"
                      : "English Translation Not Available Yet"}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-normal">
                    {isUrdu
                      ? "اس آیت کے لیے تفسير التحرير والتنوير کا اردو ترجمہ ابھی شامل نہیں کیا گیا ہے۔"
                      : "The English translation of Tafsir al-Tahrir wa al-Tanwir for this ayah is not available yet."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </CollapsiblePane>
  );
}
