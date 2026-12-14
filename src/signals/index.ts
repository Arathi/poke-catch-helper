import { effect, signal } from "@preact/signals";
import { Page } from "@/domains/page";
import { agent, sleep } from "@/agent";

export type SpriteBound = [number, number, number, number];

export const scanCounter = signal(0);
export const started = signal(false);
export const restartable = signal(false);
export const teamSwitchable = signal(false);
export const spriteBounds = signal<Record<string, SpriteBound>>({});

export const activePage = signal<Page>({
  screen: "adventure",
});

effect(() => {
  async function loadPages() {
    // 获取 重新开始 按钮
    await agent.switchPage("map");
    await sleep(100);

    // 获取 切换队伍 按钮
    await agent.switchPage("team");
    await sleep(100);

    // 回到 冒险 页面
    await agent.switchPage("adventure");
  }

  if (started.value == true) {
    loadPages().then(() => {
      console.info("页面切换完成");
    });
  }
});
