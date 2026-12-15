declare module 'html-minifier-terser' {
  export interface MinifyOptions {
    [key: string]: unknown;
  }

  export function minify(html: string, options?: MinifyOptions): Promise<string>;

  const htmlMinifierTerser: {
    minify: typeof minify;
  };

  export default htmlMinifierTerser;
}
