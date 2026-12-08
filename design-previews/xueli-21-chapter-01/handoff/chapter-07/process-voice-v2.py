"""Rebuild six localized clips from retained original MP3s; never regenerate speech."""
import hashlib
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from scipy import signal
from scipy.io import wavfile

BASE = Path(__file__).resolve().parents[2]
HANDOFF = BASE / 'handoff/chapter-07'
EFFECT = HANDOFF / 'voice-processing-v2.ffmpeg.txt'
RATE = 24000
BURSTS = [(0.4, .22, .82), (2.0, .25, .7), (4.02, .31, .94),
          (5.9, .18, .66), (7.72, .27, .86), (9.15, .31, .88)]
ROLES = [('stephen_vitie_voice', 'voice-source.json', 'first-vitie-search'),
         ('stephen_vitie_second', 'second-voice-source.json', 'after-metal-reading'),
         ('stephen_vitie_invitation', 'invitation-voice-source.json', 'final-invitation')]


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def probe(file):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                                         'format=duration', '-of', 'csv=p=0', str(file)]))


def distant_shriek():
    """A nonverbal procedural shriek, with no sampled person or new dialogue."""
    t = np.arange(round(2.25 * RATE)) / RATE
    rng = np.random.default_rng(4137)
    f0 = 355 + 285 * np.sin(np.pi * t / 2.25) ** .6
    f0 += 21 * np.sin(2 * np.pi * 7.4 * t) + 9 * np.sin(2 * np.pi * 19 * t)
    phase = 2 * np.pi * np.cumsum(f0) / RATE
    voice = np.zeros_like(t)
    for harmonic in range(1, 20):
        frequency = harmonic * f0
        formants = (.5 * np.exp(-((frequency - 810) / 260) ** 2)
                    + .8 * np.exp(-((frequency - 1540) / 360) ** 2)
                    + .32 * np.exp(-((frequency - 2680) / 420) ** 2))
        voice += np.sin(harmonic * phase) * (formants + .035) / harmonic ** .7
    breath = signal.sosfilt(signal.butter(3, [650, 3900], btype='bandpass', fs=RATE, output='sos'), rng.normal(size=len(t)))
    voice = .8 * voice + .16 * breath
    envelope = np.minimum(t / .3, 1) * np.minimum((2.25 - t) / .5, 1)
    voice *= np.maximum(envelope, 0) ** 1.6 * (.75 + .25 * np.sin(2 * np.pi * 8.8 * t))
    for seconds, level in [(.083, .28), (.19, .17), (.34, .09)]:
        delay = round(seconds * RATE)
        voice[delay:] += level * voice[:-delay]
    voice = signal.sosfilt(signal.butter(3, [380, 3100], btype='bandpass', fs=RATE, output='sos'), voice)
    return voice / max(np.max(np.abs(voice)), 1e-6)


def background(duration, shriek):
    t = np.arange(math.ceil(duration * RATE)) / RATE
    rng = np.random.default_rng(1847)
    gate = np.zeros_like(t)
    windows = []
    for cycle in range(math.ceil(duration / 9.84)):
        for start, width, gain in BURSTS:
            start = round(start + cycle * 9.84, 3)
            if start + width > duration - .035:
                continue
            selected = (t >= start) & (t <= start + width)
            gate[selected] += gain * np.sin(np.pi * (t[selected] - start) / width) ** 2
            windows.append([start, width, gain])
    hiss = signal.sosfilt(signal.butter(3, [700, 5500], btype='bandpass', fs=RATE, output='sos'), rng.normal(size=len(t)))
    audio = hiss * (.006 + .053 * gate) + .012 * gate * np.sin(2 * np.pi * 91 * t)
    scream_windows = []
    for start in np.arange(3.2, duration, 10.8):
        if start + 2.25 > duration - .08:
            continue
        offset = round(start * RATE)
        audio[offset:offset + len(shriek)] += .115 * shriek[:len(audio) - offset]
        scream_windows.append([round(float(start), 3), 2.25])
    audio *= np.minimum(t / .04, 1) * np.maximum(0, np.minimum((duration - t) / .08, 1))
    return audio.astype(np.float32), windows, scream_windows


def main():
    heavy = EFFECT.read_text().strip()
    shriek = distant_shriek()
    wavfile.write(HANDOFF / 'distant-shriek-v2.wav', RATE, shriek.astype(np.float32))
    files = []
    with tempfile.TemporaryDirectory(prefix='snowley-voice-v2-', dir='/tmp') as tmp:
        tmp = Path(tmp)
        for stem, metadata, event in ROLES:
            for lang in ['zh', 'en']:
                meta_file = HANDOFF / (metadata if lang == 'zh' else metadata.replace('.json', '.en.json'))
                meta = json.loads(meta_file.read_text())
                source = BASE / meta['original']['file']
                assert sha(source) == meta['original']['sha256']
                target = BASE / meta['file']
                if lang == 'zh':
                    previous = HANDOFF / (stem + '.synthetic-static-v1.mp3')
                    if not previous.exists():
                        assert sha(target) == meta['sha256']
                        shutil.copyfile(target, previous)
                    meta['previousSyntheticVersion'] = {'file': str(previous.relative_to(BASE)), 'sha256': sha(previous), 'bytes': previous.stat().st_size}
                duration = probe(source)
                bed, windows, screams = background(duration, shriek)
                bed_file = tmp / 'background.wav'
                wavfile.write(bed_file, RATE, bed)
                processed = tmp / 'speech.wav'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(source), '-filter_complex', heavy,
                                '-map', '[out]', '-t', str(duration), '-c:a', 'pcm_f32le', str(processed)], check=True)
                mix = '[0:a][1:a]amix=inputs=2:duration=first:normalize=0,highpass=f=85,lowpass=f=5000,loudnorm=I=-17:TP=-1.8:LRA=6,alimiter=limit=0.84:level=0,afade=t=in:d=0.018,areverse,afade=t=in:d=0.05,areverse,aresample=24000[out]'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(processed), '-i', str(bed_file),
                                '-filter_complex', mix, '-map', '[out]', '-t', str(duration), '-c:a', 'libmp3lame',
                                '-b:a', '64k', '-ar', str(RATE), '-ac', '1', str(target)], check=True)
                new_duration = probe(target)
                assert abs(new_duration - duration) < .2
                pcm = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(target), '-f', 'f32le', '-']), dtype='<f4')
                peak = float(np.max(np.abs(pcm)))
                assert np.isfinite(pcm).all() and peak <= .99 and float(np.sqrt(np.mean(pcm ** 2))) > .025
                meta.update({'language': lang, 'event': event, 'bytes': target.stat().st_size,
                             'durationSeconds': new_duration, 'sha256': sha(target), 'modified': True,
                             'processing': {'effectVersion': 2, 'effect': 'Muffled synthetic speech, reduced clarity, buzzing static and distant procedural shrieks',
                                            'heavyFilter': heavy, 'mixFilter': mix, 'staticBurstWindows': windows,
                                            'staticCycleSeconds': 9.84, 'screamWindows': screams,
                                            'screamSource': 'handoff/chapter-07/distant-shriek-v2.wav',
                                            'screamSourceSHA256': sha(HANDOFF / 'distant-shriek-v2.wav'),
                                            'screamSourceKind': 'Original procedural nonverbal sound effect; no sampled person or dialogue',
                                            'peakAfterDecode': peak, 'playbackRate': 1, 'tempo': 1,
                                            'pitchChanged': True, 'dialogueChanged': False, 'dialogueRegenerated': False},
                             'approval': 'Author requests localized English recordings, matching stronger blurred electronic effects for all six voices, and distant screams in the background.'})
                if lang == 'en':
                    meta.pop('contentCheck', None)  # Rough ASR is not an approved transcript.
                    meta['source'] = 'Author-supplied English MP3; full original retained byte-for-byte'
                files.append((meta_file, meta))
                print(lang, event, new_duration, peak, flush=True)
        first_sha = files[0][1]['sha256']
        for file, meta in files:
            meta['processing']['referenceFile'] = 'audio/voice/stephen_vitie_voice.mp3'
            meta['processing']['referenceSHA256'] = first_sha
            file.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
