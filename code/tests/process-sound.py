from pathlib import Path
import wave, numpy as np,json
root=Path(__file__).resolve().parents[2]; records=[]
for i,length in [(1,1.4),(2,.65),(3,2.1)]:
 src=root/'designed-sounds'/f'COMM2754-26t3-s4184957-A2w08-Serotonin-A1-Source-{i:02}.wav'
 with wave.open(str(src)) as w:
  sr=w.getframerate();ch=w.getnchannels();width=w.getsampwidth();assert width==2
  data=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,ch).astype(np.float64)/32768
 original_peak=float(np.max(np.abs(data))); original_duration=len(data)/sr
 # Keep the strongest region of each existing sound, add click-free fades, normalize the delivery export.
 mono=np.mean(data,axis=1); energy=np.convolve(mono**2,np.ones(min(2400,len(mono)))/min(2400,len(mono)),mode='same'); center=int(np.argmax(energy)); n=min(len(data),round(length*sr)); start=max(0,min(len(data)-n,center-round(n*.3)));data=data[start:start+n]
 fade=min(round(sr*.025),len(data)//4);data[:fade]*=np.linspace(0,1,fade)[:,None];data[-fade:]*=np.linspace(1,0,fade)[:,None]
 peak=np.max(np.abs(data));data*=10**(-3/20)/max(peak,1e-10)
 if sr!=48000:
  xp=np.arange(len(data))/sr; x=np.arange(round(len(data)*48000/sr))/48000;data=np.stack([np.interp(x,xp,data[:,c]) for c in range(ch)],axis=1);sr=48000;data*=10**(-3/20)/np.max(np.abs(data))
 out=(np.clip(data,-1,1)*32767).round().astype('<i2');name=f'COMM2754-26t3-s4184957-A2w08-Serotonin-A1-Improved-{i:02}.wav'
 with wave.open(str(root/'designed-sounds'/name),'wb') as w:w.setnchannels(ch);w.setsampwidth(2);w.setframerate(sr);w.writeframes(out.tobytes())
 records.append({'file':name,'source':src.name,'source_duration_s':original_duration,'source_peak_dbfs':round(20*np.log10(max(original_peak,1e-10)),3),'trim_start_s':round(start/48000,3),'duration_s':round(len(out)/sr,3),'sample_rate':sr,'peak_dbfs':round(20*np.log10(np.max(np.abs(out.astype(float)))/32768),3),'processing':'Strongest-region trim, 25 ms boundary fades, peak normalization; prototype sound role requires artist review.'})
(root/'designed-sounds/COMM2754-26t3-s4184957-A2w08-Serotonin-Sound-Audit.json').write_text(json.dumps(records,indent=2))
print(json.dumps(records,indent=2))
