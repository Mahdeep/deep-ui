import {gzipSync, brotliCompressSync, constants} from 'node:zlib';

// Compression of each individual file, including its license banner.
export function measure(content) {
  return {raw: Buffer.byteLength(content), gzip: gzipSync(content).length,
    brotli: brotliCompressSync(content, {params: {[constants.BROTLI_PARAM_QUALITY]: 11}}).length};
}
export function performanceTable(report) {
  const rows = Object.entries(report).filter(([file]) => /\.min\.(css|js)$/.test(file));
  return ['| Asset | Raw (unminified) | Minified | Gzip (minified) | Brotli (minified) |',
    '|---|---:|---:|---:|---:|',
    ...rows.map(([file, size]) => `| ${file} | ${report[file.replace('.min.', '.')].raw} | ${size.raw} | ${size.gzip} | ${size.brotli} |`)].join('\n');
}
