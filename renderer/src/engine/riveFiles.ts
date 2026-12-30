/** Any .riv file dropped in assets/rigs/ is picked up when the bundle is built. */
declare const require: {
  context: (dir: string, deep: boolean, match: RegExp) => { (key: string): string; keys: () => string[] };
};

export interface RiveFile {
  name: string;
  url: string;
}

export const findRiveFiles = (): RiveFile[] => {
  const files = require.context("../../../assets/rigs", false, /\.riv$/);
  return files.keys().sort().map((key) => ({ name: key.replace(/^\.\//, ""), url: files(key) }));
};
