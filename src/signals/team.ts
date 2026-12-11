import { Team } from "@/domains/team";
import { computed, signal } from "@preact/signals";

export const teamIndex = signal(0);
export const teams = signal<Team[]>([]);

export const healths = signal<number[]>([]);
export const alive = computed(() => {
  let amount = 0;
  for (const hp of healths.value) {
    if (hp > 0) {
      amount++;
    }
  }
  return amount;
});

// effect(() => {
//   if (alive.value == 0) {
//     console.info("触发团灭事件");
//   }
// });
