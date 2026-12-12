import json
def herz(**z):  # Herzschlag: lub-dub
    v=z.pop("versatz",0.0)
    return [dict(klang="hits/sub",pegel=-13,versatz=v,**z),dict(klang="hits/kick",pegel=-16,versatz=v+0.2,**z)]
c=[]
c+=herz(t=0.25); c+=herz(t=1.1); c+=herz(t=1.95); c+=herz(t=2.8)
c+=[dict(klang="impacts/punch",t=0.2,pegel=-12),
 dict(klang="glitch/hit",wort="90"),
 dict(klang="swishes/whip",wort="Klingt",pan=0.5,versatz=-0.05),
 dict(klang="hits/punch",wort="Ist",n=1),
 dict(klang="foley/lip_pop",wort="Bereit"),
 dict(klang="whooshes/short",wort="Ein",pan=-0.4,versatz=-0.05),
 dict(klang="pops/bubble",wort="Schläger",n=1),dict(klang="pops/bloop",wort="Ball",n=1),
 dict(klang="chimes/marimba",wort="zusammen",n=1),dict(klang="chimes/marimba2",wort="mehr"),
 dict(klang="risers/tension",wort="Wie",ausrichtung="start",pegel=-24),
]
# Countdown-Ticks + Herzschlag: 5 Schläge nach „Ball?“ (Ende Wort 3 + 0,25 s)
for k in range(5):
    c.append(dict(klang="ticks/detent",wort="Ball",n=3,ende=True,versatz=0.25+k,pegel=-14))
    c.append(dict(klang="clicks/thock",wort="Ball",n=3,ende=True,versatz=0.25+k,pegel=-18))
    c.append(dict(klang="hits/sub",wort="Ball",n=3,ende=True,versatz=0.25+k+0.5,pegel=-20))
c+=[dict(klang="glitch/crush",wort="Falsch",pegel=-12),dict(klang="misc/deep",wort="Falsch",pegel=-14),dict(klang="glitch/stutter",wort="Falsch",versatz=0.1),
 dict(klang="pops/drop",wort="10",n=1),
 dict(klang="blips/thup",wort="alle"),
 dict(klang="swishes/zing",wort="Rechne",pan=-0.5,versatz=-0.05),
 dict(klang="ticks/ping",wort="10",n=2),dict(klang="ticks/ping2",wort="1,10",n=2),dict(klang="buttons/fall",wort="1,20"),
 dict(klang="glitch/hit2",wort="1,20",ende=True,versatz=0.05),
 dict(klang="risers/snatch",wort="richtige",ausrichtung="start",pegel=-22),
 dict(klang="impacts/classic",wort="5",n=2,pegel=-12),dict(klang="chimes/flourish",wort="5",n=2),
 dict(klang="ticks/ping3",wort="1,05"),
 dict(klang="dings/ding_2296",wort="1,10",n=3,ende=True,versatz=0.05),dict(klang="accents/soft_bloom",wort="1,10",n=3,ende=True,versatz=0.1),dict(klang="chimes/up4",wort="1,10",n=3,ende=True,versatz=0.2),
 dict(klang="sweeps/down_warm",wort="Dein",pan=0.4),
 dict(klang="swishes/blade",wort="Abkürzung",pan=0.5),dict(klang="accents/spark",wort="Abkürzung",versatz=0.15),
 dict(klang="sweeps/arc",wort="nachzudenken",pan=-0.4),
 dict(klang="whooshes/swell",wort="Selbst",pan=0.3),
 dict(klang="pops/plink",wort="Harvard"),
 dict(klang="impacts/deep",wort="Hälfte",pegel=-13),
 dict(klang="shutter/quick",wort="falsch",n=2,versatz=0.3),
 dict(klang="swipes/glide",wort="Noch",pan=-0.4),
 dict(klang="pops/bubble2",wort="verdoppeln"),dict(klang="pops/bubble3",wort="jeden"),dict(klang="pops/tiny",wort="Tag"),
 dict(klang="pops/plink2",wort="48"),dict(klang="pops/tiny2",wort="Tagen"),dict(klang="chimes/glock",wort="voll",n=1),
 dict(klang="chimes/pluck",wort="halb"),
 dict(klang="chimes/celesta",wort="Schreib's"),dict(klang="blips/tink",wort="Kommentare"),
]
json.dump({"cues":c},open('videos/2026-12-11-schlaeger-ball/klaenge.json','w'),ensure_ascii=False,indent=1)
print(len(c),len({x['klang'] for x in c}))
