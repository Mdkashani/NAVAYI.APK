#!/usr/bin/env node
import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { analyzePcmWindow } from "../lib/audio-analysis.mjs";

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath) {
  process.stderr.write("Usage: pnpm audio:analyze <input-audio-file> [output-json-file]\n");
  process.exit(2);
}

const sampleRate = 22050;
const frameSize = 4096;
const frameBytes = frameSize * 4;
const child = spawn("ffmpeg", ["-v", "error", "-i", inputPath, "-f", "f32le", "-ac", "1", "-ar", String(sampleRate), "pipe:1"], { stdio: ["ignore", "pipe", "pipe"] });
let stderr = "";
child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
const closePromise = new Promise((resolve, reject) => {
  child.once("error", reject);
  child.once("close", (code) => code === 0 ? resolve(undefined) : reject(new Error(stderr || `ffmpeg exited with code ${code}`)));
});

const points = [];
let carry = Buffer.alloc(0);
let sampleOffset = 0;
const analyzeBuffer = (buffer) => {
  const count = Math.min(frameSize, Math.floor(buffer.length / 4));
  const frame = new Float32Array(frameSize);
  for (let index = 0; index < count; index++) frame[index] = buffer.readFloatLE(index * 4);
  points.push(analyzePcmWindow(frame, sampleRate, sampleOffset / sampleRate));
  sampleOffset += frameSize;
};

for await (const chunk of child.stdout) {
  carry = carry.length ? Buffer.concat([carry, chunk]) : Buffer.from(chunk);
  while (carry.length >= frameBytes) {
    analyzeBuffer(carry.subarray(0, frameBytes));
    carry = Buffer.from(carry.subarray(frameBytes));
  }
}
if (carry.length >= 4) analyzeBuffer(carry);
await closePromise;
if (!points.length) throw new Error("No decodable audio samples were found.");

let output = points;
if (output.length > 10000) {
  const stride = Math.ceil(output.length / 10000);
  output = output.filter((_, index) => index % stride === 0);
  const last = points[points.length - 1];
  if (output[output.length - 1] !== last) output.push(last);
}
const json = JSON.stringify(output);
if (outputPath) await writeFile(outputPath, json + "\n", "utf8");
else process.stdout.write(json + "\n");
process.stderr.write(`Generated ${output.length} analysis points from ${inputPath}.\n`);
