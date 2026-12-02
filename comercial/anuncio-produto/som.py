# Som do Story S1: batida leve 100 bpm, varridas nos cortes, toques nas linhas, sino no GRÁTIS, clique no botão.
import numpy as np, wave, sys
sr=44100; D=15; n=D*sr; a=np.zeros(n); rng=np.random.default_rng(3)
def put(t,x,v=1):
    i=int(t*sr); m=min(len(x),n-i); a[i:i+m]+=v*x[:m]
def env(l,k): x=np.arange(int(l*sr))/sr; return x,np.exp(-x*k)
def tom(f,l=.2,k=18):
    x,e=env(l,k); return np.sin(2*np.pi*f*x)*e
def kick():
    x,e=env(.35,9); return np.sin(2*np.pi*(50+90*np.exp(-x*40))*x)*e
def hat():
    x,e=env(.05,90); return rng.standard_normal(len(x))*e*.5
def whoosh(l=.55):
    x=np.arange(int(l*sr))/sr; r=rng.standard_normal(len(x)); s=np.zeros_like(r)
    for i in range(1,len(r)):
        c=.02+.25*np.sin(np.pi*i/len(r))**2; s[i]=s[i-1]+c*(r[i]-s[i-1])
    return s*np.sin(np.pi*x/l)**2*1.6
bpm=100; b=60/bpm
for k in range(int(D/b)):
    t=k*b
    if t>14.3: break
    put(t,kick(),.32 if k%2==0 else .16); put(t+b/2,hat(),.08)
# baixo e acorde suave
x=np.arange(n)/sr; prog=[(44,[175,220,262]),(49,[196,247,294]),(55,[220,262,330]),(41,[165,208,262])]
for k in range(int(D/(4*b))+1):
    t0=k*4*b; bf,ac=prog[k%4]; i0=int(t0*sr); m=min(int(4*b*sr),n-i0)
    if m<=0: break
    xx=np.arange(m)/sr; ev=np.minimum(1,xx*8)*np.exp(-xx*.6)
    a[i0:i0+m]+=.12*np.sin(2*np.pi*bf*xx)*ev
    for f in ac: a[i0:i0+m]+=.05*np.sin(2*np.pi*f*xx)*ev*(1+.3*np.sin(2*np.pi*.5*xx))
Q=[0,3,6,9.5,12.5]
for t in Q[1:]: put(t-.3,whoosh(),.22)
for q,t0 in enumerate(Q):
    for k in range(4): put(t0+.12+k*.12,tom(620+k*110,.14,22),.07)
for k in range(9): put(Q[2]+1.0+k*.09+.14,tom(1240,.08,35),.05)   # viradas da grade
for f in (1047,1319,1568,2093): put(Q[3]+.55,tom(f,1.2,3),.12)     # sino GRÁTIS
put(Q[4]+1.25,tom(1240,.06,60),.15); put(Q[4]+1.25,kick(),.3)       # clique do botão
fade=np.clip((D-x)/1.0,0,1); a*=fade
a=a/np.abs(a).max()*.85
w=wave.open(sys.argv[1],'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767).astype('<i2').tobytes()); w.close()
