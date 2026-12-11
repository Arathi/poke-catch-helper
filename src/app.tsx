import {
  createPortal,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "preact/compat";

import { agent } from "./agent";
import { Button } from "./components/button";
import { Collapse } from "./components/collapse";
import { Settings } from "./components/settings";
import { Dialog } from "./components/dialog";
import { QuickPanel } from "./components/quick-panel";
import { GM_info } from "$";

import styles from "./app.module.scss";
import { effect } from "@preact/signals";
import { alive } from "./signals/team";

type InjectPosition = "head" | "tail";

export function App() {
  const [container1, setContainer1] = useState<HTMLElement | null>(null);
  const [container2, setContainer2] = useState<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    initialize();
  }, []);

  function initialize() {
    const script = `${GM_info.script.name} v${GM_info.script.version}`;
    console.info(`正在初始化 ${script}`);
    injectContainer1();
    injectContainer2();

    const timer = setInterval(eventLoop, 100);

    effect(() => {
      if (alive.value == 0) {
        console.info("触发团灭事件");
        agent.switchTeam(0);
      }
    });

    return () => {
      clearInterval(timer);
    };
  }

  function injectContainer1() {
    const id = styles["container-1"];
    const selector = "#app #topbar .tb-acts";
    const container = injectContainer(id, selector);
    setContainer1(container);
    console.info("顶部导航栏按钮注入完成");
  }

  function injectContainer2() {
    const id = styles["container-2"];
    const selector = "#app #screen-adventure .zone-panel";
    const container = injectContainer(id, selector);
    setContainer2(container);
    console.info("adventure页面右侧边栏注入完成");
  }

  function injectContainer(
    id: string,
    selector: string,
    position: InjectPosition = "head",
  ): HTMLElement {
    let container = document.getElementById(id);
    if (container == null) {
      container = document.createElement("div");
      container.id = id;
    }

    const parent = document.querySelector<HTMLElement>(selector);
    if (parent == null) {
      throw new Error(`找不到父节点 ${selector}`);
    }

    if (position == "head") {
      parent.insertBefore(container, parent.firstChild);
    } else {
      parent.appendChild(container);
    }
    return container;
  }

  function eventLoop() {
    agent.scan();
  }

  const pluginSettings = (
    <Button
      className="outline"
      onClick={() => {
        if (dialogRef.current != null) {
          dialogRef.current.showModal();
        }
      }}
    >
      插件设置
    </Button>
  );

  const quickPanel = (
    <Collapse title="快速操作">
      <QuickPanel />
    </Collapse>
  );

  const dialog = (
    <Dialog ref={dialogRef} title="插件设置">
      <Settings />
    </Dialog>
  );

  const portal1 = useMemo(() => {
    if (container1 == null) return null;
    return createPortal(pluginSettings, container1);
  }, [container1]);

  const portal2 = useMemo(() => {
    if (container2 == null) return null;
    return createPortal(quickPanel, container2);
  }, [container2]);

  return (
    <>
      {portal1}
      {portal2}
      {dialog}
    </>
  );
}
