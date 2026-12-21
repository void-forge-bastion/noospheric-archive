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
W,H=900,650
surf=f(E,'eglCreatePbufferSurface',P,P,P,c.POINTER(I))(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=f(E,'eglCreateContext',P,P,P,P,c.POINTER(I))(d,cfg,None,(I*3)(0x3098,2,0x3038))
assert f(E,'eglMakeCurrent',U,P,P,P,P)(d,surf,surf,ctx)
root=Path(__file__).resolve().parent.parent
qa=Path(os.environ.get('QA_DIR',root/'.qa-cp008'))
s=(root/'js/bastion-3d.js').read_text()
vs=re.search(r'const vs=`(.*?)`;',s,re.S)[1]
fs=re.search(r'const fs=`(.*?)`;',s,re.S)[1]
fs=re.sub(r'\$\{.*?\}', 'highp',fs)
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
attr={x:f(G,'glGetAttribLocation',I,U,c.c_char_p)(p,x.encode()) for x in ['p','n','c','e','X','A']}
uni={x:f(G,'glGetUniformLocation',I,U,c.c_char_p)(p,x.encode()) for x in ['P','V','T','Mode','Link','Cloud','Eye','WorldTex']}
gen=f(G,'glGenBuffers',None,I,c.POINTER(U));bind=f(G,'glBindBuffer',None,U,U);data=f(G,'glBufferData',None,U,c.c_ssize_t,P,U)
J=json.loads((qa/'scenes.json').read_text());buffers={}
for name,n in J['mesh'].items():
 b=U();gen(1,c.byref(b));bind(0x8892,b);raw=(qa/(name+'.bin')).read_bytes();buf=c.create_string_buffer(raw);data(0x8892,len(raw),buf,0x88E4);buffers[name]=(b,int(n))
b=U();f(G,'glGenTextures',None,I,c.POINTER(U))(1,c.byref(b));f(G,'glBindTexture',None,U,U)(0x0DE1,b)
raw=(qa/'world.bin').read_bytes();buf=c.create_string_buffer(raw);f(G,'glTexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,512,512,0,0x1908,0x1401,buf)
for param,val in [(0x2800,0x2601),(0x2801,0x2703),(0x2802,0x2901),(0x2803,0x2901)]:f(G,'glTexParameteri',None,U,U,I)(0x0DE1,param,val)
f(G,'glGenerateMipmap',None,U)(0x0DE1)
f(G,'glUniform1i',None,I,I)(uni['WorldTex'],0)
f(G,'glViewport',None,I,I,I,I)(0,0,W,H)
enable=f(G,'glEnable',None,U);disable=f(G,'glDisable',None,U);enable(0x0B71)
enableA=f(G,'glEnableVertexAttribArray',None,U);vert=f(G,'glVertexAttribPointer',None,U,I,U,B,I,P)
for a in ['p','n','c','e']:enableA(attr[a])
v4=f(G,'glVertexAttrib4f',None,U,F,F,F,F);v2=f(G,'glVertexAttrib2f',None,U,F,F)
mat=f(G,'glUniformMatrix4fv',None,I,I,B,c.POINTER(F));u1=f(G,'glUniform1f',None,I,F);u3=f(G,'glUniform3f',None,I,F,F,F);draw=f(G,'glDrawArrays',None,U,I,I)
blend=f(G,'glBlendFunc',None,U,U);depth=f(G,'glDepthMask',None,B)
for scene in J['scenes']:
 f(G,'glClearColor',None,F,F,F,F)(.015,.022,.035,1);f(G,'glClear',None,U)(0x4100)
 mat(uni['P'],1,0,(F*16)(*scene['proj']));mat(uni['V'],1,0,(F*16)(*scene['view']));u1(uni['T'],scene['time']);u1(uni['Link'],1);u1(uni['Cloud'],1);u3(uni['Eye'],*scene['eye'])
 for name,pose,mode in scene['list']:
  if mode==3:enable(0x0BE2);blend(0x0302,0x0303);depth(0);enable(0x0B44);f(G,'glCullFace',None,U)(0x0405)
  if mode==1:enable(0x0BE2);blend(0x0302,1);depth(0)
  b,n=buffers[name];bind(0x8892,b)
  for name2,size,offset in [('p',3,0),('n',3,12),('c',3,24),('e',1,36)]:vert(attr[name2],size,0x1406,0,40,P(offset))
  v4(attr['X'],*pose[:4]);v2(attr['A'],*pose[4:]);u1(uni['Mode'],mode);draw(4,0,n)
  if mode in (1,3):disable(0x0BE2);disable(0x0B44);depth(1)
 f(G,'glFinish',None)();err=f(G,'glGetError',U)();assert not err,hex(err)
 pixels=(B*(W*H*4))();f(G,'glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,pixels)
 im=Image.frombytes('RGBA',(W,H),bytes(pixels)).transpose(Image.Transpose.FLIP_TOP_BOTTOM);im.save(qa/(scene['name']+'.png'))
 print('PASS native shader render:',scene['name'])
