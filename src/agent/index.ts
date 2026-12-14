import { GM } from "$";
import { Pokemon, Team, TeamIndex } from "@/domains/team";
import { NodeStatus, NodeType, TimelineNode } from "@/domains/timeline";
import {
  started as startedSignal,
  scanCounter,
  activePage as activePageSignal,
  restartable,
  teamSwitchable,
} from "@/signals";
import {
  healths as healthsSignal,
  teamIndex as teamIndexSignal,
  teams as teamsSignal,
} from "@/signals/team";
import { timelineKey, timelineNodes } from "@/signals/timeline";

export const sleep = (t: number) => new Promise((r) => setTimeout(r, t));

type Screen = "adventure" | "map" | "team";

export class Agent {
  async findElement<T extends HTMLElement>(selector: string): Promise<T> {
    const element = document.querySelector<T>(selector);
    if (element == null) {
      console.warn("找不到按钮");
      throw new Error("找不到按钮");
    }
    return element;
  }

  async sleep(t: number) {
    return sleep(t);
  }

  // #region 扫描
  async scan() {
    const app = document.getElementById("app");
    if (app == null) {
      console.warn(`找不到应用节点：#app`);
      return;
    }

    let selector = "#app #side button#side-chapter";
    const sideChapter = document.querySelector<HTMLButtonElement>(selector);
    if (sideChapter == null) {
      console.warn(`找不到节点：${selector}`);
      return;
    }

    const started = sideChapter.innerText != "";
    startedSignal.value = started;
    if (!started) {
      console.warn(`未进入游戏`);
      return;
    }
    scanCounter.value++;

    selector = "#app #side #tabs button[data-screen].active";
    const activeTab = document.querySelector<HTMLButtonElement>(selector);
    if (activeTab == null) {
      console.debug("找不到当前活动页面");
      return;
    }
    const { screen = "", cat } = activeTab.dataset;
    activePageSignal.value = {
      screen,
      cat,
    };

    if (screen == "adventure") {
      this.findRestartButton()
        .then(() => {
          restartable.value = true;
        })
        .catch(() => {
          restartable.value = false;
        });

      this.findTeamButtons()
        .then((buttons) => {
          teamSwitchable.value = buttons.length == 5;
        })
        .catch(() => {
          teamSwitchable.value = false;
        });

      this.reloadTimeline();
      this.reloadHealthBars();
    }

    if (screen == "map") {
      //
    }

    if (screen == "team") {
      this.reloadTeams();
    }
  }
  // #endregion

  // 重新加载血条
  async reloadHealthBars() {
    const selector = `#team-rail .tr-row .tr-hp i`;
    const bars = document.querySelectorAll<HTMLElement>(selector);
    const list: number[] = [];
    for (const bar of bars) {
      let health = 0;
      const value = parseFloat(bar.style.width);
      if (!isNaN(value)) {
        health = value;
      }
      list.push(health);
    }
    healthsSignal.value = list;
  }

  // #region 切换队伍
  async findTeamButtons(): Promise<NodeListOf<HTMLButtonElement>> {
    const setProp = `[data-set]`;
    const selector = `#app #screen-team #team-sets button${setProp}`;
    const buttons = document.querySelectorAll<HTMLButtonElement>(selector);
    return buttons;
  }

  async findTeamButton(index: number): Promise<HTMLButtonElement> {
    const setProp = `[data-set='${index}']`;
    const selector = `#app #screen-team #team-sets button${setProp}`;
    const button = document.querySelector<HTMLButtonElement>(selector);
    if (button == null) {
      throw new Error(`找不到队伍切换按钮：${selector}`);
    }
    return button;
  }

  async switchTeam(index: number) {
    const button = await this.findTeamButton(index);
    button.click();
    teamIndexSignal.value = index;
    this.switchPage("adventure");
  }

  async reloadTimeline() {
    const timeline = document.querySelector<HTMLDivElement>("#timeline");
    if (timeline == null) {
      console.warn("找不到 #timeline");
      return;
    }

    const dataKey = timeline.dataset.key;
    if (dataKey == null) {
      console.warn("找不到 data-key");
      return;
    }

    timelineKey.value = dataKey;

    const tns = timeline.querySelectorAll<HTMLElement>(".tl-node");
    const nodes: TimelineNode[] = [];
    tns.forEach((it, index) => {
      const classNames = new Set(it.classList);
      let type: NodeType | undefined;
      let status: NodeStatus | undefined;
      for (let className of classNames) {
        switch (className) {
          case "wild":
          case "fight":
          case "misc":
          case "heal":
          case "gym":
            type = className;
            break;
          case "current":
          case "done":
            status = className;
            break;
        }
      }

      nodes.push({
        step: index + 1,
        title: it.innerText,
        type,
        status,
      } satisfies TimelineNode);
    });

    timelineNodes.value = nodes;
  }

  async reloadTeams() {
    const buttons = await this.findTeamButtons();
    const teams: Team[] = [];
    let teamIndex: TeamIndex = 0;
    for (const button of buttons) {
      const classNames = new Set(button.classList);
      const index = parseInt(button.dataset.set!) as TeamIndex;
      const active = classNames.has("on");
      const empty = classNames.has("ts-empty");
      let level: number = 0;
      const smb = button.querySelector<HTMLElement>(".ts-tip small b");
      if (smb != null) {
        const value = parseInt(smb.innerText);
        if (value >= 0 && value <= 100) {
          level = value;
        }
      }
      const pokemons: Pokemon[] = [];
      if (!empty) {
        const selector = ".ts-tip .ts-six .sprbox img[data-id]";
        const imgs = button.querySelectorAll<HTMLImageElement>(selector);
        imgs.forEach((img) => {
          const id = parseInt(img.dataset.id!);
          let texture = img.src;
          if (texture.startsWith(location.origin)) {
            texture = texture.substring(location.origin.length + 1);
          }

          const shiny = texture.indexOf("/shiny/") >= 0;
          pokemons.push({
            id,
            shiny,
            texture,
          });
        });
      }
      const team = {
        index,
        active,
        empty,
        level,
        pokemons,
      } satisfies Team;
      teams.push(team);
      if (team.active) {
        teamIndex = team.index;
      }
    }
    teamIndexSignal.value = teamIndex;
    teamsSignal.value = teams;
  }
  // #endregion

  // #region 重新开始
  async findRestartButton(): Promise<HTMLButtonElement> {
    const selector = "#screen-map .mp-act .mp-restart";
    const button = document.querySelector<HTMLButtonElement>(selector);
    if (button == null) {
      throw new Error(`找不窗口重新开始按钮：${selector}`);
    }
    return button;
  }

  async restart() {
    this.findRestartButton()
      .then((button) => {
        button.click();
      })
      .catch(() => {
        GM.notification({
          title: "PCH 错误",
          text: "找不到【重新开始】按钮",
        });
      });
  }
  // #endregion

  // #region 切换页面
  async findPageButton(screen: Screen, cat?: string) {
    const screenProp = `[data-screen='${screen}']`;
    let catProp = "";
    if (cat != null) {
      catProp = `[data-cat='${cat}']`;
    }
    const selector = `#tabs button${screenProp}${catProp}`;
    const button = document.querySelector<HTMLButtonElement>(selector);
    if (button == null) {
      throw new Error(`找不到页面切换按钮：${selector}`);
    }
    return button;
  }

  async switchPage(screen: Screen, cat?: string) {
    this.findPageButton(screen, cat)
      .then((button) => {
        button.click();
      })
      .catch(() => {
        GM.notification({
          title: "PCH错误",
          text: `找不到【页面切换】按钮 ${screen} / ${cat ?? ""}`,
        });
      });
  }
  // #endregion
}

export const agent = new Agent();
