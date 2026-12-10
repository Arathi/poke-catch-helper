import { TimelineNode } from "@/domains/timeline";
import { signal } from "@preact/signals";

export const timelineKey = signal<string | null>(null);
export const timelineNodes = signal<TimelineNode[]>([]);
