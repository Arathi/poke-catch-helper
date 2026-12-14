export type TeamIndex = 0 | 1 | 2 | 3 | 4;
export type PokemonList = Array<Pokemon | number>;

export type Team = {
  index: TeamIndex;
  active: boolean;
  empty: boolean;
  level: number;
  pokemons: PokemonList;
};

export type Pokemon = {
  /**
   * 编号
   */
  id: number;

  /**
   * 是否为异色
   */
  shiny: boolean;

  /**
   * 贴图
   */
  texture: string;
};
