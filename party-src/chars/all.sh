#!/bin/bash
cd "$(dirname "$0")"; O=../../party/c
for k in "frog bear mouse otter" "rabbit penguin sheep dragon" "cat fox panda" "seal hedge owl" "toto koro"; do OMP_NUM_THREADS=1 python3 make.py $O $k >/dev/null & done; wait
