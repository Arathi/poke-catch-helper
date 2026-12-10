export type Timeline = {
  //
};

export type NodeType = "wild" | "fight" | "heal" | "misc" | "gym";
export type NodeStatus = "current" | "done";

export type TimelineNode = {
  step: number;
  title: string;
  type?: NodeType;
  status?: NodeStatus;
};
