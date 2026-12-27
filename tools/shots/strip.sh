# idx move frames(list) yaw out
python3 lab.py "[('LAB.S.group=LAB.HEROES[$1].st.group;LAB.setSel($1);LAB.S.camY=1;LAB.S.dist=9;LAB.S.yaw=$4;LAB.S.pitch=.14;LAB.step(1/60,60)','/tmp/s_0.png'),$(p=0;for f in $3; do echo "('$([ $p = 0 ] && echo "LAB.start(LAB.HEROES[$1],\"$2\");")LAB.step(1/60,$((f-p)))','/tmp/s_$f.png'),";p=$f;done)]" && python3 -c "
from PIL import Image
fs=[0]+[int(x) for x in '$3'.split()]
W=Image.new('RGB',(len(fs)*260,330))
for k,f in enumerate(fs):W.paste(Image.open(f'/tmp/s_{f}.png').crop((240,0,760,640)).resize((260,320)),(k*260,0))
W.save('$5')"
