const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));
const nextPowerOfTwo = (value) => {
  let size = 1;
  while (size < value) size <<= 1;
  return size;
};

function fft(real, imaginary) {
  const size = real.length;
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imaginary[i], imaginary[j]] = [imaginary[j], imaginary[i]];
    }
  }
  for (let length = 2; length <= size; length <<= 1) {
    const angle = (-2 * Math.PI) / length;
    const stepReal = Math.cos(angle), stepImaginary = Math.sin(angle);
    for (let offset = 0; offset < size; offset += length) {
      let twiddleReal = 1, twiddleImaginary = 0;
      for (let index = 0; index < length / 2; index++) {
        const even = offset + index, odd = even + length / 2;
        const oddReal = real[odd] * twiddleReal - imaginary[odd] * twiddleImaginary;
        const oddImaginary = real[odd] * twiddleImaginary + imaginary[odd] * twiddleReal;
        const evenReal = real[even], evenImaginary = imaginary[even];
        real[even] = evenReal + oddReal;
        imaginary[even] = evenImaginary + oddImaginary;
        real[odd] = evenReal - oddReal;
        imaginary[odd] = evenImaginary - oddImaginary;
        const nextReal = twiddleReal * stepReal - twiddleImaginary * stepImaginary;
        twiddleImaginary = twiddleReal * stepImaginary + twiddleImaginary * stepReal;
        twiddleReal = nextReal;
      }
    }
  }
}

export function analyzePcmWindow(samples, sampleRate = 22050, timeSeconds = 0) {
  if (!(samples instanceof Float32Array) || samples.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new Error("Audio analysis requires a non-empty Float32Array and a valid sample rate.");
  }
  const size = nextPowerOfTwo(samples.length);
  const real = new Float64Array(size), imaginary = new Float64Array(size);
  let squareSum = 0, peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const sample = Number.isFinite(samples[i]) ? samples[i] : 0;
    squareSum += sample * sample;
    peak = Math.max(peak, Math.abs(sample));
    const window = samples.length <= 1 ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (samples.length - 1));
    real[i] = sample * window;
  }
  const rawRms = Math.sqrt(squareSum / samples.length);
  if (rawRms < 1e-8) return { timeSeconds, rms: 0, low: 0, mid: 0, high: 0, transient: 0 };
  fft(real, imaginary);
  let lowEnergy = 0, midEnergy = 0, highEnergy = 0;
  for (let bin = 1; bin < size / 2; bin++) {
    const frequency = (bin * sampleRate) / size;
    const energy = real[bin] * real[bin] + imaginary[bin] * imaginary[bin];
    if (frequency >= 40 && frequency < 250) lowEnergy += energy;
    else if (frequency >= 250 && frequency < 2000) midEnergy += energy;
    else if (frequency >= 2000 && frequency <= 8000) highEnergy += energy;
  }
  const total = lowEnergy + midEnergy + highEnergy;
  const transient = clamp((peak / (rawRms + 1e-6) - 1) / 5);
  return {
    timeSeconds,
    rms: clamp(rawRms * 2.2),
    low: total > 0 ? lowEnergy / total : 0,
    mid: total > 0 ? midEnergy / total : 0,
    high: total > 0 ? highEnergy / total : 0,
    transient,
  };
}

export function buildAnalysisTimeline(samples, sampleRate = 22050, windowSize = 4096) {
  if (!(samples instanceof Float32Array) || !samples.length || !Number.isInteger(windowSize) || windowSize < 256) {
    throw new Error("A non-empty Float32Array and a window size of at least 256 are required.");
  }
  const points = [];
  for (let offset = 0; offset < samples.length; offset += windowSize) {
    const frame = new Float32Array(Math.min(windowSize, nextPowerOfTwo(Math.min(windowSize, samples.length - offset))));
    frame.set(samples.subarray(offset, offset + frame.length));
    points.push(analyzePcmWindow(frame, sampleRate, offset / sampleRate));
  }
  return points;
}
