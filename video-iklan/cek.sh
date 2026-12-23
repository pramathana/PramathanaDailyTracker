#!/usr/bin/env bash
# cek.sh <nama lembar> <daftar frame>: mengekspor beberapa frame Iklan lalu menyusunnya jadi satu gambar
export TEMP="D:/DAILY TRACKER/.superpowers/tmp" TMP="D:/DAILY TRACKER/.superpowers/tmp"
rm -rf "out/$1"; npx remotion render Iklan "out/$1" --frames="$2" --image-format=png --muted 2>&1 | grep -iE "error|warn|at " | head
python -X utf8 -c "
import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob('out/$1/*.png'));n=8;W,H=270,480
o=Image.new('RGB',(n*(W+8),((len(fs)+n-1)//n)*(H+8)),'white')
for k,f in enumerate(fs):
  i=Image.open(f).convert('RGB').resize((W,H));ImageDraw.Draw(i).text((6,4),f[-8:-4],fill='red');o.paste(i,((k%n)*(W+8),(k//n)*(H+8)))
o.save('../.superpowers/shots/$1.png');print(len(fs))"
