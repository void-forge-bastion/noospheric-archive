import ctypes as c, os, re, json
from pathlib import Path
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless'
E=c.CDLL('libEGL.so.1');G=c.CDLL('libGLESv2.so.2')
I=c.c_int; P=c.c_void_p; U=c.c_uint; F=c.c_float; B=c.c_ubyte
def f(lib,n,r,*a):
 fn=getattr(lib,n);fn.restype=r;fn.argtypes=a;return fn
d=f(E,'eglGetDisplay',P,P)(None);a=I();b=I()
assert f(E,'eglInitialize',U,P,c.POINTER(I),c.POINTER(I))(d,c.byref(a),c.byref(b))
assert f(E,'eglBindAPI',U,U)(0x30A0)
cfg=P();n=I();attrs=(I*13)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038)
assert f(E,'eglChooseConfig',U,P,c.POINTER(I),c.POINTER(P),I,c.POINTER(I))(d,attrs,c.byref(cfg),1,c.byref(n)) and n.value
W,H=680,650
surf=f(E,'eglCreatePbufferSurface',P,P,P,c.POINTER(I))(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=f(E,'eglCreateContext',P,P,P,P,c.POINTER(I))(d,cfg,None,(I*3)(0x3098,2,0x3038))
assert f(E,'eglMakeCurrent',U,P,P,P,P)(d,surf,surf,ctx)
root=Path(__file__).resolve().parent.parent
qa=Path(os.environ.get('QA_DIR',root/'.qa-cp009'))
s=(root/'js/planet-explorer.js').read_text()
vs=re.search(r"const VS='(.*?)';",s,re.S)[1]
fs=re.search(r'const FS=`(.*?)`;',s,re.S)[1]
p=f(G,'glCreateProgram',U)()
for typ,src in [(0x8B31,vs),(0x8B30,fs)]:
 sh=f(G,'glCreateShader',U,U)(typ)
 src=c.c_char_p(src.encode());f(G,'glShaderSource',None,U,I,c.POINTER(c.c_char_p),c.POINTER(I))(sh,1,c.byref(src),None)
 f(G,'glCompileShader',None,U)(sh);v=I();f(G,'glGetShaderiv',None,U,U,c.POINTER(I))(sh,0x8B81,c.byref(v))
 if not v.value:
  log=c.create_string_buffer(4096);f(G,'glGetShaderInfoLog',None,U,I,c.POINTER(I),c.c_char_p)(sh,4096,None,log);raise RuntimeError(log.value)
 f(G,'glAttachShader',None,U,U)(p,sh)
f(G,'glLinkProgram',None,U)(p);v=I();f(G,'glGetProgramiv',None,U,U,c.POINTER(I))(p,0x8B82,c.byref(v))
if not v.value:
 log=c.create_string_buffer(4096);f(G,'glGetProgramInfoLog',None,U,I,c.POINTER(I),c.c_char_p)(p,4096,None,log);raise RuntimeError(log.value)
f(G,'glUseProgram',None,U)(p)
print('PASS: GLSL compiled and linked')

attr=f(G,'glGetAttribLocation',I,U,c.c_char_p)(p,b'p')
uni={x:f(G,'glGetUniformLocation',I,U,c.c_char_p)(p,x.encode()) for x in ['res','eye','fw','rt','up','clock','spin','clouds','zoom','ruin','world']}
buf=U();f(G,'glGenBuffers',None,I,c.POINTER(U))(1,c.byref(buf));f(G,'glBindBuffer',None,U,U)(0x8892,buf)
f(G,'glBufferData',None,U,c.c_ssize_t,P,U)(0x8892,24,(F*6)(-1,-1,3,-1,-1,3),0x88E4)
f(G,'glEnableVertexAttribArray',None,U)(attr);f(G,'glVertexAttribPointer',None,U,I,U,B,I,P)(attr,2,0x1406,0,0,None)
tex=U();f(G,'glGenTextures',None,I,c.POINTER(U))(1,c.byref(tex));f(G,'glBindTexture',None,U,U)(0x0DE1,tex)
raw=(qa/'world.bin').read_bytes();buf=c.create_string_buffer(raw);f(G,'glTexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,512,512,0,0x1908,0x1401,buf)
for param,val in [(0x2800,0x2601),(0x2801,0x2601),(0x2802,0x2901),(0x2803,0x812F)]:f(G,'glTexParameteri',None,U,U,I)(0x0DE1,param,val)
f(G,'glUniform1i',None,I,I)(uni['world'],0)
f(G,'glViewport',None,I,I,I,I)(0,0,W,H)
import math
def norm(a):
 l=math.sqrt(sum(x*x for x in a));return [x/l for x in a]
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def direction(a,b):return [math.cos(a)*math.sin(b),math.sin(a),math.cos(a)*math.cos(b)]
def render(name,lat,lon,dist,cloud=1,ruin=1,spin=0):
 lat,lon=math.radians(lat),math.radians(lon);near=max(0,min(1,(1.8-dist)/.65));eye=[x*dist for x in direction(max(-1.55,min(1.55,lat-near*.092)),lon+spin*.85)];target=[x*near for x in direction(lat,lon+spin*.85)];fw=norm([a-b for a,b in zip(target,eye)]);rt=norm(cross(fw,[0,1,0]));up=norm(cross(rt,fw))
 f(G,'glUniform2f',None,I,F,F)(uni['res'],W,H)
 for k,v in dict(eye=eye,fw=fw,rt=rt,up=up).items():f(G,'glUniform3f',None,I,F,F,F)(uni[k],*v)
 for k,v in dict(clock=spin*100,spin=spin,clouds=cloud,zoom=dist,ruin=ruin).items():f(G,'glUniform1f',None,I,F)(uni[k],v)
 f(G,'glDrawArrays',None,U,I,I)(4,0,3);f(G,'glFinish',None)();assert f(G,'glGetError',U)()==0
 pixels=(B*(W*H*4))();f(G,'glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,pixels)
 img=Image.frombytes('RGBA',(W,H),bytes(pixels)).transpose(Image.Transpose.FLIP_TOP_BOTTOM);img.save(qa/(name+'.png'));print('PASS',name)
for x in [('globe',13,0,3.4),('north',89.4,0,1.74),('south',-89.4,0,1.74),('capital',16,0,1.11),('vent04',8,24,1.10),('iron',33,-50,1.1),('iron-before',33,-50,1.1,1,0),('capital-rotated',16,0,1.11,1,1,.05)]:render(*x)
