import * as migration_20260614_151841_initial from './20260614_151841_initial';
import * as migration_20260614_152028_initial from './20260614_152028_initial';

export const migrations = [
  {
    up: migration_20260614_151841_initial.up,
    down: migration_20260614_151841_initial.down,
    name: '20260614_151841_initial',
  },
  {
    up: migration_20260614_152028_initial.up,
    down: migration_20260614_152028_initial.down,
    name: '20260614_152028_initial'
  },
];
