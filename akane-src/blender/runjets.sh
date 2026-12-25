cd "$(dirname "$0")"; for w in yata nosu; do WHO=$w nice python3 jet.py > $AK_OUT/$w.log 2>&1; WHO=$w nice python3 jetpaint.py > $AK_OUT/$w.p.log 2>&1; touch $AK_OUT/$w.done; done
