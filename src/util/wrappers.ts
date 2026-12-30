import {
  brotliCompressSync,
  type BrotliOptions,
  deflateSync,
  gzipSync,
  type InputType,
  type ZlibOptions,
} from 'node:zlib';
import { SUPPORTED_ENCODINGS } from './constants.js';
import type { Compressor } from './types.js';

const COMPRESSIONS: Record<
  (typeof SUPPORTED_ENCODINGS)[number],
  (input: InputType, options?: BrotliOptions | ZlibOptions) => Buffer<ArrayBuffer>
> = {
  br: brotliCompressSync,
  gzip: gzipSync,
  deflate: deflateSync,
} as const;

const wrapper = async (
  input: ReadableStream<Uint8Array> | null,
  algorithm: keyof typeof COMPRESSIONS,
): Promise<Buffer<ArrayBuffer> | null> => {
  // read the whole body, not just its first chunk
  const data = input ? await new Response(input).arrayBuffer() : null;

  return data?.byteLength ? COMPRESSIONS[algorithm](data) : null;
};

export const brotliWrapper: Compressor = async (
  input: ReadableStream<Uint8Array> | null,
): Promise<Buffer<ArrayBuffer> | null> => wrapper(input, 'br');

export const deflateWrapper: Compressor = async (
  input: ReadableStream<Uint8Array> | null,
): Promise<Buffer<ArrayBuffer> | null> => wrapper(input, 'deflate');

export const gzipWrapper: Compressor = async (
  input: ReadableStream<Uint8Array> | null,
): Promise<Buffer<ArrayBuffer> | null> => wrapper(input, 'gzip');
