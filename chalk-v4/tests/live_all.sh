#!/bin/bash
# records the four example cards one after another through Gemini, then replays each and screenshots it
cd "$(dirname "$0")"
for d in kinematics quadratics water transformer; do
  python3 run_live.py $d record --max 1500 > live/$d-record.log 2>&1
  python3 run_live.py $d replay --max 900 > live/$d-replay.log 2>&1
done
echo ALLDONE > live/ALLDONE
