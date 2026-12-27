from head import *;from cv import Cv
ST=['curtain','spiky','swept','shag','long','bob','pony','mohawk','slick','dreads','afro','twin','bun','buzz','bald']
C_=Cv(5*300,3*340);HT=hairtex()
HC=['#4a3a6e','#c9502c','#e0b04a','#33333f','#a03038','#3f6f78','#d98a4a','#58a05a','#2c2a36','#6a4630','#30242c','#e29ab0','#7a4a2c','#8a6a4a','#444444']
SK=['#f0c4a0','#e2a67c','#c98a5c','#8a5638','#5e3a2a']
for i,s in enumerate(ST):
    fem=s in('long','bob','pony','twin','bun');sk=SK[i%5];hc=HC[i]
    H=head(fem,jaw=[0,.4,-.3,.6,0][i%5],chin=[0,.4,0,.6,-.4][(i*3)%5]);H['tex']=face(sk,['#3f7ab0','#4a9a5a','#9a6a30','#7a4a9a'][i%4],hc,fem,mood=[.6,1,.2,-.2][i%4],stub=[0,0,1,2,0,0,0,1,4,0,3,0,0,1,2][i] if not fem else 0,scar=[0,1,0,3,0,0,0,2,0,0,0,0,0,0,1][i],mouth=[0,1,1,0,0,3,0,2,0,1,0,1,0,3,0][i],lips='#b04a4a' if fem else None)
    a=[.45,-.5,.3,1.2,.5][i%5];x,y=(i%5+.5)*300,(i//5+1)*340-90;C_.part(H,a,x,y,200,ink=.011)
    h=hair(s,3)
    if h:h['tex']=tint(HT,hc);C_.part(h,a,x,y,200,ink=.011)
C_.save('/tmp/hd.jpg')
print({s:(len(hair(s)['F']) if hair(s) else 0) for s in ST},len(H['F']))
