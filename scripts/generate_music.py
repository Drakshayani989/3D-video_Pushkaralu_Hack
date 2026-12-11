import math
import struct
import wave
import numpy as np

SAMPLE_RATE = 44100
DURATION = 78.0
N_SAMPLES = int(SAMPLE_RATE * DURATION)

# Uplifting serene chord progression in D Major (Dmaj7 -> A6 -> Bm7 -> Gmaj7)
CHORDS = [
    [293.66, 369.99, 440.00, 554.37],  # Dmaj7 (D4, F#4, A4, C#5)
    [220.00, 329.63, 440.00, 554.37],  # A (A3, E4, A4, C#5)
    [246.94, 369.99, 440.00, 587.33],  # Bm7 (B3, F#4, A4, D5)
    [196.00, 293.66, 369.99, 493.88],  # Gmaj7 (G3, D4, F#4, B4)
]
BASS_NOTES = [146.83, 110.00, 123.47, 98.00]  # D3, A2, B2, G2
ARP_SCALE = [587.33, 659.25, 739.99, 880.00, 1108.73, 880.00, 739.99, 659.25]


def generate(out_path: str):
    t = np.linspace(0, DURATION, N_SAMPLES, endpoint=False, dtype=np.float64)
    left = np.zeros(N_SAMPLES, dtype=np.float64)
    right = np.zeros(N_SAMPLES, dtype=np.float64)

    chord_len = 4.0
    num_chords = int(math.ceil(DURATION / chord_len))

    # 1. Warm atmospheric pad + sub-bass
    for i in range(num_chords):
        start_s = int(i * chord_len * SAMPLE_RATE)
        end_s = min(N_SAMPLES, int((i + 1) * chord_len * SAMPLE_RATE))
        if start_s >= N_SAMPLES:
            break
        seg_t = t[start_s:end_s] - i * chord_len
        seg_len = end_s - start_s

        # Smooth cosine crossfade envelope per 4s bar
        fade_samples = min(int(0.8 * SAMPLE_RATE), seg_len // 3)
        env = np.ones(seg_len, dtype=np.float64)
        if fade_samples > 0:
            env[:fade_samples] = 0.5 * (1 - np.cos(np.pi * np.arange(fade_samples) / fade_samples))
            env[-fade_samples:] = 0.5 * (1 + np.cos(np.pi * np.arange(fade_samples) / fade_samples))

        chord = CHORDS[i % len(CHORDS)]
        pad_l = np.zeros(seg_len, dtype=np.float64)
        pad_r = np.zeros(seg_len, dtype=np.float64)

        for idx, freq in enumerate(chord):
            # Subtle stereo detune for lushness
            w1 = np.sin(2 * np.pi * (freq * 0.9985) * seg_t)
            w2 = np.sin(2 * np.pi * (freq * 1.0015) * seg_t)
            harmonic = 0.14 * np.sin(2 * np.pi * (freq * 2.0) * seg_t)
            pan = 0.35 + 0.3 * (idx / max(1, len(chord) - 1))
            pad_l += (w1 + harmonic) * (1 - pan * 0.4)
            pad_r += (w2 + harmonic) * (0.6 + pan * 0.4)

        bass_freq = BASS_NOTES[i % len(BASS_NOTES)]
        bass = 0.42 * np.sin(2 * np.pi * bass_freq * seg_t)

        left[start_s:end_s] += (pad_l * 0.11 + bass * 0.25) * env
        right[start_s:end_s] += (pad_r * 0.11 + bass * 0.25) * env

    # 2. Gentle kalimba / soft pluck arpeggio every 0.5s
    step_dur = 0.5
    num_steps = int(DURATION / step_dur)
    for step in range(num_steps):
        # Leave subtle breathing space at the end of every 8-step phrase
        if step % 8 == 7:
            continue
        start_s = int(step * step_dur * SAMPLE_RATE)
        pluck_len = min(N_SAMPLES - start_s, int(1.4 * SAMPLE_RATE))
        if pluck_len <= 0:
            break
        pt = np.arange(pluck_len, dtype=np.float64) / SAMPLE_RATE
        freq = ARP_SCALE[(step + (step // 8) * 2) % len(ARP_SCALE)]
        pluck_env = (1 - np.exp(-pt / 0.008)) * np.exp(-pt / 0.38)
        tone = (
            np.sin(2 * np.pi * freq * pt)
            + 0.22 * np.sin(2 * np.pi * freq * 2.0 * pt) * np.exp(-pt / 0.12)
        ) * pluck_env

        pan = 0.5 + 0.28 * math.sin(step * 0.9)
        left[start_s : start_s + pluck_len] += tone * 0.13 * (1 - pan * 0.5)
        right[start_s : start_s + pluck_len] += tone * 0.13 * (0.5 + pan * 0.5)

    # 3. Master gentle fade in (2.0s) and fade out (3.5s)
    fi = int(2.0 * SAMPLE_RATE)
    fo = int(3.5 * SAMPLE_RATE)
    master_env = np.ones(N_SAMPLES, dtype=np.float64)
    master_env[:fi] = np.linspace(0.0, 1.0, fi)
    master_env[-fo:] = np.linspace(1.0, 0.0, fo)

    left = np.tanh(left * master_env * 0.9) * 0.55
    right = np.tanh(right * master_env * 0.9) * 0.55

    stereo = np.empty((N_SAMPLES, 2), dtype=np.int16)
    stereo[:, 0] = np.clip(left * 32767, -32767, 32767).astype(np.int16)
    stereo[:, 1] = np.clip(right * 32767, -32767, 32767).astype(np.int16)

    with wave.open(out_path, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(stereo.tobytes())

    print(f"Generated {out_path} ({DURATION}s, stereo {SAMPLE_RATE}Hz)")


if __name__ == '__main__':
    import os
    os.makedirs('output', exist_ok=True)
    generate('output/soundtrack.wav')
