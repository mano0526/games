# web/mats.js を 作る：下の層（はげた所に 出る物）・でこぼこの深さ・色を 付けられるか
from mats import MATS,ID
U={'paint':'rust','steel':'rust','planks':'oldwood','plaster':'conc','wall':'conc','peel':'brick','corr':'rust','plate':'rust','deck':'oldwood'}
H=dict(street=.012,sett=.03,mosaic=.02,plaza=.010,brick=.018,stone=.05,rock=.06,slate=.02,tile=.03,shingle=.02,plate=.004,oldwood=.012,darkwood=.012,gravel=.02,grass=.03,mud=.03,leaves=.03,bark=.03,corr=.0,planks=.006,deck=.008)
sz=[m[2] for m in MATS]
open('../web/mats.js','w').write('// blender/mkmats.py が 作る。直接 いじらない\nexport const NL=%d;\nexport const NAMES=%s;\nexport const UND=%s;\nexport const HGT=%s;\nexport const TINT=%s;\n'%(len(MATS),str([m[0] for m in MATS]),str([ID[U[m[0]]] if m[0] in U else -1 for m in MATS]),str([H.get(m[0],0) for m in MATS]),str([m[3] for m in MATS])))
