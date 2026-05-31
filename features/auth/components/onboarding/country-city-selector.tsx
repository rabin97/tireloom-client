"use client";

/**
 * CountryCitySelector — Country badge + city dropdown for brand onboarding.
 *
 * How it works:
 *  1. The user's country is auto-detected via `useGeoCountry` (parent).
 *  2. A small badge shows the detected country flag + name with an edit button.
 *  3. Clicking edit opens a Dialog listing all 250 countries (with flags).
 *  4. Cities for the selected country load instantly from `country-state-city`
 *     (static JSON data bundled in node_modules — no network requests).
 *  5. The city combobox pre-filters in React (max 100 DOM nodes) so it
 *     stays fast even for countries with 4,000+ cities like India.
 *
 * Packages used:
 *  - `country-state-city` — static country/state/city data with emoji flags
 */

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { City, Country } from "country-state-city";
import { Check, ChevronsUpDown, Globe, Pencil } from "lucide-react";
import { useMemo, useState } from "react";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  /** ISO 3166-1 alpha-2 code, e.g. "IN", "US" */
  countryCode: string;
  /** Fired when the user picks a different country */
  onCountryChange: (isoCode: string) => void;
  /** Currently selected city label, e.g. "Kolkata, WB" */
  cityValue: string;
  /** Fired when user picks a city */
  onCityChange: (city: string) => void;
  /** Validation error for the city field */
  cityError?: string;
  /** True while the geo-IP lookup is still running */
  detecting?: boolean;
};

// ─── Module-level constant (loaded once, never re-computed) ───────────────────

/** All 250 countries with name, isoCode, flag emoji, etc. */
const ALL_COUNTRIES = Country.getAllCountries();

// ─── Main Component ───────────────────────────────────────────────────────────

export function CountryCitySelector({
  countryCode,
  onCountryChange,
  cityValue,
  onCityChange,
  cityError,
  detecting = false,
}: Props) {
  // State for the country-picker dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  // ── Derived: current country object ─────────────────────────────────────

  const currentCountry = useMemo(
    () =>
      ALL_COUNTRIES.find(
        (c) => c.isoCode.toUpperCase() === countryCode.toUpperCase(),
      ) ?? null,
    [countryCode],
  );

  // ── Derived: sorted city options for the selected country ───────────────
  // `City.getCitiesOfCountry` reads from bundled JSON — instant, no fetch.

  const cityOptions = useMemo(() => {
    if (!countryCode) return [];
    const raw = City.getCitiesOfCountry(countryCode.toUpperCase()) ?? [];
    return raw
      .map((c) => {
        // Format: "Mumbai, MH" (city name + state code)
        const label = c.stateCode ? `${c.name}, ${c.stateCode}` : c.name;
        return { label, value: label };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [countryCode]);

  // ── Derived: filtered countries for the dialog search ───────────────────

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.isoCode.toLowerCase().includes(q),
    );
  }, [countrySearch]);

  // ── Handlers ────────────────────────────────────────────────────────────

  function handleCountrySelect(isoCode: string) {
    onCountryChange(isoCode);
    onCityChange(""); // reset city when country changes
    setDialogOpen(false);
    setCountrySearch("");
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="mb-2 space-y-2">
      {/* ── Label row: City + Country badge ────────────────────────────── */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          City
        </label>
        
        {/* ── Country badge — shows flag + name + edit pencil ──────── */}
        <button
          type="button"
          onClick={() => {
            setCountrySearch("");
            setDialogOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100/90 pl-2.5 pr-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200/50 shadow-sm hover:bg-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:border-white/5 dark:hover:bg-slate-700 transition-colors select-none"
          title="Change country"
        >
          {currentCountry && (
            <img
              src={`https://flagcdn.com/w40/${currentCountry.isoCode.toLowerCase()}.png`}
              alt=""
              className="w-5 h-3.5 object-cover rounded-xs border border-slate-200/30 dark:border-white/10 shrink-0"
            />
          )}
          <span className="max-w-35 truncate leading-none">
            {detecting
              ? "Detecting…"
              : currentCountry?.name ?? countryCode}
          </span>
          <Pencil className="size-2.5 text-slate-400" />
        </button>
      </div>

      {/* ── City combobox ────────────────────────────────────────── */}
      <CityCombobox
        options={cityOptions}
        value={cityValue}
        onChange={onCityChange}
        placeholder={
          cityOptions.length === 0
            ? "No cities available"
            : `Search city in ${currentCountry?.name ?? "selected country"}…`
        }
        emptyText={
          cityOptions.length === 0
            ? "Try selecting a different country."
            : "No city found."
        }
      />
      
      {/* ── Error message ────────────────────────────────────────── */}
      {cityError && (
        <p className="text-xs font-medium text-red-500 dark:text-red-400">
          {cityError}
        </p>
      )}

      {/* ── Country picker dialog ────────────────────────────────── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-110 rounded-[1.5rem] p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-white/6">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="size-5 text-slate-400" />
              Select Country
            </DialogTitle>
          </DialogHeader>

          {/* Search input */}
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/6">
            <input
              type="text"
              autoFocus
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="Search country or code…"
              className="h-10 w-full rounded-[0.75rem] border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Scrollable country list */}
          <ul className="max-h-85 overflow-y-auto py-2 px-2 space-y-0.5">
            {filteredCountries.map((c) => {
              const isSelected =
                c.isoCode.toUpperCase() === countryCode.toUpperCase();
              return (
                <li key={c.isoCode}>
                  <button
                    type="button"
                    onClick={() => handleCountrySelect(c.isoCode)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                      isSelected
                        ? "bg-primary/10 font-semibold text-primary dark:bg-primary/20"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50",
                    )}
                  >
                    {/* Flag image */}
                    <div className="w-7 flex justify-center items-center shrink-0">
                      <img
                        src={`https://flagcdn.com/w40/${c.isoCode.toLowerCase()}.png`}
                        alt=""
                        className="w-5 h-3.5 object-cover rounded-xs border border-slate-200/30 dark:border-white/10 shadow-sm"
                      />
                    </div>
                    {/* Country name */}
                    <span className="flex-1 truncate text-left">{c.name}</span>
                    {/* ISO code */}
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {c.isoCode}
                    </span>
                    {/* Check mark for selected */}
                    {isSelected && (
                      <Check className="size-4 shrink-0 text-primary" />
                    )}
                  </button>
                </li>
              );
            })}
            {filteredCountries.length === 0 && (
              <li className="py-10 text-center text-sm text-slate-400">
                No countries found.
              </li>
            )}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── CityCombobox ──────────────────────────────────────────────────────────────
//
// Performance strategy:
//   Countries like India have 4,000+ cities. Mounting them all as DOM nodes
//   would freeze the browser. Instead we:
//     1. Pre-filter in React (useMemo) to only the first 100 matches.
//     2. Set `shouldFilter={false}` on cmdk so it doesn't re-filter internally.
//     3. The user types → search state updates → useMemo re-slices → fast.
//
// Result: the dropdown opens instantly and typing feels snappy.

function CityCombobox({
  options,
  value,
  onChange,
  placeholder,
  emptyText,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  emptyText: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Pre-filter: only render up to 100 matching items in the DOM
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = q
      ? options.filter((o) => o.label.toLowerCase().includes(q))
      : options;
    return base.slice(0, 100);
  }, [options, search]);

  // Display label for the trigger button
  const displayLabel = value
    ? options.find((o) => o.value === value)?.label ?? value
    : placeholder;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch(""); // clear search on close
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal h-11 rounded-[1rem] bg-white border-slate-200/80 hover:bg-slate-50 text-left dark:bg-slate-900/60 dark:border-white/10"
        >
          <span className={cn("truncate", !value && "text-slate-400")}>
            {displayLabel}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-(--radix-popover-trigger-width) p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search city…"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {filtered.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.value}
                  onSelect={(current) => {
                    onChange(current === value ? "" : current);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === opt.value ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
