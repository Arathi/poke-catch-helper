import { FC, useMemo, useState, HTMLAttributes } from "preact/compat";
import styles from "./index.module.scss";

type OmitAttributes = "className" | "title";
type Props = Omit<HTMLAttributes<HTMLDivElement>, OmitAttributes> & {
  className?: string;
  classNames?: {
    root?: string;
    header?: string;
    title?: string;
    fold?: string;
    body?: string;
  };
  title?: string;
};

export const Collapse: FC<Props> = ({
  className,
  classNames,
  title,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const rootClassName = useMemo(() => {
    const list: string[] = [styles.collapse];
    if (collapsed) {
      list.push(styles.collapsed);
    }
    if (className != null) {
      list.push(className);
    }
    return list.join(" ");
  }, [collapsed, className]);

  const headerClassName = useMemo<string>(() => {
    const list: string[] = [styles.header];
    if (classNames?.header != null) {
      list.push(classNames?.header);
    }
    return list.join(" ");
  }, [classNames]);

  const titleClassName = useMemo<string>(() => {
    const list: string[] = [styles.title];
    if (classNames?.title != null) {
      list.push(classNames?.title);
    }
    return list.join(" ");
  }, [classNames]);

  const foldClassName = useMemo<string>(() => {
    const list: string[] = [styles.fold];
    if (classNames?.fold != null) {
      list.push(classNames?.fold);
    }
    return list.join(" ");
  }, [classNames]);

  const bodyClassName = useMemo<string>(() => {
    const list: string[] = [styles.body];
    if (classNames?.body != null) {
      list.push(classNames?.body);
    }
    return list.join(" ");
  }, [classNames]);

  return (
    <div className={rootClassName}>
      <div
        className={headerClassName}
        role="button"
        onClick={() => {
          console.info("点击折叠面板标题栏");
          setCollapsed(!collapsed);
        }}
      >
        <h3 className={titleClassName}>{title}</h3>
        <span className={foldClassName}>▾</span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
};
