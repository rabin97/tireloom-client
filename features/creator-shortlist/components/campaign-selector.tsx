"use client";

import { useMemo, useState } from "react";
import { Briefcase, Loader2, Sparkles } from "lucide-react";
import { useListWorkspaceCampaignsQuery } from "@/redux/features/campaigns/campaignApi";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const shortlistEligibleCampaignStatuses = new Set([
  "OPEN",
  "IN_REVIEW",
  "ACTIVE",
  "PAUSED",
]);

interface CampaignSelectorProps {
  workspaceId: string;
  onSelect: (campaignId: string, campaignTitle: string) => void;
  isGenerating?: boolean;
}

export function CampaignSelector({
  workspaceId,
  onSelect,
  isGenerating = false,
}: CampaignSelectorProps) {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const { data: campaigns, isLoading } = useListWorkspaceCampaignsQuery(
    { workspaceId },
    { skip: !workspaceId },
  );
  const selectableCampaigns = useMemo(
    () =>
      (campaigns ?? []).filter((campaign) =>
        shortlistEligibleCampaignStatuses.has(campaign.status),
      ),
    [campaigns],
  );

  function handleValueChange(campaignId: string) {
    setSelectedCampaignId(campaignId);
  }

  function handleGenerate() {
    const campaign = selectableCampaigns.find((c) => c.id === selectedCampaignId);
    if (campaign) onSelect(campaign.id, campaign.title);
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
      {/* Header */}
      <div className="mx-auto max-w-lg text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 dark:bg-cyan-300/10 dark:text-cyan-300">
          <Briefcase className="size-6" />
        </span>
        <h2 className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          Select a campaign to match
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Tierloom will scan every eligible creator and return the best-fit
          shortlist for the campaign you select.
        </p>
      </div>

      {/* Campaign select */}
      <div className="mx-auto mt-8 max-w-md">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-5 animate-spin text-slate-400" />
          </div>
        ) : !selectableCampaigns.length ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-white/10">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No live campaigns found.{" "}
              <a
                href="/campaigns/new"
                className="font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-300"
              >
                Create a campaign
              </a>{" "}
              to generate your first matchlist.
            </p>
          </div>
        ) : (
          <Select
            value={selectedCampaignId}
            onValueChange={handleValueChange}
            disabled={isGenerating}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose an active campaign…" />
            </SelectTrigger>
            <SelectContent>
              {selectableCampaigns.map((campaign) => (
                <SelectItem key={campaign.id} value={campaign.id}>
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium text-slate-950 dark:text-white">
                      {campaign.title}
                    </span>
                    {[
                      campaign.requiredNiches?.slice(0, 2).join(", "),
                      campaign.budgetMin || campaign.budgetMax
                        ? `$${formatBudget(campaign.budgetMin, campaign.budgetMax)}`
                        : null,
                      campaign.targetCountries?.[0],
                    ]
                      .filter(Boolean)
                      .join(" · ") && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {[
                          campaign.requiredNiches?.slice(0, 2).join(", "),
                          campaign.budgetMin || campaign.budgetMax
                            ? `$${formatBudget(campaign.budgetMin, campaign.budgetMax)}`
                            : null,
                          campaign.targetCountries?.[0],
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {selectableCampaigns.length ? (
          <Button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !selectedCampaignId}
            className="mt-4 h-10 w-full rounded-full bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            {isGenerating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {isGenerating ? "Generating shortlist" : "Generate shortlist"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function formatBudget(min?: number | null, max?: number | null): string {
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(0)}k` : String(n));
  if (min && max) return `${fmt(min)}–${fmt(max)}`;
  if (max) return `up to ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return "";
}
