import{mkdirSync as A,readdirSync as B,readFileSync as C,writeFileSync as D}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const T=e=>{throw e};
const EC=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'];
const isE=v=>v&&typeof v=='object';
const fin=x=>isFinite(x)?x:T(5);
const NUM_RE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let M;
const toNum=v=>v==null?0:isE(v)?T(v.e):typeof v=='string'?(M=NUM_RE.exec(v))?M[2]?+M[1]/100:+M[1]:T(1):+v;
const toText=v=>typeof v=='string'?v:v==null?'':isE(v)?T(v.e):typeof v=='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const toBool=v=>typeof v=='boolean'?v:isE(v)?T(v.e):v==null?!1:typeof v=='number'?v!=0:/^true$/i.test(v)?!0:/^false$/i.test(v)?!1:T(1);
const rank=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const order=(a,b)=>{a??=[0,'',!1][rank(b)];b??=[0,'',!1][rank(a)];const x=rank(a),y=rank(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]==v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[p[0],p[1],q[0],q[1]],p==q]}if(t[4]){const w=t[4].toUpperCase();if(!op('('))return['l',w=='TRUE'?!0:w=='FALSE'?!1:{e:3}];const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}const e=cmp();i++;return e};
const un=()=>op('-')?(i++,['b','-',['l',0],un()]):op('+')?(i++,un()):prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['b','/',a,['l',100]];return a};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<> <= >=');
return cmp()}
function workbook(text){
const cells={},refs=[],forms=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]=='='){x.ast=parse(s.slice(1));refs.push(ref);forms.push(r*32+c)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:+s==s&&s!=''?+s:s;cells[r*32+c]=x}
const names=(n,o)=>{if(!Array.isArray(n))return;if(n[0]=='g'){o.push(n[1]);return}for(const x of n)names(x,o)};
const nb=k=>{const rs=[];names(cells[k].ast,rs);const o=[];for(const q of rs)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)cells[r*32+c]?.ast&&o.push(r*32+c);return o};
const cyc=new Set();
for(const f of forms){const s=new Set([f]),q=nb(f);while(q.length){const w=q.pop();if(w==f){cyc.add(f);break}if(!s.has(w)){s.add(w);q.push(...nb(w))}}}
const get=(c,r)=>{const k=r*32+c,x=cells[k];if(!x||!x.ast)return x&&x.v;if(cyc.has(k))return{e:6};if(!('v'in x))try{x.v=ev(x.ast)??0}catch(e){x.v={e:e%1==0?e:1}}return x.v};
const rect=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>a.flatMap(n=>{const q=rect(n);if(q)return all(q).filter(v=>{if(isE(v))T(v.e);return typeof v=='number'});return[toNum(ev(n))]});
const V=(f,l,h)=>a=>a.length>=l&&a.length<=h?f(a):T(1);
const look=(v,l,t)=>{let f=-1,k=0;for(const x of l){const i=k++;if(x==null||isE(x)||rank(x)!=rank(v))continue;const o=order(x,v);if(!t){if(!o)return i}else if(t>0?o<=0:o>=0)f=i;else break}return f};
const N=(a,i)=>Math.trunc(toNum(ev(a[i])));
const L=a=>{const v=ev(a[0]);if(isE(v))T(v.e);if(v==null)T(4);const q=rect(a[1]);if(!q)T(1);return[v,q]};
const F={
SUM:a=>fin(nums(a).reduce((s,y)=>s+y,0)),
AVERAGE:a=>{const x=nums(a);return x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):T(0)},
MIN:a=>{const x=nums(a);return x.length?Math.min(...x):0},
MAX:a=>{const x=nums(a);return x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){n+=all(q).filter(v=>typeof v=='number').length;continue}let v;try{v=ev(x)}catch(e){v=null}if(v!=null&&!isE(v)&&(typeof v!='string'||NUM_RE.test(v)))n++}return n},
IF:V(a=>{const c=toBool(ev(a[0]));return c?ev(a[1]):a.length==3?ev(a[2]):!1},2,3),
VLOOKUP:V(a=>{const[v,q]=L(a),c=N(a,2),p=a.length==4?toBool(ev(a[3])):!0;if(c<1)T(1);if(c>q[2]-q[0]+1)T(2);const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?T(4):get(q[0]+c-1,q[1]+k)},3,4),
INDEX:V(a=>{const q=rect(a[0]);if(!q)T(1);let r=N(a,1),c=1;if(a.length==3)c=N(a,2);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)T(1);if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)T(2);return get(q[0]+c-1,q[1]+r-1)},2,3),
MATCH:V(a=>{const[v,q]=L(a),t=a.length==3?Math.sign(N(a,2)):1;if(q[3]-q[1]&&q[2]-q[0])T(4);const k=look(v,all(q),t);return k<0?T(4):k+1},2,3),
CONCAT:a=>a.map(n=>{const q=rect(n);return(q?all(q):[ev(n)]).map(toText).join('')}).join(''),
LEFT:V(a=>side(a,1),1,2),RIGHT:V(a=>side(a,0),1,2),
LEN:V(a=>toText(ev(a[0])).length,1,1),
DATE:V(a=>{const y=N(a,0),m=N(a,1),d=N(a,2);if(y<1900||y>9999)T(5);const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?T(5):s},3,3),
YEAR:V(a=>part(a,0),1,1),MONTH:V(a=>part(a,1),1,1),DAY:V(a=>part(a,2),1,1),
};
function side(a,l){const t=toText(ev(a[0])),n=a.length==2?N(a,1):1;if(n<0)T(1);return l?t.slice(0,n):t.slice(-n||1/0)}
function part(a,k){const n=N(a,0);if(n<61||n>2958465)T(5);const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function ev(n){return n[0]=='l'?n[1]:n[0]=='g'?n[2]?get(n[1][0],n[1][1]):T(1):n[0]=='f'?(f=>f?f(n[2]):T(3))(F[n[1]]):bin(n[1],ev(n[2]),ev(n[3]))}
function bin(o,a,b){if(o=='&')return toText(a)+toText(b);if('<>='.includes(o[0])){if(isE(a))T(a.e);if(isE(b))T(b.e);const c=order(a,b);return{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]}const x=toNum(a),y=toNum(b);return o=='+'?fin(x+y):o=='-'?fin(x-y):o=='*'?fin(x*y):o=='/'?y==0?T(0):fin(x/y):x==0&&y==0?T(5):x==0&&y<0?T(0):(p=>Number.isNaN(p)?T(5):fin(p))(Math.pow(x,y))}
const fmt=v=>isE(v)?EC[v.e]:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':isFinite(v)?''+(v||0):'0';
return refs.map(ref=>`${ref}\t${fmt(get(...at(ref)))}\n`).join('')}
for(const id of B(I).sort())A(O+'/'+id,{recursive:!0}),D(O+'/'+id+'/values.txt',workbook(C(I+'/'+id+'/workbook.txt','utf8')));
