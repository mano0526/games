import sys,importlib; sys.path.insert(0,'art'); m=importlib.import_module(sys.argv[1]); r=getattr(m,sys.argv[2])(); a=[int(v) for v in sys.argv[4:]]; r.view(sys.argv[3],*a)
