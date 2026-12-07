import React from "react";
import type { Person } from "@/lib/floor-data";

export function MachineTag({
  name,
  size = "sm",
}: {
  name: string;
  size?: "sm" | "lg";
}) {
  const sizeClass =
    size === "lg"
      ? "rounded-[6px] px-2 py-1 text-[16px] leading-none"
      : "rounded-[5px] px-2 py-1 text-[12px] leading-none";

  return (
    <span
      className={`fn-num inline-flex items-center bg-[#f5f4f3] font-semibold text-[#090909] ring-1 ring-inset ring-[#e6e4e1] ${sizeClass}`}
    >
      {name}
    </span>
  );
}

export function PersonTag({
  name,
  status = "busy",
}: {
  name: string;
  status?: Person["status"];
}) {
  const dotClass =
    status === "available"
      ? "bg-[#1b7346]"
      : status === "helping"
        ? "bg-[#1d5d8c]"
        : "bg-[#b8b5b0]";

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] leading-none font-medium text-[#090909] ring-1 ring-inset ring-[#e6e4e1]">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
      {name}
    </span>
  );
}

export function JobTag({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded-[5px] bg-white px-2 py-1 text-[12px] leading-none font-semibold text-[#090909] ring-1 ring-inset ring-[#dcdad7]">
      {name}
    </span>
  );
}

export function JobTitle({
  name,
  size = "md",
}: {
  name: string;
  size?: "md" | "lg";
}) {
  const textSize =
    size === "lg"
      ? "text-[20px] tracking-[-0.02em]"
      : "text-[16px] tracking-[-0.01em]";

  return (
    <span className={`${textSize} font-semibold text-[#090909]`}>{name}</span>
  );
}
