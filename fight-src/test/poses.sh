# 技と状態の姿勢を ぜんぶ撮る： sh test/poses.sh キャラ番号 出力の頭
cd "$(dirname "$0")/..";a(){ timeout 100 node test/pose.cjs $3_$1.jpg $4 $2; }
a a l,m,h,hp,lk,mk,dl,dm $2 $1 & a b dh,fm,clp,cmp,chp,jh,jhp,jmk $2 $1 & a c n,f,d,b,k,s1,s2,s3 $2 $1 & wait
