import subprocess, json, re, sys, numpy as np
sys.path.insert(0,'scripts'); import build as B
from PIL import Image, ImageDraw, ImageFont
F=f'{B.OUT}/SwapIt_reel_9x16_1080x1920_24fps.mp4'
pr=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',F],capture_output=True,text=True).stdout)
for s in pr['streams']:
    keys=['codec_name','profile','width','height','pix_fmt','r_frame_rate','nb_frames','color_primaries','color_transfer','color_space','color_range','sample_rate','channels','bit_rate','duration']
    print(s['codec_type'],{k:s.get(k) for k in keys if k in s})
print('format duration',pr['format']['duration'],'size MB',int(pr['format']['size'])/1e6)
head=open(F,'rb').read(64*1024); print('moov before mdat:',head.find(b'moov')!=-1 and (head.find(b'mdat')==-1 or head.find(b'moov')<head.find(b'mdat')))
o=subprocess.run(['ffmpeg','-nostats','-i',F,'-map','0:a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print('loudness:',' '.join(re.findall(r'(I:\s+[-\d.]+ LUFS|Peak:\s+[-\d.]+ dBFS|LRA:\s+[-\d.]+ LU)',o.split('Summary')[-1])))
# cut detection on final
raw=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf','scale=108:192','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(raw,np.uint8).reshape(-1,192,108,3).astype(np.float32)
d=np.abs(np.diff(f,axis=0)).mean(axis=(1,2,3))
det=[i+1 for i in range(len(d)) if d[i]>20]
exp=[B.SHOT_START[k] for k in range(2,13)]
print('frames',len(f),'detected cuts',det); print('expected     ',exp, 'MATCH' if det==exp else 'MISMATCH')
# contact sheet from the final file
sel='+'.join(f'eq(n,{x})' for c in exp for x in (c-1,c))
raw=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf',f"select='{sel}',scale=270:480",'-vsync','0','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
im=np.frombuffer(raw,np.uint8).reshape(-1,480,270,3)
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
except Exception: font=fb=None
cols=4; rows=3; cw=2*270+30; ch=480+70
S=Image.new('RGB',(cols*cw+30,rows*ch+90),(14,14,14)); d0=ImageDraw.Draw(S)
d0.text((30,22),'SWAP IT reel  /  cut frames, last frame out | first frame in  (from final MP4)',fill=(235,235,235),font=fb)
beat=lambda b: B.beat_tl(b)
for k in range(11):
    c=exp[k]; r,cc=divmod(k,cols); x=30+cc*cw; y=70+r*ch
    S.paste(Image.fromarray(im[2*k]),(x,y+46)); S.paste(Image.fromarray(im[2*k+1]),(x+272,y+46))
    sh=B.SHOTS[k]; nx=B.SHOTS[k+1]; snap=(k+1) in B.SNAP_CUTS
    off=(c/24-beat(B.CUT_BEATS[k]))*1000
    d0.text((x,y),f"CUT {k+1}>{k+2}  {'SNAP' if snap else 'location'}  TL {c} ({c/24:.3f}s)  beat {B.CUT_BEATS[k]} {off:+.0f}ms",fill=(255,214,90) if snap else (200,200,200),font=font)
    d0.text((x,y+22),f"{sh[2]}{sh[4] if k!=5 else 297} out  |  {nx[2]}{nx[3]} in",fill=(150,150,150),font=font)
# end frame tile
r,cc=divmod(11,cols); x=30+cc*cw; y=70+r*ch
endf=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf',f"select='eq(n,{len(f)-1})',scale=270:480",'-vsync','0','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
S.paste(Image.fromarray(np.frombuffer(endf,np.uint8).reshape(480,270,3)),(x,y+46))
d0.text((x,y),f"END  TL {len(f)-1} last frame  beat 36 downbeat",fill=(200,200,200),font=font); d0.text((x,y+22),"A518, her smile",fill=(150,150,150),font=font)
S.save(f'{B.OUT}/contact_sheet_cuts.jpg',quality=92)
# switch-point stats from the final
def ss(n):
    o=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf',f"select='eq(n,{n})',signalstats,metadata=print:file=-",'-f','null','-'],capture_output=True,text=True).stdout
    return {k:float(v) for k,v in re.findall(r'signalstats\.(YLOW|YAVG|YHIGH|SATAVG|UAVG|VAVG)=([\d.]+)',o)}
print('switch out TL272', ss(272)); print('switch in  TL273', ss(273))
