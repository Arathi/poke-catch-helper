import { ButtonHTMLAttributes } from "preact";
import { FC, useMemo } from "preact/compat";

type OmitAttributes = "className" | "disabled";
type Props = Omit<ButtonHTMLAttributes, OmitAttributes> & {
  className?: string;
  disabled?: boolean;
};

export const Button: FC<Props> = ({ className, disabled, ...props }) => {
  const mergedClassName = useMemo(() => {
    const classNames: string[] = ["btn"];
    if (className != null) {
      classNames.push(className);
    }
    return classNames.join(" ");
  }, [className]);

  return <button className={mergedClassName} disabled={disabled} {...props} />;
};
