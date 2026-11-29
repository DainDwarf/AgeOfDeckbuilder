import { runBody } from './vite-boot.ts';

await runBody<typeof import('./menu-picture-body')>(
  '/tools/menu-picture-body.ts',
  ({ menuPicture }) => menuPicture(process.argv.slice(2)),
);
