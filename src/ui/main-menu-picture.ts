/**
 * The picture behind the main menu, made a texture of its own at the boot: its key, its file under
 * the assets folder, how many pixels wide and tall it is, and how many units of the design one of its
 * pixels is drawn across, its middle on the design's middle.
 */
export const MAIN_MENU_PICTURE = {
  key: 'main-menu-picture',
  file: 'store/main-menu/picture.jpg',
  width: 3440,
  height: 1600,
  unitsPerPixel: 0.5,
} as const;
