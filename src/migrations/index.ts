import * as migration_20260921_172104_initial from './20260921_172104_initial';
import * as migration_20261204_161840_project_editor from './20261204_161840_project_editor';
import * as migration_20261212_100800_project_catalog from './20261212_100800_project_catalog';

export const migrations = [
  {
    up: migration_20260921_172104_initial.up,
    down: migration_20260921_172104_initial.down,
    name: '20260921_172104_initial',
  },
  {
    up: migration_20261204_161840_project_editor.up,
    down: migration_20261204_161840_project_editor.down,
    name: '20261204_161840_project_editor',
  },
  {
    up: migration_20261212_100800_project_catalog.up,
    down: migration_20261212_100800_project_catalog.down,
    name: '20261212_100800_project_catalog'
  },
];
