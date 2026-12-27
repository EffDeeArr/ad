from people import *;from tw import show;from cv import Cv;from tg import tn
C_=Cv(8*200,440)
for i in range(1,9):
    M=troupe(i);show(M,C_,(i-.5)*200,425,20,.5,face('#e2a67c','#4a8a5a','#3a2a3a',M.fem,.8,paint='clown' if i in(1,7) else None),'bun' if M.fem else 'slick','#3a2a3a')
C_.save('/tmp/m.jpg')
