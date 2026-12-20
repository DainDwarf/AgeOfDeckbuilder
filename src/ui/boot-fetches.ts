/** The address the game asks a file under the assets folder at. */
export type AssetAt = (file: string) => string;

/** How much of what the boot fetches has been asked for, and how much of it has arrived. */
export type Arrivals = { readonly asked: number; readonly arrived: number };

/**
 * The share of the boot arrived, out of one: by bytes where the build sized every file asked, by
 * files where no build did; never past full, and never short of the share `shown`.
 */
export function shareArrived(files: Arrivals, bytes: Arrivals | undefined, shown: number): number {
  const { asked, arrived } = bytes ?? files;
  return Math.min(1, Math.max(shown, arrived / asked));
}

/** How the boot fetches the files it awaits under the assets folder, each counted as it arrives. */
export type BootFetches = {
  /**
   * The file's body fetched whole, its bytes counted as they arrive: nothing where the answer holds
   * no file, and a file that cannot be fetched rejects. A file the game does not name, or the build
   * did not size, throws as it is asked, before any promise.
   */
  body(file: string): Promise<Blob | undefined>;
  /**
   * A file the browser loads by itself through `loading`, counted whole as it ends, however it ends.
   * A file the game does not name, or the build did not size, throws as it is asked, before any
   * promise.
   */
  ending<Loaded>(file: string, loading: (address: string) => Promise<Loaded>): Promise<Loaded>;
};

/**
 * The boot's fetches at the addresses `at` gives, the share arrived handed to `reads` at each arrival:
 * by the bytes `sizes` gives each file, by its path from the assets folder, or by files where it gives
 * none. A file it does not size is refused.
 */
export function bootFetches(
  at: AssetAt,
  sizes: Readonly<Record<string, number>> | undefined,
  reads: (share: number) => void,
): BootFetches {
  let files: Arrivals = { asked: 0, arrived: 0 };
  let bytes: Arrivals | undefined = sizes === undefined ? undefined : { asked: 0, arrived: 0 };
  let shown = 0;
  const sizeOf = (file: string): number => {
    if (sizes === undefined) return 0;
    if (!Object.hasOwn(sizes, file)) throw new Error(`the build sized no file ${file}`);
    return sizes[file];
  };
  const asked = (file: string): string => {
    const address = at(file);
    files = { ...files, asked: files.asked + 1 };
    if (bytes !== undefined) bytes = { ...bytes, asked: bytes.asked + sizeOf(file) };
    return address;
  };
  const arrived = (fileEnded: number, bytesIn: number): void => {
    files = { ...files, arrived: files.arrived + fileEnded };
    if (bytes !== undefined) bytes = { ...bytes, arrived: bytes.arrived + bytesIn };
    shown = shareArrived(files, bytes, shown);
    reads(shown);
  };
  return {
    body: (file) =>
      bodyAt(asked(file), (bytesIn) => arrived(0, bytesIn)).finally(() => arrived(1, 0)),
    ending: (file, loading) => loading(asked(file)).finally(() => arrived(1, sizeOf(file))),
  };
}

/** The body at the address read chunk by chunk, each chunk's bytes handed to `took` as it arrives. */
async function bodyAt(address: string, took: (bytes: number) => void): Promise<Blob | undefined> {
  const response = await fetch(address);
  if (!response.ok) return undefined;
  if (response.body === null) throw new Error(`the file at ${address} answered no body`);
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  for (let read = await reader.read(); !read.done; read = await reader.read()) {
    chunks.push(read.value);
    took(read.value.byteLength);
  }
  return new Blob(chunks, { type: response.headers.get('Content-Type') ?? '' });
}
