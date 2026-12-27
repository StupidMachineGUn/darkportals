# $1 = start idx, $2 = end idx, $3 = out, $4 = frames into attack
python3 lab.py "[$(for i in $(seq $1 $2); do echo "('LAB.S.group=LAB.HEROES[$i].st.group;LAB.setSel($i);LAB.S.dist=9;LAB.S.shake=0;LAB.S.yaw=.5;LAB.S.pitch=.2;LAB.HEROES.forEach(h=>{h.act=null;h.q=null});LAB.step(1/60,30)','/tmp/d$i.png'),('LAB.press(\"atk\");LAB.step(1/60,$4)','/tmp/e$i.png'),"; done)]" && python3 -c "
import sys
from PIL import Image,ImageDraw
a,b=$1,$2;n=b-a+1
W=Image.new('RGB',(n*260,2*330),(30,36,48))
for k,i in enumerate(range(a,b+1)):
  for j,p in enumerate('de'):W.paste(Image.open(f'/tmp/{p}{i}.png').crop((248,0,752,640)).resize((260,330)),(k*260,j*330))
W.save('$3')"
