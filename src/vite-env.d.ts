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
