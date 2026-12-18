# Original-Kindermusik: froehlicher Teil (Glockenspiel/Ukulele/Bass/Klatschen) + Schlaflied (Spieluhr)
import numpy as np, soundfile as sf
SR=44100
def env(n,a=0.005,d=0.3):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*np.exp(-t/d); return e
def tone(f,dur,kind="bell",vol=0.3):
    n=int(dur*SR); t=np.arange(n)/SR
    if kind=="bell":   # Glockenspiel
        s=np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8)+0.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14)
        return vol*s*env(n,0.002,0.45)
    if kind=="box":    # Spieluhr
        s=np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*5)+0.25*np.sin(2*np.pi*f*6.2*t)*np.exp(-t*9)
        return vol*s*env(n,0.002,0.9)
    if kind=="uke":    # Karplus-Strong
        p=int(SR/f); buf=np.random.uniform(-1,1,p); out=np.zeros(n)
        for i in range(n):
            out[i]=buf[i%p]; buf[i%p]=0.5*(buf[i%p]+buf[(i+1)%p])*0.996
        return vol*out*env(n,0.001,0.6)
    if kind=="bass":
        s=np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t); return vol*s*env(n,0.005,0.25)
    if kind=="pad":
        s=sum(np.sin(2*np.pi*f*k*t+np.sin(2*np.pi*0.3*t)*0.5)/k for k in (1,2,3))
        a=np.minimum(1,t/0.8)*np.minimum(1,(dur-t)/0.8); return vol*s*a
def noise_hit(dur,hp=True,vol=0.2,d=0.06):
    n=int(dur*SR); x=np.random.randn(n)
    if hp: x=np.diff(np.concatenate([[0],x]))
    return vol*x*env(n,0.001,d)
def mtof(m): return 440*2**((m-69)/12)
def place(buf,sig,t):
    i=int(t*SR); j=min(len(buf),i+len(sig)); buf[i:j]+=sig[:j-i]

def happy(total):
    bpm=118; b=60/bpm; out=np.zeros(int(total*SR)+SR*2)
    # Akkorde C G Am F  (je 1 Takt = 4 Schlaege)
    prog=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])]
    # eigene Melodie (2 Takte-Motive), Noten in Schlaegen
    mel=[(72,0,.5),(74,.5,.5),(76,1,1),(79,2,.5),(76,2.5,.5),(74,3,1),
         (74,4,.5),(76,4.5,.5),(77,5,1),(79,6,1),(74,7,1),
         (72,8,.5),(72,8.5,.5),(76,9,.5),(79,9.5,.5),(81,10,1),(79,11,1),
         (77,12,.5),(76,12.5,.5),(74,13,.5),(72,13.5,.5),(74,14,1),(72,15,1)]
    bars=int(total/(4*b))+1
    for bar in range(bars):
        t0=bar*4*b; root,ch=prog[bar%4]
        for k in range(4):
            place(out,tone(mtof(root),b*0.9,"bass",0.35),t0+k*b)
            place(out,noise_hit(0.05,True,0.05,0.02),t0+k*b+b/2)        # Hi-hat
        place(out,noise_hit(0.15,False,0.12,0.05),t0+b); place(out,noise_hit(0.15,False,0.12,0.05),t0+3*b)  # Klatschen
        for k in (0,1.5,2,3.5):   # Ukulele-Strum
            for i,m in enumerate(ch): place(out,tone(mtof(m),0.6,"uke",0.09),t0+k*b+i*0.012)
        if bar>=2:   # Melodie ab Takt 3, im 4-Takt-Zyklus
            seg=(bar-2)%4
            for m,s,d in mel:
                if seg*4<=s<seg*4+4: place(out,tone(mtof(m),d*b+0.4,"bell",0.16),t0+(s-seg*4)*b)
    return out[:int(total*SR)]
def lullaby(total):
    bpm=72; b=60/bpm; out=np.zeros(int(total*SR)+SR*3)
    prog=[(53,[65,69,72]),(48,[64,67,72]),(50,[65,69,74]),(48,[64,67,72])]
    mel=[(77,0,1),(76,1,.5),(74,1.5,.5),(72,2,2),(74,4,1),(76,5,1),(77,6,2),
         (79,8,1),(77,9,1),(76,10,1),(74,11,1),(72,12,3)]
    bars=int(total/(3*b))+1
    for bar in range(bars):
        t0=bar*3*b; root,ch=prog[bar%4]
        place(out,tone(mtof(root),3*b,"pad",0.05),t0)
        for k,m in enumerate([ch[0],ch[1],ch[2]]): place(out,tone(mtof(m),1.5,"box",0.06),t0+k*b)
        seg=bar%5
        for m,s,d in mel:
            if seg*3<=s<seg*3+3: place(out,tone(mtof(m+12),d*b+0.8,"box",0.12),t0+(s-seg*3)*b)
    return out[:int(total*SR)]
np.random.seed(3)
h=happy(66); l=lullaby(30)
for x in (h,l): x/=np.max(np.abs(x))*1.12
sf.write("happy.wav",h,SR); sf.write("lullaby.wav",l,SR); print("ok")
