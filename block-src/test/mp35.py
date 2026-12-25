# mp30 を「合図が とどかない」つもりで：大穴で だれも 取り残されない
import os, sys, runpy
sys.argv = ['mp30.py', 'lost']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mp30.py'), run_name='__main__')
