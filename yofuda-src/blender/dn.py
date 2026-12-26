# OIDN（Blender に入っている物）を直接よんで、焼いた光の絵の ザラつきを取る
import ctypes as C, glob, os, sys, numpy as np, importlib.util
def lib():
    d=os.path.dirname(importlib.util.find_spec('bpy').origin)+'/lib'
    for n in('libtbb.so.12',): 
        for f in glob.glob(f'{d}/{n}*'): C.CDLL(f,C.RTLD_GLOBAL)
    L=C.CDLL(glob.glob(f'{d}/libOpenImageDenoise.so.2')[0],C.RTLD_GLOBAL)
    for n,r,a in(('oidnNewDevice',C.c_void_p,[C.c_int]),('oidnCommitDevice',None,[C.c_void_p]),('oidnNewFilter',C.c_void_p,[C.c_void_p,C.c_char_p]),('oidnSetSharedFilterImage',None,[C.c_void_p,C.c_char_p,C.c_void_p,C.c_int]+[C.c_size_t]*5),('oidnSetFilterBool',None,[C.c_void_p,C.c_char_p,C.c_bool]),('oidnCommitFilter',None,[C.c_void_p]),('oidnExecuteFilter',None,[C.c_void_p]),('oidnGetDeviceError',C.c_int,[C.c_void_p,C.POINTER(C.c_char_p)])): f=getattr(L,n); f.restype=r; f.argtypes=a
    return L
def oidn(a):
    L=lib(); a=np.ascontiguousarray(a,np.float32); o=np.zeros_like(a); h,w=a.shape[:2]; D=L.oidnNewDevice(1); L.oidnCommitDevice(D); f=L.oidnNewFilter(D,b'RT'); L.oidnSetFilterBool(f,b'hdr',True)
    L.oidnSetSharedFilterImage(f,b'color',a.ctypes.data,3,w,h,0,0,0); L.oidnSetSharedFilterImage(f,b'output',o.ctypes.data,3,w,h,0,0,0); L.oidnCommitFilter(f); L.oidnExecuteFilter(f); m=C.c_char_p(); e=L.oidnGetDeviceError(D,C.byref(m)); assert e==0,m.value; return o
if __name__=='__main__': a=np.load(sys.argv[1]); r=oidn(a); print(a.mean(),r.mean()); np.save(sys.argv[2],r)
