# カイリの 部品わけ（crease.py の 番号 → 材質）。V,F,comp,g,X,Y,Z,ax が ある所で exec する
M=['hair','skin','jacket','trim','shirt','pants','rubber','strap','metal','pack','packd','shoe','sole','lace','lens','frame','zip','patch','cord']; I={m:i for i,m in enumerate(M)}
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
# はじめは 場所で（こまかい かけら）
m[:]=I['strap']; m[Z>1.655]=I['hair']; m[(Z<.20)]=I['shoe']; m[(ax>.36)&(Z>1.1)]=I['trim']; m[(ax<.34)&(Z>1.07)&(Z<1.5)]=I['strap']
S('skin',174,403,61,480,299); S('jacket',102); S('trim',402,99,459,103,556,557,98); S('shirt',110,147); S('pants',23,27,13,295,36,37,314,571,121,307,309)
S('rubber',16,296,498,723); S('strap',22,34,24,26,303,46,492,493,583,133,594,595,856,854,627,630,626,419,928,414,879,621,625,420,421,154,107,137,838,123,104,109,567,731,835,390)
S('metal',112,614,909,31,494,509,561,316,732,592,585,269,270,274,20,611); S('pack',264,465); S('packd',273,265,266,267,466,467,468,964,695); S('shoe',0,282); S('packd',8,288)
S('lace',3,4,6,7,9,15,285,286,287,289,290,294); S('lens',153,428); S('frame',151,152,657,656); S('zip',118,159,116,366,343,353); S('patch',148,150,149,455,951,454,458,427,930); S('cord',67,958,960); S('trim',144,397,398,155)
hairp=(Z>1.62)&~np.isin(g,[174,151,152,153,428,657,656]); m[hairp&(np.isin(comp,[0]))]=I['hair']
sm=np.isin(comp,[13,20,35,37,14,15,16,41]); m[sm&~np.isin(g,[153,428])]=I['frame']; m[np.isin(comp,[42,9])]=I['strap']; m[np.isin(comp,[24,36,33,38,18])]=I['metal']; m[np.isin(comp,[23,12])]=I['metal']; m[np.isin(comp,[25])]=I['metal']; m[np.isin(comp,[1,53,54,55,56])]=I['cord']
kn=np.isin(g,[174]); m[(comp==0)&(Z>1.5)&(Z<1.62)&(ax<.075)&(Y<-.09)&(m==I['strap'])]=I['skin']

