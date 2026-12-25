cd "$(dirname "$0")"; export MODE=bake GAKE_OUT=/tmp/gake
one(){ WHO=$1 SZ=${2:-2048} timeout 3000 python3 chars.py > /tmp/gake/bake_$1.txt 2>&1; echo "end $1 $?" >> /tmp/gake/bake.log; }
(one shigure; one nagi)& (one kurogane; one hibana; one lift 1024; one bell 1024)& wait
