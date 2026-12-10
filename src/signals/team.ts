import { Team } from "@/domains/team";
import { signal } from "@preact/signals";

export const teamIndex = signal(0);
export const teams = signal<Team[]>([]);
