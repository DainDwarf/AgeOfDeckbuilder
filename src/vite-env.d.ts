/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The version the build was made at, as `tools/version.ts` reads it. */
  readonly BUILD_VERSION: string;
  /** The licences' page's file, beside the game's own page wherever it is served. */
  readonly LICENCES_PAGE: string;
}

/** The packs' licence record, served by the `licences` plugin of `vite.config.ts`. */
declare module 'virtual:licence-record' {
  const record: string;
  export default record;
}

/**
 * What the build painted ahead, written by the `paintedAhead` plugin of `vite.config.ts`, and nothing
 * on the dev server, which paints at boot.
 */
declare module 'virtual:painted-ahead' {
  const painted: import('./ui/sheet').PaintedAhead | undefined;
  export default painted;
}

/**
 * How many bytes each file the build holds under the assets folder is, by its path from there, written
 * by the `paintedAhead` plugin of `vite.config.ts`; nothing on the dev server, where no build sized them.
 */
declare module 'virtual:file-sizes' {
  const sizes: Readonly<Record<string, number>> | undefined;
  export default sizes;
}
