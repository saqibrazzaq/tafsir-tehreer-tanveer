"use client";

import type { ReactNode } from "react";
import {
  ChevronDown,
  ChevronUp,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CollapsiblePaneProps {
  /** Which visual edge the pane collapses toward on desktop (`lg+`) in RTL. */
  railSide: "left" | "right";
  title: string;
  collapsed: boolean;
  canCollapse: boolean;
  onToggleCollapse: () => void;
  collapseLabel: string;
  expandLabel: string;
  cannotCollapseLabel: string;
  icon: ReactNode;
  headerStart: ReactNode;
  headerActions?: ReactNode;
  railActions?: ReactNode;
  isUrdu?: boolean;
  children: ReactNode;
}

/**
 * Shared dual-mode collapsible pane shell:
 * - Expanded: full card with header controls and scrollable content.
 * - Collapsed (desktop `lg+`): slim icon-only sidebar rail (`w-12`), letting the sibling pane take max width.
 * - Collapsed (mobile `< lg`): compact single-line header bar hiding the body.
 */
export function CollapsiblePane({
  railSide,
  title,
  collapsed,
  canCollapse,
  onToggleCollapse,
  collapseLabel,
  expandLabel,
  cannotCollapseLabel,
  icon,
  headerStart,
  headerActions,
  railActions,
  isUrdu = false,
  children,
}: CollapsiblePaneProps) {
  const ExpandIcon = railSide === "left" ? PanelLeftOpen : PanelRightOpen;
  const CollapseIcon = railSide === "left" ? PanelLeftClose : PanelRightClose;
  const railTooltipSide = railSide === "left" ? "right" : "left";

  if (collapsed) {
    return (
      <aside
        aria-label={title}
        className="flex lg:h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm"
      >
        {/* Mobile (< lg): compact collapsed header bar */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={false}
          aria-label={expandLabel}
          className="flex lg:hidden w-full items-center justify-between px-3.5 py-2.5 bg-muted/30 hover:bg-muted/50 active:bg-muted/70 transition-colors cursor-pointer text-start"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-muted-foreground shrink-0" aria-hidden="true">
              {icon}
            </span>
            <span className={cn("text-xs font-semibold truncate", isUrdu && "font-urdu")}>
              {title}
            </span>
          </div>
          <span className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground shrink-0">
            <ChevronDown className="size-4" />
          </span>
        </button>

        {/* Desktop (lg+): slim icon-only sidebar rail */}
        <div className="hidden lg:flex h-full w-full flex-col items-center justify-between py-2.5 bg-muted/20">
          <div className="flex flex-col items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onToggleCollapse}
                    aria-expanded={false}
                    aria-label={expandLabel}
                    className="cursor-pointer text-foreground hover:bg-muted"
                  >
                    <ExpandIcon className="size-4" />
                  </Button>
                }
              />
              <TooltipContent side={railTooltipSide}>
                <span className={isUrdu ? "font-urdu" : ""}>{expandLabel}</span>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={onToggleCollapse}
                    aria-label={title}
                    className="cursor-pointer"
                  >
                    {icon}
                  </Button>
                }
              />
              <TooltipContent side={railTooltipSide}>
                <span className={isUrdu ? "font-urdu" : ""}>{title}</span>
              </TooltipContent>
            </Tooltip>
          </div>

          {railActions && (
            <div className="flex flex-col items-center gap-1.5">{railActions}</div>
          )}
        </div>
      </aside>
    );
  }

  return (
    <section
      aria-label={title}
      className="flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm"
    >
      {/* Expanded Pane Header */}
      <div className="flex items-center justify-between gap-2 border-b px-3.5 py-2 bg-muted/30">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          {headerStart}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {headerActions}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            disabled={!canCollapse}
            aria-expanded={true}
            aria-label={canCollapse ? collapseLabel : cannotCollapseLabel}
            title={canCollapse ? collapseLabel : cannotCollapseLabel}
            className="size-8 lg:size-7 cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <CollapseIcon className="hidden lg:block size-4" />
            <ChevronUp className="lg:hidden size-4" />
          </Button>
        </div>
      </div>

      {/* Scrollable Body */}
      {children}
    </section>
  );
}
