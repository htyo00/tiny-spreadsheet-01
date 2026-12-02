import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const P=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^'],[]];
const a=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let _;
function p(x){
  const K=/\s*(?:(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
  const t=[];let i=0;
  while(K.lastIndex<x.length&&(_=K.exec(x)))t.push(_);
  const o=v=>t[i]?.[5]==v;
  const e=d=>{let n=d<4?e(d+1):v();while(t[i]&&P[d].includes(t[i][5]))n=['b',t[i++][5],n,e(d+1)];return n;};
  const q=()=>{
    const s=t[i++];
    if(!s)return['l','#VALUE!'];
    if(s[1])return['l',+s[1]];
    if(s[2])return['l',s[2].slice(1,-1).replaceAll('""','"')];
    if(s[3]){
      const[g,h=g]=s[3].replaceAll('$','').split(':').map(a);
      return['g',[Math.min(g[0],h[0]),Math.min(g[1],h[1]),Math.max(g[0],h[0]),Math.max(g[1],h[1])],g==h];
    }
    if(s[4]){
      const w=s[4].toUpperCase(),y=[];
      if(!o('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m'];
      for(i++;t[i]&&!o(')');o(',')&&i++)y.push(e(0));
      i++;
      return['f',w,y];
    }
    const n=e(0);i++;return n;
  };
  const u=()=>o('-')|o('+')?['n',t[i++][5],u()]:q();
  const v=()=>{let n=u();for(;o('%');i++)n=['p',n];return n;};
  return e(0);
}
const j=v=>v?.[0]=='#';
const f=x=>isFinite(x)?x:'#NUM!';
const w=v=>j(v)?v:Math.trunc(v);
const N=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const n=v=>typeof v=='number'?v:v==null?0:j(v)?v:typeof v=='boolean'?+v:(_=N.exec(v))?+_[1]/(_[2]?100:1):'#VALUE!';
const t=v=>typeof v=='string'?v:v==null?'':j(v)?v:v===true?'TRUE':v===false?'FALSE':+v.toPrecision(15)+'';
const b=v=>typeof v=='boolean'?v:j(v)?v:v==null?false:typeof v=='number'?v!=0:(v=v.toUpperCase())=='TRUE'|v=='FALSE'?v=='TRUE':'#VALUE!';
const r=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const o=(x,y)=>{
  const m=r(x),s=r(y);
  if(m!=s)return m<s?-1:1;
  if(m==1){x=x.toLowerCase();y=y.toLowerCase();}
  return x<y?-1:x>y?1:0;
};
function W(x){
  const M=new Map(),L=[],E=[];
  for(const l of x.split('\n'))if(l){
    const i=l.indexOf('\t'),s=l.slice(i+1),d=l.slice(0,i),g=a(d),c={};
    if(s[0]=='='){c.a=p(s.slice(1));L.push([d,g[0],g[1]]);E.push(c);}
    else c.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    M.set(g[1]*32+g[0],c);
  }
  const G=z=>z[0]=='g'?z[1]:0;
  const H=new Map();
  for(const y of E){
    const s=new Set();
    const k=z=>{
      if(!z.map)return;
      if(z[0]=='g'){const q=z[1];for(let u=q[1];u<=q[3];u++)for(let v=q[0];v<=q[2];v++){const c=M.get(u*32+v);if(c&&'a'in c)s.add(c);}return;}
      for(const v of z)k(v);
    };
    k(y.a);H.set(y,[...s]);
  }
  const R=new Set();
  for(const y of E){
    const s=new Set([y]),m=[...H.get(y)];
    while(m.length){
      const v=m.pop();
      if(v==y){R.add(y);break;}
      if(s.has(v))continue;
      s.add(v);
      m.push(...H.get(v));
    }
  }
  const V=(c,u)=>{
    const x=M.get(u*32+c);
    if(!x)return null;
    if(!('a'in x))return x.v;
    if(R.has(x))return'#CIRC!';
    if(x.v==null)x.v=e(x.a)??0;
    return x.v;
  };
  const S=q=>{const s=[];for(let u=q[1];u<=q[3];u++)for(let v=q[0];v<=q[2];v++)s.push(V(v,u));return s;};
  const U=z=>{
    const s=[];
    for(const q of z){
      const g=G(q);
      if(g){for(const v of S(g)){if(j(v))return v;if(typeof v=='number')s.push(v);}}
      else{const v=n(e(q));if(j(v))return v;s.push(v);}
    }
    return s;
  };
  const Y=(v,l,q)=>{
    let h=-1;
    for(let k=0;k<l.length;k++){
      const x=l[k];
      if(x==null|j(x)|r(x)!=r(v))continue;
      const z=o(x,v);
      if(!q){if(!z)return k;}
      else if(q==1?z<=0:z>=0)h=k;
      else break;
    }
    return h;
  };
  const Z=(z,h)=>{
    if(!z.length|z.length>2)return'#VALUE!';
    const v=t(e(z[0]));if(j(v))return v;
    const q=z.length==2?w(n(e(z[1]))):1;if(j(q))return q;
    if(q<0)return'#VALUE!';
    return h?v.slice(0,q):q==0?'':v.slice(-q);
  };
  const Q=(z,k)=>{
    if(z.length!=1)return'#VALUE!';
    let v=n(e(z[0]));if(j(v))return v;
    v=Math.floor(v);
    if(v<61|v>2958465)return'#NUM!';
    const d=new Date((v-25569)*864e5);
    return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
  };
  const F={
    SUM:z=>{const x=U(z);return j(x)?x:f(x.reduce((a,b)=>a+b,0));},
    AVERAGE:z=>{const x=U(z);return j(x)?x:x.length?f(x.reduce((a,b)=>a+b,0)/x.length):'#DIV/0!';},
    MIN:z=>{const x=U(z);return j(x)?x:x.length?Math.min(...x):0;},
    MAX:z=>{const x=U(z);return j(x)?x:x.length?Math.max(...x):0;},
    COUNT:z=>{let s=0;for(const x of z){const g=G(x);if(g)s+=S(g).filter(v=>typeof v=='number').length;else{const v=e(x);s+=typeof v=='number'?1:typeof v=='boolean'?1:typeof v=='string'&&!j(n(v))?1:0;}}return s;},
    IF:z=>{if(z.length<2|z.length>3)return'#VALUE!';const v=b(e(z[0]));return j(v)?v:v?e(z[1]):z.length==3?e(z[2]):false;},
    VLOOKUP:z=>{if(z.length<3|z.length>4)return'#VALUE!';const v=e(z[0]);if(j(v))return v;if(v==null)return'#N/A';const q=G(z[1]);if(!q)return'#VALUE!';const c=w(n(e(z[2])));if(j(c))return c;const h=z.length==4?b(e(z[3])):true;if(j(h))return h;if(c<1)return'#VALUE!';if(c>q[2]-q[0]+1)return'#REF!';const k=Y(v,S([q[0],q[1],q[0],q[3]]),h?1:0);return k<0?'#N/A':V(q[0]+c-1,q[1]+k);},
    INDEX:z=>{if(z.length<2|z.length>3)return'#VALUE!';const q=G(z[0]);if(!q)return'#VALUE!';let s=w(n(e(z[1])));if(j(s))return s;let c=1;if(z.length==3){c=w(n(e(z[2])));if(j(c))return c;}else if(q[1]==q[3]&q[2]>q[0]){c=s;s=1;}if(s<1|c<1)return'#VALUE!';if(s>q[3]-q[1]+1|c>q[2]-q[0]+1)return'#REF!';return V(q[0]+c-1,q[1]+s-1);},
    MATCH:z=>{if(z.length<2|z.length>3)return'#VALUE!';const v=e(z[0]);if(j(v))return v;if(v==null)return'#N/A';const q=G(z[1]);if(!q)return'#VALUE!';let s=1;if(z.length==3){s=w(n(e(z[2])));if(j(s))return s;s=Math.sign(s);}if(q[1]!=q[3]&q[0]!=q[2])return'#N/A';const k=Y(v,S(q),s);return k<0?'#N/A':k+1;},
    CONCAT:z=>{let s='';for(const q of z){for(const v of G(q)?S(G(q)):[e(q)]){const h=t(v);if(j(h))return h;s+=h;}}return s;},
    LEFT:z=>Z(z,1),
    RIGHT:z=>Z(z,0),
    LEN:z=>{if(z.length!=1)return'#VALUE!';const v=t(e(z[0]));return j(v)?v:v.length;},
    DATE:z=>{
      if(z.length!=3)return'#VALUE!';
      const q=z.map(v=>w(n(e(v)))),x=q.find(j);
      if(x)return x;
      if(q[0]<1900|q[0]>9999)return'#NUM!';
      const s=Date.UTC(q[0],q[1]-1,q[2])/864e5+25569;
      return s>=61&&s<=2958465?s:'#NUM!';
    },
    YEAR:z=>Q(z,0),
    MONTH:z=>Q(z,1),
    DAY:z=>Q(z,2),
  };
  const y=(q,u,v)=>{
    if(q=='&'){const s=t(u);if(j(s))return s;const h=t(v);return j(h)?h:s+h;}
    if(P[0].includes(q)){
      if(j(u))return u;if(j(v))return v;
      if(u==null)u=[0,'',false][r(v)];
      if(v==null)v=[0,'',false][r(u)];
      const z=o(u,v);
      return q=='='?z==0:q=='<>'?z!=0:q=='<'?z<0:q=='>'?z>0:q=='<='?z<=0:z>=0;
    }
    const s=n(u);if(j(s))return s;
    const h=n(v);if(j(h))return h;
    if(q!='^')return q=='+'?f(s+h):q=='-'?f(s-h):q=='*'?f(s*h):h==0?'#DIV/0!':f(s/h);
    if(s==0&h==0)return'#NUM!';
    if(s==0&h<0)return'#DIV/0!';
    const d=Math.pow(s,h);
    return Number.isNaN(d)?'#NUM!':f(d);
  };
  function e(z){
    if(!z)return'#VALUE!';
    switch(z[0]){
      case'l':return z[1];
      case'm':return'#NAME?';
      case'g':return z[2]?V(z[1][0],z[1][1]):'#VALUE!';
      case'n':{const v=e(z[2]);if(z[1]=='+')return v;const x=n(v);return j(x)?x:-x;}
      case'p':{const x=n(e(z[1]));return j(x)?x:x/100;}
      case'f':return(F[z[1]]||(_=>'#NAME?'))(z[2]);
      default:return y(z[1],e(z[2]),e(z[3]));
    }
  }
  const k=v=>typeof v=='string'?j(v)?v:JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':String(v||0);
  return L.map(([d,c,u])=>`${d}\t${k(V(c,u))}\n`).join('');
}
for(const i of fs.readdirSync(I)){const j='/'+i;fs.mkdirSync(O+j,{recursive:true}),fs.writeFileSync(O+j+'/values.txt',W(fs.readFileSync(I+j+'/workbook.txt','utf8')));}
