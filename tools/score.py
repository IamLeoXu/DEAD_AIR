"""Four original instrumental cues for DEAD AIR 3.5. Synthesized from notes.
Usage: python tools/score.py [1 2 3 4]. Needs NumPy and FFmpeg with libmp3lame.
No samples. The first four songs share a mix bus; no part of song five is re-encoded.
"""
import json, os, re, sys, subprocess, wave
from pathlib import Path
import numpy as np
R=44100
tau=2*np.pi
root=Path(__file__).resolve().parents[1]
work=root/'validation/v35'
work.mkdir(parents=True,exist_ok=True)
sin,cos,exp=np.sin,np.cos,np.exp

def start(number,title,tempo,beats,bars):
    global n,name,spb,meter,length,mix,fx,rng,seconds,drums,duck,bpm
    n,name,bpm,meter=number,title,tempo,beats
    spb=60/bpm
    length=round(bars*meter*spb*R)
    # The libmp3lame final frame needs at least 48 samples to signal exact
    # padding. Distribute any change across the score, never append silence.
    if 0<length%1152<48:
        length+=64
        spb=length/(R*bars*meter)
    seconds=length/R
    mix=np.zeros((length,2),np.float32)
    drums=np.zeros_like(mix)
    fx=np.zeros_like(mix)
    duck=np.ones(length,np.float32)
    rng=np.random.default_rng(61371+number)

def clock(d):return np.arange(round(d*R),dtype=np.float32)/R
def no(t):return rng.standard_normal(len(t),dtype=np.float32)
def smooth(x,k):
    a=np.hanning(k+2).astype(np.float32)
    return np.convolve(x,a/a.sum(),'same')
def add(at,x,g,pan=0,room=.4,kit=False):
    i=round(at*spb*R)%length
    m=min(len(x),length-i)
    N=min(224,len(x))
    x[-N:]*=np.linspace(1,0,N)
    bus=drums if kit else mix
    for side,db in enumerate((1-pan,1+pan)):
        y=x*(g*np.sqrt(.5*db))
        bus[i:i+m,side]+=y[:m]
        if room:fx[i:i+m,side]+=room*y[:m]
        if m<len(x):
            bus[:len(x)-m,side]+=y[m:]
            if room:fx[:len(x)-m,side]+=room*y[m:]

def note(v,at,key,dur,g,pan=0,bend=0):
    rng_at=rng.uniform(-.005,.006)
    at+=rng_at if at>.02 else 0
    d=dur*spb
    t=clock(d+(.86 if v not in ['strings','cloud','glass'] else 1.77))
    hz=440*2**((key-69+rng.normal(0,.006))/12)
    u=tau*hz*t
    if bend:
        u+=tau*hz*(2**(bend/12)-1)*.049*(1-exp(-t/.049))
    def e(a,dec,rel):
        return (1-exp(-t/a))*exp(-t/dec-np.maximum(t-d,0)/rel)
    wet=.64
    if v in ['funk','thumb','upright']:
        # Picked electric, felt thumb and pizzicato bass have different pluck positions.
        u+=.22*(1-exp(-t/.014))
        if v=='funk':
            y=sin(u)+.41*sin(2*u+.4)*exp(-t/.49)+.24*sin(3*u+.78)*exp(-t/.28)
            for k in (4,5,7,9,12,15):
                y+=(.64/k)*sin(u*k*(1+.000012*k*k)+.4)*exp(-t/(.32/(k-1)))
            y=np.tanh(1.24*y)*e(.002,1.35,.044)
            y+=.086*(no(t)-smooth(no(t),6))*exp(-t/.004)
        elif v=='upright':
            y=(.91*sin(u)+.51*sin(2.001*u)*exp(-t/.55)+.21*sin(3.004*u)*exp(-t/.64)+.15*sin(5*u)*exp(-t/.14))*e(.011,.82,.093)
            y+=.33*smooth(no(t),13)*exp(-t/.017)
        else:
            y=np.tanh(1.2*(sin(u)+.17*sin(2*u+.3)+.09*sin(3*u)*exp(-t/.2)))*e(.013,2.5,.059)
        wet=.08
    elif v in ['chop','mute','solo']:
        # Pick transient, slightly stiff strings, bridge reflection and short fret damping.
        lead=v=='solo'
        mute=v=='mute'
        u+=.004*hz*(1-exp(-t/.012))
        if lead:u+=.0012*hz*sin(5.46*tau*t)*(1-exp(-t/.30))
        pick=rng.uniform(.157,.24)
        y=np.zeros_like(t)
        for k in range(1,14 if lead else 11):
            edge=(.94/k**.95)*sin(np.pi*k*pick)*sin(np.pi*k*.329)
            y+=edge*sin(k*(1+.000031*k*k)*u+.054*k)*exp(-t*(.63+.31*k))
        y=np.tanh(y*(2.2 if lead else 1.76))
        y+=.11*sin(2.004*u+.31)*exp(-t/.44)
        z=no(t[:1550])
        y[:len(z)]+=.33*(smooth(z,3)-smooth(z,15))*exp(-t[:len(z)]/.009)
        y*=e(.0014,.065 if mute else 1.45,.035 if not lead else .121)
        wet=.53 if not lead else 1.06
    elif v in ['horn','alto']:
        # Lip scoop, upper partials opening with the tongue and a delayed vibrato.
        u+=.00135*hz*sin(tau*5.48*t)*(1-exp(-np.maximum(0,t-.115)/.15))
        u+=.0019*hz*exp(-t/.024)
        br=.56+.45*exp(-t/.21)
        y=np.zeros_like(t)
        for k in range(1,12):
            amp=.9/k**.92*(.72+.86*exp(-((hz*k-1330)/565)**2))
            if v=='alto':amp*=1 if k%2 else .31
            y+=amp*sin(k*u+.08*k)*br**(k*.47)
        y=(np.tanh(y*1.22)+.04*smooth(no(t),8))*e(.017,2.63,.062)
        wet=.91
    elif v=='reed':
        # A low, nearly cylindrical bore, with a soft breath transient.
        u+=.00105*hz*sin(tau*4.72*t)*(1-exp(-t/.33))+.0021*hz*exp(-t/.042)
        y=.82*sin(u)+.19*sin(2*u+.13)+.284*sin(3*u)*exp(-t/.86)
        y+=.122*sin(5*u)*exp(-t/.61)+.067*sin(7*u+.7)*exp(-t/.39)
        y+=.065*smooth(no(t),11)
        y*=e(.036,2.73,.092)
        wet=1.08
    elif v=='tine':
        y=sin(u+.66*exp(-t/.15)*sin(2.999*u))+.19*sin(2*u)*exp(-t/.38)+.103*sin(1.003*u+.34)
        y*=e(.004,1.64,.14)
    elif v=='felt':
        # Deliberately unstable unisons and filtered mechanical attack.
        y=np.zeros_like(t)
        u+=hz*.00044*sin(tau*.71*t+at)
        for k,a in enumerate([1,.53,.28,.165,.095,.066,.041,.037],1):
            w=u*k*(1+.000056*k*k)
            y+=a*(.68*sin(w+.22)+.32*sin(w*1.0018+.06))*exp(-t*(.29*k+.027*k*k))
        y*=e(.004,2.01,.192)
        y+=smooth(no(t),24)*.13*exp(-t/.027)
        wet=.88
    elif v=='glass':
        y=(sin(u)+.223*sin(3.989*u+.22)*exp(-t/.142)+.091*sin(7.551*u)*exp(-t/.076)
           +.057*sin(10.074*u)*exp(-t/.031)+.092*sin(u*1.002+.44))
        y*=e(.003,1.15,.26)*(.90+.10*cos(4.73*tau*t))
        wet=1.13
    elif v=='pluck':
        y=(sin(u)+.55*sin(2.002*u)*exp(-t/.168)+.42*sin(3.001*u)*exp(-t/.125)
           +.236*sin(4.01*u)*exp(-t/.063)+.18*sin(6.021*u)*exp(-t/.027))
        y=(y+.28*smooth(no(t),8)*exp(-t/.011))*e(.002,.27,.055)
    elif v in ['strings','cloud']:
        y=np.zeros_like(t)
        for i in (-1,1):
            wav=u*(1+i*.0028)+.25*sin(5.33*tau*t+i)*sin(.44*tau*t)
            for k in range(1,9 if v=='strings' else 5):
                y+=.44*sin(k*wav+i*.7*k)/k**(1.07 if v=='strings' else 1.64)
        y*=e(.23 if v=='strings' else .44,7,.34)
        wet=1.15
    elif v in ['pulse','poly','saw','run']:
        # Twin oscillators with a falling low-pass cutoff. Harmonics above the
        # passband decay quickly instead of aliasing back down the keyboard.
        y=np.zeros_like(t)
        lead=v=='saw'
        steps=v in ['pulse','run']
        if lead:u+=.00124*hz*sin(5.2*tau*t)*(1-exp(-t/.28))
        lim=min(17,int(16000/hz))
        for k in range(1,lim):
            damp=exp(-t*(k-1)*(.97 if v=='pulse' else .45 if steps else .18))
            f=.44/k**(1 if v!='poly' else 1.32)
            y+=f*(sin(u*k*1.0023+.24*k)+sin(u*k*.9976))*damp
        if v=='pulse':y+=.42*sin(u+.23)
        y=np.tanh(1.24*y)*e(.003 if v!='poly' else .045,.35 if steps else 3.9,.047 if steps else .18)
        wet=.12 if v=='pulse' else .91
    else:raise ValueError(v)
    add(at,y,g*rng.uniform(.965,1.034),pan,wet)

def stack(v,at,keys,dur,g,pan=0,spread=.009):
    for j,m in enumerate(keys):
        note(v,at+j*spread,m,dur*rng.uniform(.94,1.06),g*(1-.032*j),pan+.09*(j-(len(keys)-1)*.5))

def phrase(v,bar,g,events,pan=.03):
    for ev in events:
        beat,key,dur=ev[:3]
        amp=ev[3] if len(ev)>3 else (1 if dur>.53 else .82)
        note(v,bar*meter+beat,key,dur,g*amp,pan,ev[4] if len(ev)>4 else 0)


def hit(at,v,g,pan=0):
    t=clock(1.65 if v in ['ride','crash'] else .58)
    z=no(t); wet=.37
    fast=z-smooth(z,6)
    band=smooth(z,4)-smooth(z,21)
    if v=='k':
        Hz={1:53,2:51,3:68,4:48}[n]
        y=sin(tau*(Hz*t+2.63*(1-exp(-33*t))+.28*(1-exp(-137*t))))
        y=np.tanh(y*1.46)*exp(-(14 if n in (1,3) else 10)*t)*(1-exp(-t/.00095))
        y+=.36*band*exp(-270*t)
        idx=np.arange(len(t))+round(at*spb*R)
        duck[idx%length]*=1-{1:.13,2:.35,3:.04,4:.28}[n]*exp(-t/.107)
        wet=.03
    elif v in ['sn','clap']:
        # Snare head resonances, snares and a very short handclap flam.
        r=188 if n!=2 else 153
        head=(.87*sin(tau*(r*t+.52*(1-exp(-51*t))))+.39*sin(tau*324*t+.25))*exp(-32*t)
        wires=(.49*fast+.96*band)*exp(-19*t)
        clap=0
        for off in [0,.007,.014,.021]:
            clap=clap+band*np.where(t>=off,exp(-150*(t-off)),0)
        tail=band*exp(-14*t)
        if v=='clap':y=.92*clap+.84*tail+.11*fast*exp(-16*t)
        else:y=head+wires+.36*clap+.31*tail
        y=np.tanh(1.37*y)*(1-exp(-t/.00071))
        if n==2:y=smooth(y,5)
        if n==4:y+=.38*band*exp(-8*t)*(1-np.clip((t-.137)/.018,0,1))
        wet=.61
    elif v in ['hh','open','ride','crash','shake']:
        ring=sin(4290*t*tau)+sin(6844*t*tau+.9)+sin(8162*t*tau+.41)+sin(9918*t*tau)
        d={'hh':.026,'open':.129,'ride':.273,'crash':.48,'shake':.054}[v]
        y=(fast*.74+.09*ring+.26*(z-smooth(z,3)))*exp(-t/d)
        y*=1-exp(-t/(.012 if v=='shake' else .0012))
        if v=='ride':y+=.22*sin(tau*3294*t)*exp(-11*t)
        if v=='crash':y+=.37*band*exp(-t/.29)
        wet=.64
    elif v=='rim':
        y=(.56*sin(498*t*tau)+.42*sin(913*t*tau)+.31*sin(1656*t*tau)+.52*band)*exp(-t/.017)
    elif v=='brush':
        y=(band+.24*fast)*np.sin(np.pi*t/.58)**2
    elif v=='tom':
        y=(sin(tau*(143*t+.64*(1-exp(-24*t))))+.25*sin(288*t*tau)+.2*band*exp(-61*t))*exp(-13*t)
    elif v=='sh':
        y=(.13*fast+.58*band)*exp(-49*t)
    else:raise ValueError(v)
    add(at,y,g*rng.uniform(.93,1.04),pan,wet,True)

def finish():
    # Circular room and delay, with a common release over bar one.
    mix[:]*=duck[:,None]
    for d,amt in [(.028,.063),(.054,.076),(.089,.042),(.75*spb,[0,.066,.094,.054,.15][n]),(1.50*spb,[0,.026,.037,.021,.059][n])]:
        mix[:]+=amt*np.roll(fx[:,::-1],round(d*R),axis=0)
    for side in range(2):
        t=clock(1.93)
        ir=no(t)*exp(-t/[0,.245,.35,.46,.365][n])*(1-exp(-t/.031))
        ir=ir/np.linalg.norm(ir)*[0,.128,.16,.248,.19][n]
        size=262144
        step=size-len(ir)+1
        h=np.fft.rfft(ir,size)
        room=np.zeros(length+len(ir)-1,np.float32)
        for j in range(0,length,step):
            x=fx[j:j+step,side]
            m=len(x)+len(ir)-1
            room[j:j+m]+=np.fft.irfft(np.fft.rfft(x,size)*h,size)[:m]
        mix[:,side]+=room[:length]
        mix[:len(ir)-1,side]+=room[length:]
    if n==2:
        # Tape drift uses whole cycles, so the last sample still joins the first.
        s=np.arange(length)
        drift=R*(.00132*np.sin(tau*67*s/length)+.000112*np.sin(tau*504*s/length))
        for ch in range(2):
            mix[:,ch]=np.interp((s+drift)%length,s,mix[:,ch])
            mix[:,ch]=smooth(mix[:,ch],6)
            mix[:,ch]+=.00093*no(s)+.00122*smooth(no(s),6)
            for i in rng.integers(0,length-220,round(seconds*2.7)):
                mix[i:i+220,ch]+=.009*rng.uniform(.4,2.1)*smooth(no(s[:220]),4)*exp(-s[:220]/44)
    mix[:]+=drums
    if n==2:
        for ch in range(2):mix[:,ch]=smooth(mix[:,ch],3)
    mix[:]=np.tanh(mix*[0,1.28,1.63,1.23,1.26][n])
    mix[:]*=.89/np.max(np.abs(mix))
    # De-click a noisy first pick if the instantaneous jump is unusually large.
    if np.max(np.abs(mix[-1]-mix[0]))>.015:
        mix[:44]+=(mix[-1]-mix[0])*np.linspace(1,0,44)[:,None]
    file=work/f'{n}.wav'
    with wave.open(str(file),'wb') as out:
        out.setnchannels(2)
        out.setsampwidth(2)
        out.setframerate(R)
        out.writeframes(np.round(32767*mix).astype('<i2').tobytes())
    exe=os.environ.get('FFMPEG','ffmpeg')
    def measure(f):
        log=subprocess.run([exe,'-hide_banner','-nostats','-i',str(f),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True).stderr.decode(errors='replace').split('Summary:')[-1]
        return [float(re.search(k+r':\s+(-?[\d.]+)',log)[1]) for k in ['I','Peak','LRA']]
    lv,pk,_=measure(file)
    gain=min(-17.7-lv,-1.83-pk)
    target=root/f'audio/bgm/{n}.mp3'
    subprocess.run([exe,'-v','error','-y','-i',str(file),'-af','volume=%.3fdB'%gain,
                   '-c:a','libmp3lame','-b:a','192k','-write_xing','1','-metadata','title='+name,
                   '-metadata','album=DEAD AIR · AFTER HOURS','-metadata',f'track={n}',str(target)],check=True)
    stats=dict(title=name,seconds=seconds,sr=R,beats=meter,bpm=bpm,loudness_peak_range=measure(target))
    print(n,stats,flush=True)
    (work/f'music-{n}.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2),encoding='utf8')


def city():
    start(1,'末班车经过窗下',92,4,44)
    d=(38,[54,57,61,64],7); cs=(37,[53,56,59,63],7); fm=(30,[52,56,57,61],7)
    ea=(33,[50,55,59,64],7); bm=(35,[50,54,57,61],7); ac=(37,[52,57,59,64],7)
    e=(28,[50,56,59,61],7); am=(33,[49,56,59,64],7); b=(35,[51,57,61,66],7)
    dm=(38,[53,57,59,64],7); f7=(30,[52,58,61,64],7)
    hook=[d,cs,fm,ea,d,ac,bm,e]
    bridge=[bm,ac,d,dm,ac,f7,bm,e]
    changes=[d,ac,bm,e]+hook+bridge+[am,cs,fm,ea,d,b,ea,e]+hook+bridge
    for i,(rootnote,keys,fifth) in enumerate(changes):
        at=4*i
        drop=i in (0,1,12,13,14,15,36,37,43)
        riff= i in (3,11,19,27,35,42)
        chords=[(.02,.41),(.79,.14),(1.51,.43),(2.78,.17),(3.52,.23)] if i%2==0 else [(.55,.2),(1.53,.38),(2.26,.13),(3.28,.19)]
        for j,(t,dur) in enumerate(chords):
            if drop and j not in (0,2):continue
            stack('chop',at+t,[m+12 for m in keys[1:]],dur,.059 if dur>.25 else .046,-.41,.006)
        if not drop:
            for t in (1.29,2.01,3.78):
                note('mute',at+t,keys[-2]+12,.08,.049,-.38)
                hit(at+t,'sh',.044,-.26)
        stack('tine',at+.014,keys,1.55 if not drop else 2.68,.065,.25,.013)
        if i%2 and i!=43:stack('tine',at+2.56,keys[1:],.6,.049,.33)
        pattern=[(0,0,.68),(.80,12,.17),(1.50,7,.38),(2.25,0,.45),(3.0,12,.26),(3.56,7,.27)]
        if i%2:pattern=[(0,0,.97),(1.28,7,.16),(1.56,12,.25),(2.05,0,.37),(2.8,7,.41),(3.51,12,.28)]
        if drop:pattern=[(0,0,1.19),(1.51,12,.39),(2.78,7,.58)]
        if riff:pattern=pattern[:3]+[(2.04,0,.3),(2.54,7,.24),(3,12,.27),(3.56,changes[(i+1)%len(changes)][0]-rootnote-1,.36)]
        for k,(off,shift,dur) in enumerate(pattern):
            note('funk',at+off,rootnote+shift,dur,.214 if shift==0 else .148,0,-.9 if k==0 and not i%4 else 0)
        if 4<=i<12 or 24<=i<36:stack('strings',at+.16,keys[1:],3.3,.028,.06)
        if i not in (12,13,43):
            for t in ([0,1.53,2.27,3.52] if i%2==0 else [0,1.56,2.04,2.8] if i%4==1 else [0,.76,2.04,2.76]):
                if drop and t>2.5:continue
                hit(at+t,'k',.284 if t==0 else .222)
            for t in [1.028,3.024]:
                hit(at+t,'sn',.159 if i%4!=3 else .171)
                hit(at+t+.009,'clap',.059,-.08)
            if i%2:hit(at+2.755,'sn',.042,.16)
            for j in range(8):
                hit(at+j*.5+(j%2)*.014,'open' if j==7 and not i%3 else 'hh',.055 if j%2 else .032,.31)
            if not drop:
                for t in (1.27,2.76,3.78):hit(at+t,'hh',.018,.27)
        if riff:
            for j,t in enumerate([3.27,3.51,3.76]):hit(at+t,'sn' if j!=1 else 'tom',.067+.034*j)
        if i in (0,4,20,28):hit(at,'crash',.071,.25)
    # Eight-bar brass refrain, answered with the guitar on the second pass.
    a=[(.02,69,.38,.95,-.65),(.51,73,.41),(.99,76,.86),(2.30,78,.24), (2.8,76,.41),(3.55,73,.74),
       (5.05,68,.35),(5.56,71,.67),(6.57,73,.98,1,-.81),
       (8.05,69,.36),(8.53,73,.43),(9.26,76,.24),(9.55,78,1.39,1,-.64),
       (11.27,76,.41),(12.02,74,.77),(13.05,73,.4),(13.56,71,.44),(14.08,67,.69)]
    b=[(.06,66,.5),(.82,69,.4),(1.54,73,.87),(2.78,74,.26),(3.28,73,.26),
       (4.03,69,1.29,1,-.83),(6.51,64,.47),(7.21,66,.48),(8.05,69,1.03),(9.56,66,.59),
       (10.54,64,.41),(11.25,62,.32),(12.03,61,.57),(12.77,59,.45),(13.58,56,1.07)]
    for bar in (4,28):
        phrase('horn',bar,.112,a,.04)
        phrase('horn',bar+4,.102,b,.09)
        phrase('alto',bar,.066,[(.03,66,.38),(.53,69,.41),(1,73,.86),(2.82,73,.41),(3.56,69,.7),
               (6.59,68,.91),(9.57,73,1.32),(12.04,71,.73),(14.11,64,.67)],-.18)
        phrase('solo',bar+3,.071,[(3.02,59,.26),(3.29,61,.25),(3.60,64,.35)],-.06)
    phrase('solo',0,.097,[(.55,64,.45),(1.54,66,.27),(2.01,69,.61),(2.8,73,.39),
                (3.27,69,.29),(4.02,68,1.18,1,-1.6),(6.55,64,.55),(8.07,62,.4),(8.77,64,.59),
                (9.57,66,.37),(10.25,69,.6),(11.22,66,.4),(12.05,64,1.27)],.03)
    phrase('solo',20,.105,[(.51,57,.25),(.8,61,.21),(1.04,64,.59),(1.8,68,.34),(2.51,69,.63,1,-1.8),
           (4.04,68,.37),(4.54,65,.39),(5.54,61,.66),(6.32,59,.28),(7.04,56,.77),
           (8.06,57,.69),(9.55,61,.23),(9.82,64,.22),(10.09,66,1.04,1,-2),
           (12.01,67,.71),(13.25,64,.41),(14.05,62,.32),(14.55,59,.48),
           (16.03,61,.83),(17.52,64,.29),(17.83,66,.27),(18.37,69,1.25,1,-.7),
           (20.02,71,.77),(21.52,75,.44),(22.27,73,.32),(22.82,71,.53),
           (24.05,69,1.35),(26.53,67,.53),(27.52,64,.23),(28.02,62,.72),(29.28,59,.59),(30.05,56,.74)])
    for bar in (12,36):
        phrase('tine',bar,.078,[(.51,62,.59),(1.56,66,.47),(2.59,69,.89),(4.55,68,.67),(5.52,64,1.17),
          (8.02,69,.55),(9.56,73,.63),(10.50,76,1.03),(12.02,77,1.38),(14.02,76,.37),(14.78,74,.47),
          (16.01,73,1.09),(18.04,69,.84),(20.55,70,.49),(21.54,66,.58),(22.26,64,.59),
          (24.04,62,1.02),(26.08,59,.55),(28.09,56,.92),(29.5,59,.62)])
    finish()

def lofi():
    start(2,'玻璃那边',74,4,32)
    # A piano record in cut-up half bars, swung 16ths and occasional reversed tails.
    fm=(29,[48,52,55,57,60]); e=(28,[47,50,56,60]); a=(33,[48,55,59,64]); g=(31,[47,53,57,62])
    dm=(38,[50,53,57,60,64]); c=(36,[52,55,59,62]); bb=(34,[50,53,57,60]); b=(35,[50,53,57,62])
    em=(28,[47,50,55,59]); cm=(36,[51,55,58,62]); f=(29,[48,51,57,60])
    circle=[fm,e,a,g,fm,em,dm,g]
    changes=circle+[fm,e,a,g,dm,em,fm,e]+[dm,g,c,a,bb,fm,b,e]+circle
    for i,(bass,keys) in enumerate(changes):
        at=i*4
        scant=i in (0,1,7,15,16,17,23,31)
        offset=.026 if i%2==0 else .091
        # Change voicing, hand, and sample length at each return.
        if 16<=i<20 or 28<=i<31:
            stack('felt',at+.084,keys,2.61,.073,-.13,.031)
            stack('cloud',at+.18,keys[-3:],3.62,.043,.31)
        else:
            stack('felt',at+offset,keys,1.19 if i%4!=3 else 2.02,.087,-.08,.014)
            if i%4==0:stack('felt',at+1.64,keys[2:],.28,.054,.29)
            if i not in (0,1,7,15,23,31):stack('felt',at+2.63,keys[1:],.85,.057,.06,.018)
        note('thumb',at+.045,bass,1.62,.174)
        if not scant:
            note('thumb',at+2.29,bass+(.0 if i%2 else 12),.51,.114)
            note('thumb',at+3.14,bass+7,.47,.109)
        if i in (1,7,11,15,19,23,31):
            # Reversed, low-passed piano fragment resolves on the downbeat.
            t=clock(.75*spb)
            w=tau*440*2**((changes[(i+1)%32][1][-1]-69)/12)*t
            y=(sin(w)+.31*sin(2.002*w)+.18*sin(3.003*w))*exp(-6*t)*(1-exp(-150*t))
            add(at+3.25,y[::-1].copy(),.049,.34,.8)
        if i in (0,1,16,17,31):continue
        kicks=[[0,.825,2.30],[0,1.81,2.55],[0,.81,2.06,2.81],[0,1.6,2.05]][i%4]
        for j,t in enumerate(kicks[:1] if scant else kicks):
            hit(at+t,'k',.318 if j==0 else .223)
        for t in (1.067,3.072):
            if scant and t>2:continue
            hit(at+t,'sn',.099,.01)
            hit(at+t+.012,'rim',.088,-.08)
            hit(at+t+.022,'clap',.027,.09)
        if not scant:
            if i%4==2:hit(at+2.82,'sn',.047)
            for j in range(8):
                atHat=at+j*.5+(.089 if j%2 else .031)+rng.uniform(-.012,.015)
                hit(atHat,'hh' if not (j==7 and i%4==2) else 'open',.063 if j%2 else .037,.34)
            for t in [.29,1.83,2.34,3.83]:hit(at+t,'shake',.065,-.36)
        if i in (6,14,22,30):
            for j,t in enumerate([3.51,3.81]):hit(at+t,'sn',.051+.036*j)
    # Four short replies. Long rests are intentional under the interviews.
    answer=[(.57,69,.64),(1.63,67,.49),(2.34,64,1.05),(5.1,62,.56),(5.84,60,.57),
            (6.58,59,.98),(8.55,60,1.41),(10.68,64,.86),(12.34,62,1.51)]
    phrase('felt',0,.068,answer,.26)
    phrase('glass',5,.048,[(.62,59,.75),(2.68,62,1.29),(4.62,64,.61),(5.84,65,.45),(6.6,60,.96),(8.35,59,.75),(9.68,55,1.2)],.11)
    phrase('felt',9,.073,[(.08,68,1.03),(1.64,64,.58),(2.58,62,.64),(4.08,60,1.63),(6.67,59,.71),(8.62,55,1.89)],.26)
    phrase('glass',12,.039,[(.65,65,1.21),(2.37,64,.54),(4.06,62,.62),(5.63,59,.83),(8.63,57,1.35),(11.07,55,1.07)],-.29)
    phrase('felt',16,.074,[(.59,64,1.12),(2.03,65,1),(4.61,62,1.1),(6.35,59,.89),(8.09,60,1.73),(12.59,64,1.36),
            (16.09,65,.64),(17.56,69,1.07),(20.12,67,.78),(21.67,64,1.29),(24.11,62,1.04),(25.64,60,.59),(28.08,59,1.57)],.22)
    phrase('glass',24,.047,answer[:7],.18)
    phrase('felt',28,.065,[(.64,60,1.02),(2.11,64,1.57),(4.59,62,1.35),(6.62,59,.52),(8.39,57,2.08),(12.65,55,1.57)],.24)
    finish()

def detective():
    start(3,'倒回半圈',114,5,36)
    # Three plus two. A plucked ostinato passes between the strings, then to bass clarinet.
    d=(38,[50,53,57,64]); c=(36,[50,53,57,62]); b=(35,[47,53,57,62]); a=(33,[49,55,58,64])
    g=(31,[46,53,57,62]); f=(29,[48,52,57,60]); e=(28,[46,50,55,62]); bb=(34,[50,53,57,60])
    cs=(37,[49,55,58,64]); eb=(39,[51,55,58,62]); asus=(33,[50,52,55,62])
    changes=[d,c,b,a,d,c,g,a, bb,f,e,a,d,cs,c,b, g,bb,eb,asus,d,c,b,a, bb,f,g,asus,d,cs,c,b,g,e,asus,a]
    for i,(r,keys) in enumerate(changes):
        at=i*5
        spare=i in (3,7,15,16,17,18,19,27,34,35)
        note('upright',at,r,1.13,.223,-.03)
        if not spare:
            note('upright',at+3,keys[1]-12,.95,.151,.02)
            if i%4 in (1,2):note('upright',at+4.47,changes[i+1][0]+1,.33,.099)
        order=[(0,0),(1.01,1),(1.51,2),(2.52,3),(3.04,2),(4.04,1)] if i%2==0 else [(0,0),(.51,2),(1.52,1),(2,0),(3.03,2),(4.58,1)]
        if 8<=i<12 or 24<=i<28:order=[(.52,1),(1.54,2),(2.53,3),(3.53,2),(4.03,0)]
        if spare:order=[(.02,0),(1.5,2),(3.03,1)]
        if 16<=i<=18:order=[(3.03,2),(4.52,1)]
        for beat,k in order:
            note('pluck',at+beat,keys[k],.31,.093 if k<2 else .068,-.30+.16*k)
        if i<4 or 16<=i<=19 or 24<=i<27 or i>32:
            stack('strings',at+.22,keys[1:],4.41,.044,-.21,.043)
        else:
            stack('strings',at+2.05,keys[1:],1.28,.027,.31,.018)
        if not spare:
            for t in (0,1.54,3.02):hit(at+t,'ride',.017 if t else .024,.32)
            hit(at+2.61,'brush',.006,-.4)
            if 8<=i<16 or 20<=i<34:
                hit(at+3.04,'rim',.067,-.29)
                hit(at+4.52,'sh',.054,.41)
                hit(at+.01,'k',.076)
        if i in (3,11,15,19,23,27,31,35):
            hit(at+3.67,'brush',.014,.26)
            note('glass',at+4.05,keys[1]+12,.72,.042,.38)
    motif=[(.05,69,.73),(1.06,65,.36),(1.54,64,1.09),(3.54,62,.82),(6.04,57,.36),(6.58,62,1.04),
           (10.03,65,1.58),(12.49,64,.48),(13.11,62,.83),(15.05,61,1.78)]
    phrase('glass',0,.077,motif,.18)
    phrase('reed',4,.096,[(.05,50,1.56),(2,53,.56),(3.03,57,1.52),(6.6,55,.64),(8.02,53,1.16),
                           (10.02,50,1.48),(13.05,46,1.03),(15.11,49,2.08)],-.13)
    phrase('felt',8,.092,[(.04,57,1.1),(1.56,60,.65),(3.02,62,1.46),(5.54,64,1.28),
                             (8.56,60,.56),(10.04,58,1.86),(13.11,55,1.33),(15.58,52,.79),(18.09,49,1.24)],.2)
    phrase('glass',12,.069,motif[:5]+[(6.58,61,1.41),(10.06,60,1.35),(13.09,62,.66),(15.11,59,1.89)],.24)
    phrase('reed',16,.097,[(.09,50,2.02),(3.05,53,1.53),(5.12,57,2.35),(8.01,58,1.18),
                             (10.12,55,1.73),(12.61,51,.62),(13.56,50,1.08),(15.09,52,2.65)],-.14)
    phrase('felt',20,.086,motif,-.06)
    phrase('reed',24,.088,[(.04,53,.98),(1.55,57,.86),(3.04,58,1.51),(5.12,60,1.96),
                            (8.07,57,1.12),(10.13,55,1.38),(13.02,50,.91),(15.06,52,2.77)],-.12)
    phrase('glass',28,.067,motif[:4]+[(5.51,61,1.23),(8.08,57,.78),(10.08,60,1.54),(13.04,57,1.25),
                                    (15.1,59,2.16),(20.07,58,1.3),(23.08,57,1.32),(25.12,55,2.11),
                                    (30.07,52,2.61),(35.06,49,2.76)],.16)
    finish()

def air():
    start(4,'红灯亮起',100,4,40)
    # 1980s analogue broadcast bed. The three notes of the ident stay clear
    # of the gated kit. Its repeating pulse retreats under the spoken section.
    a=(33,[52,57,59,61]); e=(28,[47,52,56,59]); f=(30,[49,52,57,61]); d=(38,[50,54,57,64])
    c=(37,[49,52,56,59]); b=(35,[50,54,57,61]); em=(40,[52,56,59,66]); es=(28,[47,52,57,59])
    g=(31,[50,55,59,62]); x=(32,[47,52,56,64])
    changes=[a,e,f,d,a,e,b,es, f,d,a,e,f,d,b,c, d,e,c,f,b,d,es,e,
             a,x,f,d,b,c,d,e, f,d,a,x,b,d,es,e]
    for i,(base,keys) in enumerate(changes):
        at=i*4
        openup=i in (0,1,7,15,16,17,18,19,23,31,38,39)
        bass=base-12 if base>=36 else base
        high=i in (0,4,8,12,20,24,28,32,36)
        stack('poly',at+.04,keys,2.87 if openup else 1.9,.042,-.21,.006)
        stack('cloud',at+.21,keys[1:],3.65,.033,.24)
        if not openup and i%2:stack('poly',at+2.54,keys[-3:],1.07,.038,.06)
        if i not in (0,1,16,17,39):
            pattern=[0,12,0,7,0,12,0,7] if i%2==0 else [0,7,12,0,0,12,7,12]
            for j,diff in enumerate(pattern):
                if openup and j>3:continue
                note('pulse',at+j*.5,bass+diff,.37,[.169,.076,.096,.086,.128,.077,.089,.078][j],0)
        else:note('thumb',at,bass,3.02,.149)
        if i not in (0,1,16,17,18,19,39):
            # Wide arpeggiator with one rest for every four keystrokes.
            for j,h in enumerate([0,1,3,2,1,2,0,3]):
                if (j+i)%4==0 or (openup and j>=4):continue
                m=keys[h]+(12 if 8<=i<16 or 24<=i<32 else 0)
                note('run',at+.25+j*.5,m,.25,.034 if j%3 else .046,.38*(-1)**j)
        if i not in (0,1,16,17,18,19,39):
            for t in ([0,2] if i<8 or openup else [0,1,2,3]):
                hit(at+t,'k',.208 if not t%2 else .154)
            for t in (1.01,3.01):
                if openup and t>2:continue
                hit(at+t,'sn',.121)
                hit(at+t+.009,'clap',.064,-.17)
            for t in (.50,1.50,2.50,3.50):
                if not openup:hit(at+t,'open' if t==3.5 and i%2 else 'hh',.052,.29)
            if 7<i<16 or 23<i<32:
                for t in (.25,1.25,2.75,3.25):hit(at+t,'hh',.025,-.34)
        if i in (7,15,23,31):
            for j,t in enumerate([2.52,3.03,3.54,3.76]):hit(at+t,'sn' if j%2 else 'tom',.082+.015*j,-.31+.16*j)
        if high:hit(at,'crash',.036,.12)
    ident=[(.024,64,.51,1),(.67,69,.51,1),(1.46,73,1.77,1,-.41),(4.05,71,1.17),(5.53,68,1.29)]
    phrase('saw',0,.113,ident)
    phrase('glass',0,.034,[(.024,76,.49),(.67,81,.56),(1.46,85,1.14)],-.22)
    phrase('poly',2,.052,[(.07,69,2.11),(4.02,66,1.17),(6.04,64,1.35),(8.03,61,2.57),
                           (13.56,59,.74),(16.06,62,1.89),(19.12,61,.71),(20.12,59,1.96)],.26)
    # Short interjections leave room for the programme text.
    phrase('saw',8,.049,[(.04,61,.56),(1.02,64,.51),(1.78,66,1.5),(5.57,64,1.32),(8.04,61,1.37),
                          (12.53,59,1.39),(16.02,57,2.19),(19.53,61,.42),(20.06,62,1.56),
                          (23.58,61,.4),(24.08,59,1.32),(28.11,56,1.63)],.17)
    phrase('glass',16,.058,[(.48,66,1.09),(2.04,69,.84),(3.52,73,1.03),(5.58,71,1.55),
                             (8.04,68,1.56),(10.59,64,1.05),(12.12,61,2.01),
                             (16.05,62,.79),(17.55,66,1.29),(20.07,64,1.42),(22.08,62,1.19),(24.06,59,2.71)],-.09)
    phrase('saw',24,.077,ident[:3]+[(4.06,76,1.48),(6,71,.84),(8.05,73,2.05),
                                    (12.55,69,1.63),(16.04,66,1.01),(17.52,64,.53),(18.29,62,.84),
                                    (20.56,61,1.44),(24.05,62,1.38),(26.09,66,1.15),(28.06,64,1.91)])
    phrase('poly',32,.047,[(.08,61,1.63),(3.59,64,.49),(4.04,66,2.05),(8.06,64,1.67),
                             (12.18,59,1.67),(16.04,57,1.84),(20.06,54,1.74),(24.13,56,2.67)],-.23)
    finish()

if __name__=='__main__':
    parts=[city,lofi,detective,air]
    for i in (list(map(int,sys.argv[1:])) or range(1,len(parts)+1)):
        parts[i-1]()
