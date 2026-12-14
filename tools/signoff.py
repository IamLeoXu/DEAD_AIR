"""Original placeholder music for AFTER HOURS. Render PCM in validation, then encode as MP3."""
import wave
from pathlib import Path
import numpy as np
sr = 44100
beat = 60 / 72
duration = beat * 64
n = round(duration*sr)
rng = np.random.default_rng(1079)
mix = np.zeros((n, 2))

def add(start, y, pan=0):
    at = (int(sr * start) + np.arange(len(y))) % n
    mix[at,0] += y * np.sqrt((1-pan)*.5)
    mix[at,1] += y * np.sqrt((1+pan)*.5)

def tone(start, midi, length, vel, pan=0, voice='keys'):
    sec = length*beat
    t = np.arange(round(sr*(sec+1.9))) / sr
    f = 440 * 2**((midi-69)/12)
    w = 2*np.pi*f*t + .018*np.sin(2*np.pi*4.1*t)
    release = np.maximum(t-sec, 0)
    if voice == 'bass':
        env=(1-np.exp(-t/.042))*np.exp(-t/2.7-release/.145)
        wavelet=np.sin(w) + .18*np.sin(2*w+.4) + .07*np.sin(3*w+.8)
    elif voice == 'lead':
        env=(1-np.exp(-t/.013))*np.exp(-t/1.56-release/.29)
        wavelet=np.sin(w+.30*np.sin(w*2.001)*np.exp(-t/.18))+.2*np.sin(w*1.998+.12)*np.exp(-t/1.18)+.105*np.sin(w*3.987)*np.exp(-t/.32)
        wavelet+=.12*np.sin(w*1.002)
    elif voice == 'pad':
        env=(1-np.exp(-t/.35))*np.exp(-release/.49)
        wavelet=.65*np.sin(w*.998)+.50*np.sin(w*1.001+.5)+.16*np.sin(w*2.002)
    else:
        env=(1-np.exp(-t/.009))*np.exp(-t/1.76-release/.25)
        diamond=.39*np.exp(-t/.24)+.09*np.exp(-t/1.4)
        wavelet=np.sin(w+diamond*np.sin(w*3.001))+.175*np.sin(w*1.001+.7)
        wavelet+=.14*np.sin(2*w)*np.exp(-t/.6)+.064*np.sin(5.013*w)*np.exp(-t/.097)
        wavelet*=.94+.06*np.cos(t*2*np.pi*3.9)
    add(start*beat, vel*wavelet*env, pan)

# Sixteen bars. Quiet voiced ninths with a short answering motif.
bars=[
 (38,[54,57,61,64]),(37,[52,57,59,64]),(35,[50,54,57,61]),(33,[48,52,55,59]),
 (31,[47,54,57,62]),(30,[45,52,56,61]),(35,[50,54,57,61]),(33,[49,52,55,59]),
 (38,[54,57,61,64]),(37,[52,57,59,64]),(35,[50,54,57,61]),(34,[50,53,56,60]),
 (31,[47,54,57,62]),(30,[45,50,54,57]),(28,[43,50,54,59]),(33,[47,50,52,57])]
for i,(root,notes) in enumerate(bars):
    at=i*4
    tone(at+.014,root,3.32,.196,0,'bass')
    for j,m in enumerate(notes):
        tone(at+.022*j+rng.uniform(0,.01),m,2.68+rng.uniform(-.18,.16),(.093,.082,.08,.079)[j],(j-1.5)*.22)
        if j in (0,2,3):
            tone(at+.15,m,3.65,.025,.5-j*.31,'pad')
    if i in (1,3,6,9,11,13,14):
        for j,m in enumerate(notes[1:]):
            tone(at+2.65+.03*j,m,.78,.047,.18)
    if i in (2,4,10,12):
        tone(at+3.35,root+7,.36,.092,0,'bass')
melody=[
 (.05,76,1.05), (1.24,73,.4),(1.83,69,1.72),(4.52,71,.59),(5.28,73,1.8),
 (8.18,69,1.38),(9.86,66,.8),(11.31,64,1.94),
 (16.6,69,.92),(17.78,71,.55),(18.48,74,1.36),(20.3,73,1.2),(21.8,68,.62),
 (24.2,66,1.6),(26.46,64,.48),(27.31,61,1.78),
 (32.05,76,1.05),(33.24,73,.4),(33.83,69,1.72),(36.52,71,.59),(37.28,73,1.2),(38.52,76,.59),
 (40.12,78,1.58),(41.99,76,.8),(43.29,73,.58),(44.28,72,1.9),
 (48.15,71,.9),(49.45,69,.58),(50.24,66,1.52),(52.29,64,1.1),(53.87,62,1.61),
 (56.62,66,1.18),(58.54,64,.8),(60.15,62,1.3),(61.94,61,.9)]
for at,m,length in melody:
    tone(at,m,length,.113 if length>1 else .084,-.065,'lead')
# Soft brush and kick. All decay tails wrap to bar one.
for i in range(32,60,2):
    t=np.arange(11025)/sr
    if i%4==0:
        add(i*beat,.085*np.sin(2*np.pi*(53*t+2.6*(1-np.exp(-34*t))))*np.exp(-22*t)*(1-np.exp(-t/.008)))
    else:
        z=np.convolve(rng.normal(size=t.size),np.hanning(10)/6,mode='same')
        add((i+.025)*beat,.033*z*np.exp(-19*t)*(1-np.exp(-t/.023)),.22)
    for d in (.56,1.59):
        z=rng.normal(size=t.size)
        add((i+d)*beat,.007*np.diff(z,prepend=0)*np.exp(-40*t)*(1-np.exp(-t/.007)),-.4)
for i,(delay,vol) in enumerate([(.046,.15),(.083,.105),(.142,.074),(.373,.053),(.622,.042),(.943,.034)]):
    echo=np.roll(mix,round(sr*delay),axis=0)
    mix+=vol*(echo[:,::-1] if i%2 else echo)
for i in range(2):
    decay=np.arange(round(sr*1.85))/sr
    tail=rng.normal(size=decay.size)*np.exp(-decay/.38)*(1-np.exp(-decay/.056))
    tail=tail/np.linalg.norm(tail)*.165
    mix[:,i]+=np.fft.irfft(np.fft.rfft(mix[:,i])*np.fft.rfft(tail,n),n)
mix=np.tanh(1.1*mix)
mix*=min(.82/np.max(np.abs(mix)),.124/np.sqrt(np.mean(mix**2)))
out=Path(__file__).resolve().parents[1]/'validation/v33/signoff.wav'
out.parent.mkdir(exist_ok=True,parents=True)
with wave.open(str(out),'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(sr)
    f.writeframes(np.round(32767*mix).astype('<i2').tobytes())
print('PCM seconds',n/sr,'peak',np.max(np.abs(mix)),'rms',np.sqrt(np.mean(mix**2)))