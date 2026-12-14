export type Trigger = {
  conditions: Condition[];
  actions: Action[];
};

export type Condition = () => boolean;

export type Action = () => void;
