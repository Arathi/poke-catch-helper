export type TeamIndex = 0 | 1 | 2 | 3 | 4;

export type Team = {
  index: TeamIndex;
  active: boolean;
  empty: boolean;
  level: number;
  pokemons: number[];
};
