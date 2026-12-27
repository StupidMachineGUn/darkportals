# idx speedstick out : 8 phases of run
python3 lab.py "[('LAB.S.group=LAB.HEROES[$1].st.group;LAB.setSel($1);LAB.S.camY=1;LAB.S.dist=9;LAB.S.pitch=.12;LAB.S.yaw=1.2;LAB.keys.KeyA=1;LAB.keys.ShiftLeft=$2;LAB.step(1/60,70)','/tmp/s_0.png'),$(for k in 1 2 3 4 5 6 7; do echo "('LAB.step(1/60,4)','/tmp/s_$k.png'),";done)]" && python3 -c "
from PIL import Image
W=Image.new('RGB',(2080,330))
for k in range(8):W.paste(Image.open(f'/tmp/s_{k}.png').crop((240,0,760,640)).resize((260,320)),(k*260,0))
W.save('$3')"
