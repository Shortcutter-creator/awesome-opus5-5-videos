import json, subprocess, array, math, sys
from pathlib import Path
G=Path(sys.argv[1]); SRC=G/"klaenge_src"
GR={"accents":"Glanz & Sting","blips":"Pop & Erscheinen","buttons":"Klick & Tick","chimes":"Töne & Glocken","clicks-short":"Klick & Tick","clicks":"Klick & Tick","dings":"Töne & Glocken","foley":"Tippen & Klopfen","glitch":"Glitch & Digital","hits":"Einschlag & Hit","impacts":"Einschlag & Hit","keys":"Tastatur","knocks":"Tippen & Klopfen","m-series-long":"Töne & Glocken","m-series":"Töne & Glocken","micro":"Klick & Tick","misc":"Fall & Bass","mouse":"Klick & Tick","numbered":"Pop & Erscheinen","pops":"Pop & Erscheinen","risers":"Riser & Spannung","rolls":"Zip & Bewegung","shutter":"Kamera","surface-taps":"Tippen & Klopfen","sweeps":"Whoosh & Wischer","swipes":"Whoosh & Wischer","swishes":"Whoosh & Wischer","switches":"Klick & Tick","taps":"Tippen & Klopfen","ticks-short":"Klick & Tick","ticks":"Klick & Tick","typing":"Tastatur","whooshes":"Whoosh & Wischer"}
out=[]
for d in sorted(SRC.iterdir()):
    if not d.is_dir() or d.name not in GR: continue
    for f in sorted(d.glob("*.wav")):
        pcm=subprocess.run(["ffmpeg","-v","error","-i",str(f),"-ac","1","-ar","48000","-f","s16le","-"],capture_output=True).stdout
        a=array.array("h"); a.frombytes(pcm)
        if not a: continue
        i=max(range(len(a)),key=lambda k:abs(a[k])); pk=abs(a[i])/32768
        out.append({"id":f"{d.name}/{f.stem}","gruppe":GR[d.name],"datei":f"klaenge/{d.name}/{f.name}","dauer":len(a)/48000,
          "spitze_s":round(i/48000,3),"spitze_db":round(20*math.log10(pk+1e-9),2),"varianten":1,"art":[d.name,f.stem],"beschreibung_en":f"{d.name} {f.stem}"})
json.dump({"klaenge":out},open(G/"klaenge"/"katalog.json","w"),ensure_ascii=False,indent=0)
print(len(out))
