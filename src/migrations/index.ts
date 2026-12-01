import * as migration_20261201_022125_init from './20261201_022125_init';

export const migrations = [
  {
    up: migration_20261201_022125_init.up,
    down: migration_20261201_022125_init.down,
    name: '20261201_022125_init'
  },
];
