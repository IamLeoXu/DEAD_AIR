"""Check decoded loops and assemble a minute of listening plus a separate soundtrack."""
import os,json,zipfile,subprocess,hashlib,wave
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[1]
work=root/'validation/v35'
exe=os.environ.get('FFMPEG','ffmpeg')
def decode(file):
    buf=subprocess.check_output([exe,'-v','error','-i',str(file),'-ac','2','-ar','44100','-f','f32le','-'])
    return np.frombuffer(buf,'<f4').reshape(-1,2)
def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()
def db(x):return float(20*np.log10(max(float(x),1e-9)))
def call(args):
    subprocess.run([exe,'-v','error','-y',*map(str,args)],check=True)
info=[]
preview=[]
with zipfile.ZipFile(root/'release/DEAD_AIR_OST_v3.5.0.zip','w') as z:
    for n in range(1,6):
        f=root/f'audio/bgm/{n}.mp3'
        data=decode(f)
        meta=(json.loads((work/f'music-{n}.json').read_text(encoding='utf8')) if n!=5 else dict(title='还剩七秒',seconds=64*60/72,bpm=72))
        peak=db(np.abs(data).max())
        sec=len(data)/44100
        boundary=float(np.max(np.abs(data[-1]-data[0])))
        rms=lambda y: np.mean(y*y)**.5
        silence=max(-db(rms(data[j:j+22050])) for j in range(0,len(data)-22049,22050))
        assert abs(meta['seconds']-sec)<.0001 and -12<peak<-.5 and silence<52
        if n==5:assert sha(f)==sha(root/'validation/backup-3.4.0/audio/bgm/5.mp3')
        else:
            with wave.open(str(work/f'{n}.wav'),'rb') as w:
                assert w.getnframes()==len(data)
            start=[5.215,6.42,2.61,0][n-1]
            excerpt=data[round(start*44100):round((start+15)*44100)].copy()
            excerpt[:882]*=np.linspace(0,1,882)[:,None]
            excerpt[-44100:]*=np.linspace(1,0,44100)[:,None]**1.4
            preview.append(excerpt)
        meta.update(number=n,seconds=sec,peak=peak,worst_half_second_rms=-silence,loop_step=boundary,sha256=sha(f))
        print(n,round(sec,2),round(peak,2),round(-silence,2),round(boundary,5))
        info.append(meta)
        z.write(f,arcname='%02d - %s.mp3'%(n,meta['title']))
with wave.open(str(work/'sampler.wav'),'wb') as w:
    w.setnchannels(2)
    w.setframerate(44100)
    w.setsampwidth(2)
    w.writeframes((np.concatenate(preview)*32767).astype('<i2').tobytes())
sampler=root/'release/DEAD_AIR_v3.5.0_60s.mp3'
call(['-i',work/'sampler.wav','-c:a','libmp3lame','-b:a','192k','-metadata','title=DEAD AIR · 四首配乐试听',sampler])
assert len(decode(sampler))==44100*60
with zipfile.ZipFile(root/'release/DEAD_AIR_OST_v3.5.0.zip') as z:
    assert z.testzip() is None and len(z.namelist())==5
(work/'audio-report.json').write_text(json.dumps(info,ensure_ascii=False,indent=2),encoding='utf8')
