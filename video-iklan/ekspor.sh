#!/usr/bin/env bash
# Mengekspor iklan 30 detik. Dipotong tiga bagian supaya ringan di memori dan bisa diulang per bagian.
# Jalankan dari folder video-iklan: bash ekspor.sh
set -e
mkdir -p out
i=0
for r in 0-599 600-1199 1200-1799; do i=$((i + 1)); npx remotion render Iklan "out/b$i.mp4" --frames="$r" --muted --concurrency=4 --codec=h264 --crf=16; done
npx remotion render Iklan out/suara.wav --codec=wav --concurrency=4
# naikkan kenyaringan ke sekitar -15 LUFS, puncak ditahan di bawah -1 dB
ffmpeg -loglevel error -y -i out/suara.wav -af "volume=7.5dB,alimiter=limit=0.82:attack=2:release=60:level=disabled,aresample=48000" out/suara-akhir.wav
printf "file 'b1.mp4'\nfile 'b2.mp4'\nfile 'b3.mp4'\n" > out/daftar.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i out/daftar.txt -i out/suara-akhir.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t 30 -movflags +faststart out/daily-tracker-iklan-9x16.mp4
rm out/b?.mp4 out/daftar.txt out/suara.wav out/suara-akhir.wav
python -X utf8 ambil/cek_suara.py out/daily-tracker-iklan-9x16.mp4
