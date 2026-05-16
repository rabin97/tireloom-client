"use client";

import {
  Briefcase,
  Check,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { ServicePackageEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";

const SVC_ICON_BG = [
  "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-400",
  "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400",
  "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
];

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";

const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type CreatorServicesRatesProps = {
  services: ServicePackageEntry[];
  isOwner: boolean;
  messageHref?: string;
  onSave?: (services: ServicePackageEntry[]) => void;
};

function serviceIcon(iconKey: string, index: number) {
  const normalized = iconKey.toLowerCase();

  if (normalized === "zap") return <Zap className="size-4" />;
  if (normalized === "star") return <Star className="size-4" />;
  if (normalized === "wrench") return <Wrench className="size-4" />;
  if (index % 4 === 1) return <Zap className="size-4" />;
  if (index % 4 === 2) return <Star className="size-4" />;
  if (index % 4 === 3) return <Wrench className="size-4" />;
  return <Briefcase className="size-4" />;
}

function blankService(): ServicePackageEntry {
  return {
    id: genId(),
    name: "New package",
    duration: "1 week",
    price: "Custom",
    features: [],
    iconKey: "briefcase",
  };
}

function normalizeServices(services: ServicePackageEntry[]) {
  return services
    .map((service) => ({
      ...service,
      name: service.name.trim(),
      duration: service.duration.trim(),
      price: service.price.trim(),
      iconKey: service.iconKey.trim(),
      features: service.features.map((feature) => feature.trim()).filter(Boolean),
    }))
    .filter((service) => service.name && service.duration && service.price);
}

function updateService(
  services: ServicePackageEntry[],
  id: string,
  patch: Partial<ServicePackageEntry>,
) {
  return services.map((service) =>
    service.id === id ? { ...service, ...patch } : service,
  );
}

function updateFeature(
  service: ServicePackageEntry,
  featureIndex: number,
  value: string,
) {
  return service.features.map((feature, index) =>
    index === featureIndex ? value : feature,
  );
}

export function CreatorServicesRates({
  services,
  isOwner,
  messageHref,
  onSave,
}: CreatorServicesRatesProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftServices, setDraftServices] = useState<ServicePackageEntry[]>([]);

  if (services.length === 0 && !isOwner) {
    return null;
  }

  function openEdit() {
    setDraftServices(services.length > 0 ? services.map((item) => ({ ...item })) : [blankService()]);
    setIsEditing(true);
  }

  function addService() {
    setDraftServices((current) => [...current, blankService()]);
  }

  function removeService(id: string) {
    setDraftServices((current) => current.filter((service) => service.id !== id));
  }

  function save() {
    onSave?.(normalizeServices(draftServices));
    setIsEditing(false);
  }

  return (
    <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            Services &amp; rates
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Starting prices for the most-requested packages. Custom scopes welcome.
          </p>
        </div>
        {isOwner ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openEdit}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Pencil className="size-3.5" /> Edit
          </Button>
        ) : messageHref ? (
          <a
            href={messageHref}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <MessageSquare className="size-3.5" /> Discuss scope
          </a>
        ) : null}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {draftServices.map((service, index) => (
            <div
              key={service.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/30"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Package {index + 1}
                </div>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => removeService(service.id)}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/30"
                  aria-label={`Remove ${service.name}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <label className={labelCls}>Name</label>
                  <input
                    className={inputCls}
                    value={service.name}
                    onChange={(event) =>
                      setDraftServices((current) =>
                        updateService(current, service.id, { name: event.target.value }),
                      )
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Duration</label>
                  <input
                    className={inputCls}
                    value={service.duration}
                    onChange={(event) =>
                      setDraftServices((current) =>
                        updateService(current, service.id, { duration: event.target.value }),
                      )
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Price</label>
                  <input
                    className={inputCls}
                    value={service.price}
                    onChange={(event) =>
                      setDraftServices((current) =>
                        updateService(current, service.id, { price: event.target.value }),
                      )
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Icon</label>
                  <select
                    className={inputCls}
                    value={service.iconKey || "briefcase"}
                    onChange={(event) =>
                      setDraftServices((current) =>
                        updateService(current, service.id, { iconKey: event.target.value }),
                      )
                    }
                  >
                    <option value="briefcase">Briefcase</option>
                    <option value="zap">Zap</option>
                    <option value="star">Star</option>
                    <option value="wrench">Wrench</option>
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className={labelCls}>Features</label>
                <div className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <div key={`${service.id}-${featureIndex}`} className="flex gap-2">
                      <input
                        className={inputCls}
                        value={feature}
                        onChange={(event) =>
                          setDraftServices((current) =>
                            updateService(current, service.id, {
                              features: updateFeature(service, featureIndex, event.target.value),
                            }),
                          )
                        }
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        onClick={() =>
                          setDraftServices((current) =>
                            updateService(current, service.id, {
                              features: service.features.filter((_, index) => index !== featureIndex),
                            }),
                          )
                        }
                        className="rounded-sm border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
                        aria-label="Remove feature"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setDraftServices((current) =>
                        updateService(current, service.id, {
                          features: [...service.features, ""],
                        }),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <Plus className="size-3.5" /> Feature
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={addService} className="rounded-full">
              <Plus className="mr-1 size-3.5" /> Package
            </Button>
            <Button
              size="sm"
              onClick={save}
              className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
            >
              <Save className="mr-1 size-3.5" /> Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditing(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <Briefcase className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-500">No service packages yet</p>
          <p className="mt-1 text-sm text-slate-400">Add the services you offer and starting rates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service, index) => (
            <div
              key={service.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-px hover:border-cyan-200/70 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <div
                className={`flex size-9 items-center justify-center rounded-[10px] ${SVC_ICON_BG[index % SVC_ICON_BG.length]}`}
              >
                {serviceIcon(service.iconKey, index)}
              </div>
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {service.name}
              </div>
              <div className="text-sm text-slate-500">{service.duration}</div>
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {service.price}
                <span className="ml-1.5 text-sm font-medium text-slate-400">starting</span>
              </div>
              {service.features.length > 0 ? (
                <ul className="mt-1 flex flex-col gap-1">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex gap-1.5 text-sm text-slate-500">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
