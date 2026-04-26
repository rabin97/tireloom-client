"use client";

import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Slider({
  className,
  value,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-slate-200/80">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-slate-950" />
      </SliderPrimitive.Track>
      {(value ?? [0]).map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          className="block size-5 rounded-full border-2 border-slate-950 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.18)] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-950/20"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
