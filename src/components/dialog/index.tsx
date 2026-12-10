import { ComponentChildren, DialogHTMLAttributes, Ref } from "preact";
import { FC, useEffect, useMemo } from "preact/compat";
import styles from "./index.module.scss";
import { Button } from "../button";
import { useRef } from "preact/hooks";

type OmitAttributes = "className";
type Props = Omit<DialogHTMLAttributes, OmitAttributes> & {
  ref?: Ref<HTMLDialogElement>;
  title?: ComponentChildren;
  className?: string;
  classNames?: {
    root?: string;
    header?: string;
    title?: string;
    close?: string;
    body?: string;
  };
};

export const Dialog: FC<Props> = ({
  ref,
  title,
  className,
  classNames,
  children,
  ...props
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    updateRef(ref, dialogRef.current);
    return () => {
      updateRef(ref, null);
    };
  }, [ref]);

  function updateRef(
    ref: Ref<HTMLDialogElement> | undefined,
    dialog: HTMLDialogElement | null,
  ) {
    if (!ref) return;
    if (typeof ref === "function") {
      ref(dialog);
    } else {
      ref.current = dialog;
    }
  }

  const rootClassName = useMemo(() => {
    const list: string[] = [styles.dialog];
    if (className != null) {
      list.push(className);
    }
    if (classNames?.root != null) {
      list.push(classNames?.root);
    }
    return list.join(" ");
  }, [classNames, className]);

  const headerClassName = useMemo(() => {
    const list: string[] = [styles.header];
    if (classNames?.body != null) {
      list.push(classNames?.body);
    }
    return list.join(" ");
  }, [classNames]);

  const titleClassName = useMemo(() => {
    const list: string[] = [styles.title];
    if (classNames?.title != null) {
      list.push(classNames?.title);
    }
    return list.join(" ");
  }, [classNames]);

  const closeClassName = useMemo(() => {
    const list: string[] = [styles.close];
    if (classNames?.title != null) {
      list.push(classNames?.title);
    }
    return list.join(" ");
  }, [classNames]);

  const bodyClassName = useMemo(() => {
    const list: string[] = [styles.body];
    if (classNames?.body != null) {
      list.push(classNames?.body);
    }
    return list.join(" ");
  }, [classNames]);

  const closeButton = (
    <Button
      className="danger"
      onClick={() => {
        dialogRef.current?.close();
      }}
    >
      x
    </Button>
  );

  return (
    <dialog ref={dialogRef} className={rootClassName} {...props}>
      <div className={headerClassName}>
        <div className={titleClassName}>{title}</div>
        <div className={closeClassName}>{closeButton}</div>
      </div>
      <div className={bodyClassName}>{children}</div>
    </dialog>
  );
};
