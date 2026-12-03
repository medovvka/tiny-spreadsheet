let f=require('fs'),{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,M=Math,L=s=>s.toLowerCase(),
E=i=>{throw{e:'#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!'.split`,`[i]}},Y=x=>x-x==0?x:E(5),S6=n=>n>60&&n<2958466?n:E(5),
P='sum average min max count concat if vlookup match index left right len date year month day'.split` `,
R=(s,q=/^\$?([A-Z])\$?([1-9]\d{0,2})(?::\$?([A-Z])\$?([1-9]\d{0,2}))?$/.exec(s),r=[])=>{if(q){let[,a,b,c=a,d=b]=q,x,y;[a,c]=Buffer.from(a+c).sort();for(y=M.min(b,d);y<=M.max(b,d);y++)for(x=a;x<=c;x++)r.push(y*32+x);return r.w=c-a+1,r.s=!q[3],r}}
for(let d of f.readdirSync(I)){let G=[],D=[],Q=[],u,
g=(k,t,v=G[k]??null)=>{if(v?.call)try{v=G[k]=v()??0}catch(e){v=G[k]=e}if(t&&v?.e)throw v;return v},
N=v=>v?.trim?(v=/^\s*([+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v))?+v[1]/(v[4]?100:1):E(1):+v,
T=v=>v===+v?''+(+v.toPrecision(15)||0):v===!!v?v?'TRUE':'FALSE':v||'',
H=v=>v?.trim?(v=L(v))=='true'||v!='false'&&E(1):!!v,Z=a=>M.trunc(N(a())),
K=(a,b,k=x=>x===+x?0:x?.trim?1:2)=>(a??=[0,'',!1][k(b)],b??=[0,'',!1][k(a)],k(a)-k(b)||(a?.trim&&(a=L(a),b=L(b)),(a>b)-(a<b))),
W=(a,z=1)=>a.flatMap(x=>x.r?x.r.map(i=>g(i,1)).filter(v=>!z||v===+v):[z?N(x()):x()]),
X=(v,q,t,s=1,p=-1)=>{for(let i=0,x,o;i<q.length;i+=s)if(typeof(x=g(q[i]))==typeof v){o=K(x,v);if(t){if(o*t>0)break;p=i}else if(!o)return i}return p<0?E(4):p},
F=(k,z,v,q,c,p)=>k<4?(z=W(z),z.length?k<2?Y(z.reduce((x,y)=>x+y)/(k?z.length:1)):M[k<3?'min':'max'](...z):k-1?0:E(0)):
k<5?(c=0,z.map(x=>{if(x.r)x.r.map(i=>c+=g(i)===+g(i));else try{(v=x())!=u&&(N(v),c++)}catch{}}),c):
k<6?W(z,0).map(T).join``:k<7?(H(z[0]())?z[1]():z[2]?z[2]():!1):
k<9?([v,q,c,p]=z,v=v()??E(4),q=q.r||E(1),k<8?(c=Z(c),p=p?+H(p()):1,c<1?E(1):c>q.w?E(2):g(q[X(v,q,p,q.w)+c-1],1)):(p=c?Z(c):1,q.w>1&&q.length>q.w?E(4):X(v,q,p)+1)):
k<10?([q,v,c]=z,q=q.r||E(1),v=Z(v),c=c?Z(c):q.length-q.w?1:(c=v,v=1,c),v<1||c<1?E(1):v*q.w>q.length||c>q.w?E(2):g(q[(v-1)*q.w+c-1],1)):
k<13?(v=T(z[0]()),k>11?v.length:(c=z[1]?Z(z[1]):1,c<0?E(1):c?v.slice(k<11?0:-c,k<11?c:u):'')):
k<14?([v,q,c]=z.map(Z),v>1899&&v<1e4?S6(Date.UTC(v,q-1,c)/864e5+25569):E(5)):+new Date((S6(Z(z[0]))-25569)*864e5).toJSON().split(/\D/)[k-14],
B=(o,l,r,x,y)=>o=='&'?T(l())+T(r()):'=<>'.includes(o[0])?o.includes('<=>'[K(l(),r())+1]):(x=N(l()),y=N(r()),Y(o=='/'?y?x/y:E(0):o=='^'?x?x**y:y>0?0:E(y?0:5):o=='+'?x+y:o=='-'?x-y:x*y))
for(let l of f.readFileSync(I+'/'+d+'/workbook.txt','utf8').split`\n`)if(l){let[r,s]=l.split`\t`,id=R(r)[0]
if(s[0]=='='){let t=s.match(/\d+(\.\d+)?|"([^"]|"")*"|[A-Z_$][\w.$:]*|<>|<=|>=|\S/gi),i=1,ds=D[id]=[],
q=(m=t[i++],a,r,w,z,k,n)=>{
if(m>'@'&&t[i]=='('){for(k=P.indexOf(L(m)),z=[],i++;t[i]!=')';t[i]==','&&i++)z.push(C());i++;a=k<0?()=>E(3):k>5&&(z.length<(n='23221113111'[k-6])||z.length>+n+(k<12))?()=>E(1):()=>F(k,z)}
else a=m=='('?(r=C(),i++,r):m=='+'?(r=q(),()=>r()):m=='-'?(r=q(),()=>-N(r())||0):m<'#'?(r=m.slice(1,-1).replace(/""/g,'"'),()=>r):m>=0?()=>+m:(r=R(m))?(ds.push(...r),a=r.s?()=>g(r[0],1):()=>E(1),a.r=r,a):(w=L(m))=='true'||w=='false'?()=>w>'g':()=>E(3)
for(;t[i]=='%';i++){let l=a;a=()=>N(l())/100}return a},
C=(n=5,a=n?C(n-1):q())=>{for(let o;(o=t[i])&&[,'^','*/','+-','&','<><=>='][n]?.includes(o);){i++;let l=a,r=C(n-1);a=()=>B(o,l,r)}return a}
G[id]=C(),Q.push([r,id])}else G[id]=s[0]=="'"?s.slice(1):s=='TRUE'||(s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s)}
let J=(u,t,s={})=>!s[u]&&(s[u]=1,D[u]?.some(v=>v==t||J(v,t,s))),p=O+'/'+d
Q.map(([,id])=>J(id,id)&&(G[id]={e:'#CIRC!'})),f.mkdirSync(p,{recursive:!0})
f.writeFileSync(p+'/values.txt',Q.map(([r,id],v)=>(v=g(id),r+'\t'+(v?.e||(v?.trim?JSON.stringify(v):v===+v?v||0:T(v)))+'\n')).join``)}
