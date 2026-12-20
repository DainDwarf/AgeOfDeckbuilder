/** A file of a bundle: its path from the bundle's root, and how many bytes it weighs. */
export type BundledFile = { readonly path: string; readonly bytes: number };

const MB = 1_000_000;

/** A count as itch's page writes one. */
function counted(count: number): string {
  return count.toLocaleString('en-US');
}

/** A weight in megabytes to a tenth, rounded up, so a weight past a limit never reads as at it. */
function megabytes(bytes: number): string {
  return (Math.ceil((bytes / MB) * 10) / 10).toFixed(1);
}

/**
 * Each of itch's limits for a browser game the bundle passes, one line to each: its files, its weight,
 * each file's weight and each path's length; none for a bundle at or under every limit.
 */
export function limitsPassed(bundle: readonly BundledFile[]): string[] {
  const passed: string[] = [];
  if (bundle.length > 1000) {
    passed.push(`the build holds ${counted(bundle.length)} files, itch takes 1,000`);
  }
  const weight = bundle.reduce((sum, { bytes }) => sum + bytes, 0);
  if (weight > 500 * MB) passed.push(`the build weighs ${megabytes(weight)} MB, itch takes 500`);
  for (const { path, bytes } of bundle) {
    if (bytes > 200 * MB)
      passed.push(`${path} weighs ${megabytes(bytes)} MB, itch takes 200 a file`);
  }
  for (const { path } of bundle) {
    if (path.length > 240) {
      passed.push(`${path} is ${counted(path.length)} characters long, itch takes 240`);
    }
  }
  return passed;
}
