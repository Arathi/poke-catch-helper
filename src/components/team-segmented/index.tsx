import { ReactNode, useMemo, useState } from "preact/compat";
import { Button } from "../button";
import styles from "./index.module.scss";
import { teams, teamIndex } from "@/signals/team";
import { agent, sleep } from "@/agent";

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
      if (pm != 0) {
        const src = `assets/pokemon/${pm}.png`;
        img = <img src={src} />;
      } else {
        classNames.push(styles.empty);
      }

      pokemons.push(<div className={classNames.join(" ")}>{img}</div>);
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
  }, [hoverTeamId, teams.value]);

  return (
    <div className={styles.segmented}>
      <div className={styles.buttons}>{buttons}</div>
      {tooltip}
    </div>
  );
};
