let f=require('fs'),{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env
M=Math,L=s=>s.toLowerCase(),E=i=>{throw{e:'#'+'DIV/0! VALUE! REF! NAME? N/A NUM!'.split` `[i]}},
Y=x=>x-x==0?x:E(5),S6=n=>n>60&&n<2958466?n:E(5),
R=(s,q=/^\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?$/.exec(s),r=[])=>{if(q){let[,a,b,c=a,d=b]=q,x,y;[a,c]=Buffer.from(a+c);for(y=M.min(b,d);y<=M.max(b,d);y++)for(x=M.min(a,c);x<=M.max(a,c);x++)r.push(y*32+x);return r.w=M.abs(c-a)+1,r.s=!q[3],r}}
for(let d of f.readdirSync(I)){
let G=[],D=[],Q=[],u,
g=(k,t,v=G[k])=>{if(v===u)return null;if(v?.call)try{v=G[k]=v()??0}catch(e){v=G[k]=e}if(t&&v?.e)throw v;return v},
N=v=>v+''!==v?+v:(v=v.match(/^\s*([+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i))?+v[1]/(v[4]?100:1):E(1),
T=v=>v===+v?''+(+v.toPrecision(15)||0):v===!!v?v?'TRUE':'FALSE':v||'',
H=v=>v+''!==v?!!v:(v=L(v))=='true'||v!='false'&&E(1),
Z=a=>M.trunc(N(a())),
K=(a,b,k=x=>x===+x?0:x+''===x?1:2)=>(a??=[0,'',!1][k(b)],b??=[0,'',!1][k(a)],k(a)-k(b)||(a+''===a&&(a=L(a),b=L(b)),(a>b)-(a<b))),
W=(a,z=1)=>a.flatMap(x=>x.r?x.r.map(i=>g(i,1)).filter(v=>!z||v===+v):[z?N(x()):x()]),
S=a=>Y(a.reduce((x,y)=>x+y,0)),
A=(f,d=0)=>(...a)=>(a=W(a),a.length?f(a):d?E(0):0),
X=(v,q,t,s=1,p=-1)=>{for(let i=0,x,o;i<q.length;i+=s)if(typeof(x=g(q[i]))==typeof v){o=K(x,v);if(t){if(o*t>0)break;p=i}else if(!o)return i}return p<0?E(4):p},
sd=(z,x,n)=>(x=T(x()),n=n?Z(n):1,n<0?E(1):n?x.slice(z?0:-n,z?n:u):''),
dt=(j,x)=>+new Date((S6(Z(x))-25569)*864e5).toJSON().split(/\D/)[j],
F={__proto__:null,
sum:A(S),average:A(a=>S(a)/a.length,1),min:A(a=>M.min(...a)),max:A(a=>M.max(...a)),
count:(...a)=>a.reduce((n,x)=>{if(x.r)x.r.map(i=>n+=g(i)===+g(i));else try{x()!=null&&(N(x()),n++)}catch{}return n},0),
if:(c,t,e=u)=>H(c())?t():e?e():!1,
vlookup:(v,q,c,p=u)=>(v=v()??E(4),q=q.r||E(1),c=Z(c),p=p?+H(p()):1,c<1?E(1):c>q.w?E(2):g(q[X(v,q,p,q.w)+c-1],1)),
index:(q,r,c=u)=>(q=q.r||E(1),r=Z(r),c=c?Z(c):q.length-q.w?1:(c=r,r=1,c),r<1||c<1?E(1):r*q.w>q.length||c>q.w?E(2):g(q[(r-1)*q.w+c-1],1)),
match:(v,q,t=u)=>(v=v()??E(4),q=q.r||E(1),t=t?Z(t):1,q.w>1&&q.length>q.w?E(4):X(v,q,t)+1),
concat:(...a)=>W(a,0).map(T).join``,left:(x,n=u)=>sd(1,x,n),right:(x,n=u)=>sd(0,x,n),len:x=>T(x()).length,
date:(y,m,d)=>(y=Z(y),m=Z(m),d=Z(d),y>1899&&y<1e4?S6(Date.UTC(y,m-1,d)/864e5+25569):E(5)),
year:x=>dt(0,x),month:x=>dt(1,x),day:x=>dt(2,x)},
B=(o,a,b,x,y)=>o=='&'?T(a)+T(b):'=<>'.includes(o[0])?o.includes((o=K(a,b))<0?'<':o>0?'>':'='):(x=N(a),y=N(b),o=='/'?y?Y(x/y):E(0):o=='^'?x?Y(x**y):y>0?0:E(y?0:5):Y(o=='+'?x+y:o=='-'?x-y:x*y))
for(let l of f.readFileSync(I+'/'+d+'/workbook.txt','utf8').split`\n`)if(l){
let[r,s]=l.split`\t`,id=R(r)[0]
if(s[0]=='='){
let t=s.slice(1).match(/\d+(\.\d+)?|"([^"]|"")*"|[A-Z_$][\w.$:]*|<>|<=|>=|\S/gi),i=0,ds=D[id]=[],
q=(m=t[i++],a,r,w,z,h,n)=>{
if(m>'@'&&t[i]=='('){for(w=L(m),z=[],i++;t[i]!=')';t[i]==','&&i++)z.push(C());i++;h=F[w],n=h?.length;a=!h?()=>E(3):n&&(z.length<n||z.length>n+'if,ft,ht,ch,ex,up'.includes(w.slice(-2)))?()=>E(1):()=>h(...z)}
else a=m=='('?(r=C(),i++,r):m=='-'?(r=q(),()=>-N(r())||0):m=='+'?q():m[0]=='"'?(r=m.slice(1,-1).replace(/""/g,'"'),()=>r):m<'A'&&m[0]!='$'?()=>+m:(r=R(m))?(ds.push(...r),Object.assign(r.s?()=>g(r[0],1):()=>E(1),{r})):(w=L(m))=='true'?()=>!0:w=='false'?()=>!1:()=>E(3)
for(;t[i]=='%';i++){let l=a;a=()=>N(l())/100}
return a},
C=(n=5,a=n?C(n-1):q())=>{for(let o;(o=t[i])&&['','^','*/','+-','&','<><=>='][n].includes(o);){i++;let l=a,r=C(n-1);a=()=>B(o,l(),r())}return a}
G[id]=C(),Q.push([r,id])
}else G[id]=s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s}
let J=(u,t,s=new Set)=>D[u]?.some(v=>v==t||!s.has(v)&&J(v,t,s.add(v))),p=O+'/'+d
Q.map(([,id])=>J(id,id)&&(G[id]={e:'#CIRC!'}))
f.mkdirSync(p,{recursive:!0}),f.writeFileSync(p+'/values.txt',Q.map(([r,id],v)=>(v=g(id),r+'\t'+(v?.e||(v+''===v?JSON.stringify(v):T(v)))+'\n')).join``)}