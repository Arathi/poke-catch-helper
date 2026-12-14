import { CSSProperties, ReactNode, useMemo, useState } from "preact/compat";
import { Button } from "../button";
import styles from "./index.module.scss";
import { teams, teamIndex } from "@/signals/team";
import { agent, sleep } from "@/agent";
import { spriteBounds } from "@/signals";

export const TeamSegmented = () => {
  const [hoverTeamId, setHoverTeamId] = useState<number | null>(null);

  const buttons = useMemo(() => {
    const buttons: ReactNode[] = [];
    for (let i = 0; i < 5; i++) {
      const classNames: string[] = [styles.team];
      let disabled = false;
      const team = teams.value.find((t) => t.index == i);
      if (team != null) {
        disabled = team.empty;
        if (team.index == teamIndex.value) {
          classNames.push(styles.active);
        }
        if (team.empty) {
          classNames.push(styles.empty);
        }
      }

      buttons.push(
        <>
          <Button
            className={classNames.join(" ")}
            onMouseEnter={() => {
              setHoverTeamId(i);
            }}
            onMouseLeave={() => {
              setHoverTeamId(null);
            }}
            disabled={disabled}
            onClick={async () => {
              await agent.switchPage("team");
              await sleep(1);
              await agent.switchTeam(i);
              await agent.switchPage("adventure");
            }}
          >
            <span>{i + 1}</span>
          </Button>
        </>,
      );
    }
    return buttons;
  }, [teams.value, teamIndex.value]);

  const tooltip = useMemo(() => {
    if (hoverTeamId == null) {
      return null;
    }
    const display = hoverTeamId != null ? "flex" : "none";

    if (hoverTeamId < 0 || hoverTeamId >= 5) {
      return null;
    }

    const team = teams.value.find((t) => t.index == hoverTeamId);
    if (team == null) {
      return null;
    }

    const pokemons: ReactNode[] = [];
    for (let i = 0; i < 6; i++) {
      const classNames: string[] = [styles.pokemon];
      let img: ReactNode = null;
      const pm = team.pokemons[i] ?? 0;
      const containerScale = 0.65;
      const containerWidth = 68 * containerScale;
      const containerHeight = 56 * containerScale;

      if (typeof pm == "number") {
        if (pm != 0) {
          const src = `assets/pokemon/${pm}.png`;
          img = <img src={src} />;
        } else {
          classNames.push(styles.empty);
        }
      } else {
        console.info("正在渲染", pm);
        if (pm.texture.length > 0) {
          const bound = spriteBounds.value[pm.texture];
          console.info(`No.${pm.id} 贴图边界`, bound);
          const style: CSSProperties = {
            // width: 68,
            // height: 56,
            // backgroundColor: "rgba(0, 255, 0, 0.2)",
          };
          if (bound != null) {
            const [startX, startY, endX, endY] = bound;
            const textureWidth = endX - startX;
            const textureHeight = endY - startY;
            const scaleX = containerWidth / textureWidth;
            const scaleY = containerHeight / textureHeight;
            const scale = Math.min(scaleX, scaleY);
            style.width = containerWidth * scale;
            style.height = containerHeight * scale;
            const offsetX = -startX * scale;
            const offsetY = -startY * scale;
            style.transformOrigin = "center";
            style.transform = `translate(${offsetX}px,${offsetY}px)`;
            // style.backgroundColor = "rgba(0, 255, 0, 0.2)";
          }
          img = <img src={pm.texture} style={style} />;
        } else {
          classNames.push(styles.empty);
        }
      }

      pokemons.push(
        <div
          key={`team-${hoverTeamId}-${i}`}
          className={classNames.join(" ")}
          style={{ width: containerWidth, height: containerHeight }}
        >
          {img}
        </div>,
      );
    }

    let title = `队伍 ${team.index + 1}`;
    if (team.empty) {
      title += " （空）";
    }

    let level = team.level > 0 ? `${team.level}` : "-";

    return (
      <div className={styles.tooltip} style={{ display }}>
        <div className={styles.title}>{title}</div>
        <div className={styles.pokemons}>{pokemons}</div>
        <div className={styles.level}>
          <span className={styles.label}>平均等级：</span>
          <span className={styles.value}>{level}</span>
        </div>
      </div>
    );
  }, [hoverTeamId, teams.value, spriteBounds.value]);

  return (
    <div className={styles.segmented}>
      <div className={styles.buttons}>{buttons}</div>
      {tooltip}
    </div>
  );
};
