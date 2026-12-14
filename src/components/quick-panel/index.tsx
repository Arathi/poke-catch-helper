import { Button } from "@/components/button";
import { TeamSegmented } from "@/components/team-segmented";
import styles from "./index.module.scss";
import {
  activePage as activePageSignal,
  scanCounter,
  restartable,
  teamSwitchable,
  spriteBounds,
} from "@/signals";
import { useComputed } from "@preact/signals";
import { agent, sleep } from "@/agent";
import { timelineKey, timelineNodes } from "@/signals/timeline";
import { alive, healths } from "@/signals/team";

export const QuickPanel = () => {
  const activePage = useComputed(() => {
    const { screen, cat } = activePageSignal.value;
    let page = screen;
    if (cat != null) {
      page = `${screen} / ${cat}`;
    }
    return page;
  });

  const timeline = useComputed(() => {
    if (timelineKey.value == null) {
      return "未获取";
    }

    const [chapter, _] = timelineKey.value.split("||");
    const total = timelineNodes.value.length;
    let current = 0;
    let pc = 0;
    timelineNodes.value.forEach((node) => {
      if (node.status == "current") {
        current = node.step;
      }
      if (node.type == "heal") {
        pc++;
      }
    });
    return `${chapter} | ${current} / ${total} (${pc} PC)`;
  });

  return (
    <div className={styles.panel}>
      <div className={styles.title}>测试</div>
      <div className={styles.item} style={{ display: "none" }}>
        <span className={styles.label}>当前页面：</span>
        <span className={styles.value}>{activePage}</span>
      </div>
      <div className={styles.item} style={{ display: "none" }}>
        <span className={styles.label}>扫描计数：</span>
        <span className={styles.value}>{scanCounter.value}</span>
      </div>
      <div className={styles.item}>
        <span className={styles.label}>时间轴：</span>
        <span className={styles.value}>{timeline}</span>
      </div>
      <div className={styles.item} style={{ display: "none" }}>
        <span className={styles.label}>存活数量：</span>
        <span className={styles.value}>
          {alive.value} / {healths.value.length}
        </span>
      </div>
      <div className={styles.item} style={{ display: "none" }}>
        <span className={styles.label}>可重开：</span>
        <span className={styles.value}>{restartable.value ? "是" : "否"}</span>
      </div>
      <div className={styles.item} style={{ display: "none" }}>
        <span className={styles.label}>可切队：</span>
        <span className={styles.value}>
          {teamSwitchable.value ? "是" : "否"}
        </span>
      </div>
      <div className={styles.item}>
        <span className={styles.label}>贴图边界：</span>
        <span className={styles.value}>
          加载完成 {Object.keys(spriteBounds.value).length} 条
        </span>
      </div>

      <div className={styles.actions}>
        <Button className="outline">测试 1</Button>
        <Button className="outline">测试 2</Button>
      </div>
      <div className={styles.title}>进度</div>
      <div className={styles.actions}>
        <Button
          className="outline"
          disabled={!restartable.value}
          onClick={() => {
            agent.restart();
          }}
        >
          重新开始
        </Button>
      </div>
      <div className={styles.title}>
        <span style={{ flex: 1 }}>切换队伍</span>
        <Button className="outline small" style={{ fontSize: 12 }}>
          自动换队
        </Button>
        <Button
          className="outline small"
          style={{ fontSize: 12 }}
          onClick={async () => {
            await agent.switchPage("team");
            await sleep(10);
            await agent.reloadTeams();
            await agent.switchPage("adventure");
          }}
        >
          重新加载
        </Button>
      </div>
      <div className={styles.actions}>
        <TeamSegmented />
      </div>
      <div className={styles.title}>工具</div>
      <div className={styles.actions}>
        <Button
          className="outline"
          onClick={() => {
            const url =
              "https://wiki.52poke.com/wiki/%E5%B1%9E%E6%80%A7%E7%9B%B8%E5%85%8B%E8%A1%A8#%E6%AD%A3%E5%B8%B8%E5%AF%B9%E6%88%98";
            window.open(url, "_blank");
          }}
        >
          属性相克表
        </Button>
      </div>
    </div>
  );
};
