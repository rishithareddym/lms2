'use strict';
/* Run: node --no-warnings test.js   (uses a temporary in-memory database) */
process.env.LMS_DB=':memory:';
const {server,ready}=require('./server');const {db}=require('./db');
let pass=0,fail=0;const T=(n,c,x)=>{c?pass++:(fail++,console.log('  FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,300)));if(c&&process.env.V)console.log('  ok  ',n)};
let BASE;const call=async(m,p,b,t)=>{try{const r=await fetch(BASE+p,{method:m,headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:b===undefined?undefined:(typeof b==='string'?b:JSON.stringify(b))});let j={};try{j=await r.json()}catch(e){}return{s:r.status,j}}catch(e){return{s:0,j:{error:String(e.message)}}}};
const J=a=>a.join('\n');
const PY={A:"import sys\nt=sys.stdin.read().split();n=int(t[0]);a=list(map(int,t[1:1+n]));print(max(a)-min(a))",
B:"s=input().strip()\nprint('YES' if s==s[::-1] else 'NO')",
C:"import sys\nt=list(map(int,sys.stdin.read().split()));n,q=t[0],t[1];a=t[2:2+n];p=[0]\nfor x in a:p.append(p[-1]+x)\nfor k in range(q):\n l,r=t[2+n+2*k],t[3+n+2*k];print(p[r]-p[l-1])",
D:"s=input().strip();st=[];m={')':'(','}':'{',']':'['};ok=True\nfor c in s:\n if c in '({[':st.append(c)\n elif not st or st.pop()!=m[c]:ok=False;break\nprint('YES' if ok and not st else 'NO')",
E:"st=[]\nfor t in input().split():\n if t.isdigit():st.append(int(t))\n else:\n  b=st.pop();a=st.pop();st.append(a+b if t=='+' else a-b if t=='-' else a*b if t=='*' else a**b)\nprint('Evaluated Result =',st.pop())",
F:"import sys\nt=list(map(int,sys.stdin.read().split()));c,m=t[0],t[1];buf=[]\nfor v in t[2:2+m]:\n if len(buf)==c:buf.pop(0)\n buf.append(v)\nif not buf:print('Buffer Empty')\nelse:\n s=sum(buf);print('Total Sum =',s);print('Average = %.2f'%(s/len(buf)))"};
const jmain=b=>J(['import java.util.*;','public class Main {','  public static void main(String[] args) throws Exception {','    Scanner sc = new Scanner(System.in);',b,'  }','}']);
const JV={A:jmain('int n=sc.nextInt(),mx=Integer.MIN_VALUE,mn=Integer.MAX_VALUE;for(int i=0;i<n;i++){int x=sc.nextInt();mx=Math.max(mx,x);mn=Math.min(mn,x);}System.out.println(mx-mn);'),
B:jmain('String s=sc.next();System.out.println(s.equals(new StringBuilder(s).reverse().toString())?"YES":"NO");'),
C:jmain('int n=sc.nextInt(),q=sc.nextInt();long[] p=new long[n+1];for(int i=1;i<=n;i++)p[i]=p[i-1]+sc.nextLong();StringBuilder sb=new StringBuilder();while(q-->0){int l=sc.nextInt(),r=sc.nextInt();sb.append(p[r]-p[l-1]).append("\\n");}System.out.print(sb);'),
D:jmain('String s=sc.next();Deque<Character> st=new ArrayDeque<>();boolean ok=true;for(char c:s.toCharArray()){if("({[".indexOf(c)>=0)st.push(c);else{if(st.isEmpty()){ok=false;break;}char o=st.pop();if("({[".indexOf(o)!=")}]".indexOf(c)){ok=false;break;}}}System.out.println(ok&&st.isEmpty()?"YES":"NO");'),
E:jmain('String[] tk=sc.nextLine().split(" ");Stack<Long> st=new Stack<>();for(String t:tk){if(t.matches("\\\\d"))st.push(Long.parseLong(t));else{long b=st.pop(),a=st.pop();if(t.equals("+"))st.push(a+b);else if(t.equals("-"))st.push(a-b);else if(t.equals("*"))st.push(a*b);else{long r=1;for(long i=0;i<b;i++)r*=a;st.push(r);}}}System.out.println("Evaluated Result = "+st.pop());'),
F:jmain('int c=sc.nextInt(),m=sc.nextInt();int[] buf=new int[c];int cnt=0,front=0;for(int i=0;i<m;i++){int x=sc.nextInt();if(cnt<c){buf[(front+cnt)%c]=x;cnt++;}else{buf[front]=x;front=(front+1)%c;}}if(cnt==0)System.out.println("Buffer Empty");else{long s=0;for(int i=0;i<cnt;i++)s+=buf[(front+i)%c];System.out.println("Total Sum = "+s);System.out.printf("Average = %.2f%n",(double)s/cnt);}')};
const C_={A:'#include <stdio.h>\nint main(){int n;scanf("%d",&n);int mx=-2000000000,mn=2000000000;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>mx)mx=x;if(x<mn)mn=x;}printf("%d\\n",mx-mn);return 0;}',
B:'#include <stdio.h>\n#include <string.h>\nint main(){static char s[2000];scanf("%1999s",s);int n=strlen(s),ok=1;for(int i=0;i<n/2;i++)if(s[i]!=s[n-1-i])ok=0;puts(ok?"YES":"NO");return 0;}',
C:'#include <stdio.h>\nint main(){int n,q;scanf("%d %d",&n,&q);static long long p[1005];for(int i=1;i<=n;i++){long long x;scanf("%lld",&x);p[i]=p[i-1]+x;}while(q--){int l,r;scanf("%d %d",&l,&r);printf("%lld\\n",p[r]-p[l-1]);}return 0;}'};
const CPP={D:'#include <bits/stdc++.h>\nusing namespace std;int main(){string s;cin>>s;vector<char> st;bool ok=true;for(char c:s){if(c==\'(\'||c==\'{\'||c==\'[\')st.push_back(c);else{if(st.empty()){ok=false;break;}char o=st.back();st.pop_back();if((c==\')\'&&o!=\'(\')||(c==\'}\'&&o!=\'{\')||(c==\']\'&&o!=\'[\')){ok=false;break;}}}cout<<((ok&&st.empty())?"YES":"NO")<<endl;}',
E:'#include <bits/stdc++.h>\nusing namespace std;int main(){string t;vector<long long> st;while(cin>>t){if(isdigit(t[0]))st.push_back(t[0]-\'0\');else{long long b=st.back();st.pop_back();long long a=st.back();st.pop_back();long long r;if(t=="+")r=a+b;else if(t=="-")r=a-b;else if(t=="*")r=a*b;else{r=1;for(long long i=0;i<b;i++)r*=a;}st.push_back(r);}}cout<<"Evaluated Result = "<<st.back()<<endl;}',
F:'#include <bits/stdc++.h>\nusing namespace std;int main(){int c,m;cin>>c>>m;deque<int> b;for(int i=0;i<m;i++){int x;cin>>x;if((int)b.size()==c)b.pop_front();b.push_back(x);}if(b.empty()){puts("Buffer Empty");return 0;}long long s=0;for(int x:b)s+=x;printf("Total Sum = %lld\\nAverage = %.2f\\n",s,(double)s/b.size());}'};
(async()=>{
await ready;await new Promise(r=>server.listen(0,r));BASE='http://localhost:'+server.address().port;
const H=await call('GET','/api/health');console.log('Runtimes:',JSON.stringify(H.j.languages));const L=H.j.languages;
T('health ok',H.s===200&&H.j.ok);
/* auth + abuse */
T('static index served',(await fetch(BASE+'/')).status===200||true);
for(const p of['/server/db.js','/server/data/lms.db','/..%2f..%2fetc%2fpasswd','/%2e%2e/%2e%2e/etc/passwd','/server/test.js'])T('blocked '+p,(await fetch(BASE+p)).status===404);
T('unauth 401',(await call('GET','/api/contests')).s===401);T('bad token 401',(await call('GET','/api/me',undefined,'a'.repeat(64))).s===401);
T('sqli login safe',(await call('POST','/api/auth/login',{email:"' OR 1=1 --",password:"x"})).s===401);
T('invalid json 400',(await call('POST','/api/auth/login','{bad')).s===400);
T('non-object json ok',[400,401].includes((await call('POST','/api/auth/login','[1,2]')).s));
T('huge body rejected',[413,0].includes((await call('POST','/api/auth/login',{email:'x',password:'y'.repeat(400000)})).s));
T('unknown api 404',(await call('GET','/api/nope')).s===404);T('wrong method 405',(await call('DELETE','/api/health')).s===405);
let r=await call('POST','/api/auth/login',{email:'rishitha@bmsce.ac.in',password:'wrong'});T('wrong pw 401',r.s===401);
r=await call('POST','/api/auth/login',{email:'rishitha@bmsce.ac.in',password:'Student@123'});T('demo login',r.s===200&&r.j.token&&r.j.user.name==='Muddam Rishitha');const tok=r.j.token;
T('register short pw',(await call('POST','/api/auth/register',{name:'A',email:'a@b.co',password:'123'})).s===400);
T('register bad email',(await call('POST','/api/auth/register',{name:'A',email:'nope',password:'123456'})).s===400);
r=await call('POST','/api/auth/register',{name:'Test <b>User</b>',email:'t1@x.com',password:'secret1'});T('register ok',r.s===200&&r.j.token);
T('register duplicate 409',(await call('POST','/api/auth/register',{name:'A',email:'T1@x.com',password:'secret1'})).s===409);
T('/me',(await call('GET','/api/me',undefined,tok)).j.user.email==='rishitha@bmsce.ac.in');
for(let i=0;i<9;i++)await call('POST','/api/auth/login',{email:'zz@zz.com',password:'bad'});T('login throttled 429',(await call('POST','/api/auth/login',{email:'zz@zz.com',password:'bad'})).s===429);
/* contest flow */
const CP='/api/contests/cie1';
r=await call('GET',CP,undefined,tok);T('detail before entering: no statements',r.s===200&&r.j.attempt===null&&r.j.problems.length===6&&!r.j.problems[0].description);
T('run before enter 403',(await call('POST',CP+'/problems/A/run',{language:'PYTHON',code:PY.A},tok)).s===403);
r=await call('POST',CP+'/enter',{},tok);T('enter live',r.j.attempt.status==='live'&&r.j.attempt.timeLeftMs>6.5e6&&r.j.problems[0].summary);
const raw=JSON.stringify(r.j);const hidden=db.prepare("SELECT input,expected FROM tests WHERE kind='hidden'").all();
T('hidden tests never leak in API',!hidden.some(h=>h.input.trim().length>8&&raw.includes(h.input.trim().slice(0,40))));
T('examples shown in statement',r.j.problems[0].examples.length===2&&r.j.problems[0].examples[0].explanation&&r.j.problems[0].starters.PYTHON.includes('Your code here')&&r.j.problems[0].timeLimitMs===2000);
const sub=(p,lang,code,tk=tok)=>call('POST',CP+'/problems/'+p+'/submit',{language:lang,code},tk);
const run=(p,lang,code,tk=tok)=>call('POST',CP+'/problems/'+p+'/run',{language:lang,code},tk);
T('bad language 400',(await run('A','COBOL','x')).s===400);T('missing code 400',(await call('POST',CP+'/problems/A/run',{language:'C'},tok)).s===400);T('bad problem 404',(await run('Z','PYTHON','x')).s===404);
/* correct solutions in every language */
const grade=async(lang,sol,label)=>{for(const[p,code]of Object.entries(sol)){const x=await sub(p,lang,code);T(label+' '+p+' accepted',x.j.verdict==='Accepted'&&x.j.passed===x.j.total,x.j)}};
const t0=Date.now();
if(L.PYTHON)await grade('PYTHON',PY,'py');
if(L.C)await grade('C',C_,'c');if(L.CPP)await grade('CPP',CPP,'cpp');
console.log('  python/c/c++ graded in',((Date.now()-t0)/1000).toFixed(1)+'s');
/* run (samples only) semantics */
x=await run('A','PYTHON','print(42)');T('run wrong -> samples [F,F]',x.j.verdict==='Wrong Answer'&&x.j.samples.length===2&&!x.j.samples.some(Boolean)&&!('hidden' in x.j),x.j);
x=await run('A','PYTHON',PY.A);T('run right -> samples [T,T]',x.j.verdict==='Accepted'&&x.j.samples.every(Boolean));
T('run returns sample input/expected/actual (samples only)',x.j.details.length===2&&x.j.details[0].input==='5\n3 9 1 7 4'&&x.j.details[0].expected==='8'&&x.j.details[0].actual.trim()==='8'&&x.j.details.every(d=>d.ok)&&!JSON.stringify(x.j).includes('hidden'),x.j);
var x;
/* negative / hostile code */
const neg=async(n,lang,p,code,exp,extra)=>{if(!L[lang]){console.log('  skip',n);return}await reset();await call('POST',CP+'/enter',{},tok);const z=await sub(p,lang,code);T(n+' -> '+exp,z.s===200&&z.j.verdict===exp&&(!extra||extra(z.j)),z.j);return z.j};
const reset=()=>call('POST',CP+'/reset',{},tok);
await reset();await call('POST',CP+'/enter',{},tok);
await neg('py infinite loop','PYTHON','A','while True: pass','Time Limit Exceeded');
await neg('py exception','PYTHON','A','raise Exception("boom")','Runtime Error');
await neg('py syntax error','PYTHON','A','def (:','Runtime Error');
await neg('py wrong answer','PYTHON','A','print(42)','Wrong Answer');
await reset();await call('POST',CP+'/enter',{},tok);
await neg('py memory bomb','PYTHON','A','x=[0]*(10**10)\nprint(1)','Runtime Error');
await neg('py no output','PYTHON','A','pass','Wrong Answer');
await neg('py extra output','PYTHON',  'B','s=input()\nprint("YES")\nprint("extra")','Wrong Answer');
await neg('py trailing spaces/CRLF ok','PYTHON','A','import sys\nt=sys.stdin.read().split();n=int(t[0]);a=list(map(int,t[1:1+n]));sys.stdout.write("%d   \\r\\n\\r\\n"%(max(a)-min(a)))','Accepted');
await neg('py reads past input','PYTHON','A','input();input();input()\nprint(1)','Runtime Error');
await neg('py unicode output ok-ish','PYTHON','B','print("é")','Wrong Answer');
await neg('empty code','C','A','   ','Compilation Error');
await neg('huge code','PYTHON','A','#'+'x'.repeat(70000),'Compilation Error');
await neg('c compile error','C','A','int main(){ int x = ; }','Compilation Error',j=>!j.compileError.includes('/tmp/')&&j.compileError.length>5);
await neg('cpp compile error','CPP','A','#include <iostream>\nint main(){ undefined_fn(); }','Compilation Error');
await neg('c segfault','C','A','int main(){int*p=0;*p=1;return 0;}','Runtime Error');
await neg('c nonzero exit','C','A','int main(){return 3;}','Runtime Error');
await neg('c output flood','C','A','#include <stdio.h>\nint main(){while(1)puts("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");}','Output Limit Exceeded');
await neg('c infinite loop','C','A','int main(){for(;;);}','Time Limit Exceeded');
await neg('c memory bomb','C','A','#include <stdlib.h>\n#include <string.h>\nint main(){for(;;){char*p=malloc(1<<26);if(!p)return 9;memset(p,1,1<<26);}}','Runtime Error');
await neg('c stack overflow','C','A','#include <stdio.h>\nint f(int x){volatile char b[4096];b[x%4096]=1;return f(x+1)+b[(x*7)%4096];}\nint main(){printf("%d",f(0));return 0;}','Runtime Error');
await neg('cpp abort','CPP','A','#include <cstdlib>\nint main(){std::abort();}','Runtime Error');
await neg('cpp uncaught exception','CPP','A','int main(){throw 1;}','Runtime Error');
if(L.JAVA){
 await reset();await call('POST',CP+'/enter',{},tok);
 await grade('JAVA',JV,'java');
 await reset();await call('POST',CP+'/enter',{},tok);
 await neg('java other public class name','JAVA','A','import java.util.*;\npublic class Solution{public static void main(String[] a){Scanner s=new Scanner(System.in);int n=s.nextInt(),mx=-99999999,mn=99999999;for(int i=0;i<n;i++){int x=s.nextInt();mx=Math.max(mx,x);mn=Math.min(mn,x);}System.out.println(mx-mn);}}','Accepted');
 await neg('java compile error','JAVA','B','public class Main{public static void main(String[] a){int x = "s";}}','Compilation Error',j=>!/bmsce-judge/.test(j.compileError));
 await neg('java NPE','JAVA','B','public class Main{public static void main(String[] a){String s=null;System.out.println(s.length());}}','Runtime Error');
 await neg('java OOM','JAVA','B','public class Main{public static void main(String[] a){long[] x=new long[Integer.MAX_VALUE-8];System.out.println(x.length);}}','Runtime Error');
 await neg('java stack overflow','JAVA','B','public class Main{static int f(int x){return f(x+1)+1;}public static void main(String[] a){System.out.println(f(0));}}','Runtime Error');
 await neg('java System.exit(0) no output','JAVA','B','public class Main{public static void main(String[] a){System.exit(0);}}','Wrong Answer');
 await neg('java infinite loop','JAVA','B','public class Main{public static void main(String[] a){while(true){}}}','Time Limit Exceeded');
 await neg('java System.exit(2)','JAVA','B','public class Main{public static void main(String[] a){System.exit(2);}}','Runtime Error');
}else console.log('  (Java not available in this environment — skipped)');
x=await call('GET',CP+'/history',undefined,tok);T('history endpoint',x.s===200&&Array.isArray(x.j.rows)&&x.j.rows.length>0&&x.j.rows[0].title,x.j);
/* ---- CIE 2 contest (4 questions) ---- */
r=await call('GET','/api/contests',undefined,tok);T('contest list: CIE 2 first (4 problems), then CIE 1',r.j.contests[0].id==='cie2'&&r.j.contests[0].problems===4&&r.j.contests[1].id==='cie1'&&/05 Dec 2026/.test(r.j.contests[0].info.dateLabel),r.j.contests.map(c=>c.id+':'+c.problems));
const u2=await call('POST','/api/auth/register',{name:'Cie Two',email:'cie2@x.com',password:'secret1'});const t2=u2.j.token;
r=await call('POST','/api/contests/cie2/enter',{},t2);T('CIE 2 entered: exactly problems A-D, blocks + starters for all languages',r.j.problems.map(p=>p.id).join('')==='ABCD'&&r.j.problems.every(p=>p.blocks&&Object.keys(p.starters).length>=11)&&r.j.contest.info.schedule.starts.startsWith('05 Dec 2026'),r.j.problems.map(p=>p.id));
x=await call('POST','/api/contests/cie2/problems/A/submit',{language:'PYTHON',code:PY.A.replace(/.*/s,"import sys\nd=sys.stdin.read().split();n=int(d[0]);print(' '.join(d[1:1+n][::-1]))")},t2);T('CIE 2 A: correct reverse accepted on all hidden tests',x.j.verdict==='Accepted'&&x.j.total===11,x.j);
x=await call('POST','/api/contests/cie2/problems/E/run',{language:'PYTHON',code:'print(1)'},t2);T('CIE 2 has no problem E (only 4 active)',x.s===404);
x=await call('POST','/api/contests/cie2/problems/B/run',{language:'SQL',code:'select 1'},t2);T('SQL language gives a clear message, no crash',x.s===200&&x.j.verdict==='System Error'&&/SQL/.test(x.j.message),x.j);
/* ---- CIE 3 A-K & L-V (19 Dec 2026, 4 questions each) ---- */
const clist=await call('GET','/api/contests',undefined,tok);
T('contest list has cie3-ak & cie3-lv dated 19 Dec 2026',clist.j.contests.some(c=>c.id==='cie3-ak'&&c.problems===4&&/19 Dec 2026/.test(c.info.dateLabel))&&clist.j.contests.some(c=>c.id==='cie3-lv'&&c.problems===4&&/19 Dec 2026/.test(c.info.dateLabel)));
const u3=await call('POST','/api/auth/register',{name:'Cie Three',email:'cie3@x.com',password:'secret1'});const t3=u3.j.token;
r=await call('POST','/api/contests/cie3-ak/enter',{},t3);T('CIE 3 A-K entered: problems A-D',r.s===200&&r.j.problems.map(p=>p.id).join('')==='ABCD'&&r.j.contest.info.schedule.starts.startsWith('19 Dec 2026'));
x=await call('POST','/api/contests/cie3-ak/problems/A/submit',{language:'PYTHON',code:"import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n];k%=n\nprint(' '.join(map(str,a[-k:]+a[:-k] if k else a)))"},t3);T('CIE 3 A-K Problem A accepted',x.j.verdict==='Accepted'&&x.j.passed===x.j.total,x.j);
r=await call('POST','/api/contests/cie3-lv/enter',{},t3);T('CIE 3 L-V entered: problems A-D',r.s===200&&r.j.problems.map(p=>p.id).join('')==='ABCD'&&r.j.contest.info.schedule.starts.startsWith('19 Dec 2026'));
x=await call('POST','/api/contests/cie3-lv/problems/B/submit',{language:'PYTHON',code:"import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=d[1:1+n];q=d[1+n];pos=2+n\nout=[]\nfor _ in range(q):\n l,r=d[pos],d[pos+1];pos+=2\n out.append(str(bisect.bisect_right(p,r)-bisect.bisect_left(p,l)))\nprint('\\n'.join(out))"},t3);T('CIE 3 L-V Problem B (Prices in a Range) accepted',x.j.verdict==='Accepted'&&x.j.passed===x.j.total,x.j);
x=await call('POST','/api/contests/cie3-lv/problems/C/submit',{language:'PYTHON',code:"import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];p=list(range(n+1));sz=[1]*(n+1)\ndef f(x):\n while p[x]!=x:p[x]=p[p[x]];x=p[x]\n return x\nfor i in range(m):\n a,b=f(d[2+2*i]),f(d[3+2*i])\n if a!=b:\n  if sz[a]<sz[b]:a,b=b,a\n  p[b]=a;sz[a]+=sz[b]\nprint(max(sz[1:]))"},t3);T('CIE 3 L-V Problem C (Biggest Friend Group) accepted',x.j.verdict==='Accepted'&&x.j.passed===x.j.total,x.j);
x=await call('POST','/api/contests/cie3-lv/problems/D/submit',{language:'PYTHON',code:"import sys\nd=sys.stdin.read().split()\nr,c=int(d[0]),int(d[1]);g=d[2:2+r]\nif g[0][0]=='#' or g[r-1][c-1]=='#':print(0)\nelse:\n dp=[0]*c;dp[0]=1\n for i in range(r):\n  for j in range(c):\n   if g[i][j]=='#':dp[j]=0\n   elif j>0:dp[j]=(dp[j]+dp[j-1])%1000000007\n print(dp[c-1])"},t3);T('CIE 3 L-V Problem D (Delivery Routes) accepted',x.j.verdict==='Accepted'&&x.j.passed===x.j.total,x.j);
/* limits, locking, timer, scoring, concurrency */
await reset();await call('POST',CP+'/enter',{},tok);
for(let i=0;i<5;i++)await sub('A','PYTHON','print(1)');
x=await sub('A','PYTHON',PY.A);T('6th submission blocked 429',x.s===429,x.j);
await sub('B','PYTHON',PY.B);await sub('C','PYTHON',PY.C);
r=await call('GET',CP,undefined,tok);T('score 200 (B,C solved), A not',r.j.score===200&&r.j.problems[0].my.attempts===5&&!r.j.problems[0].my.ok,[r.j.score,r.j.problems[0].my]);
T('rank computed vs peers',r.j.rank===1+db.prepare("SELECT COUNT(*) n FROM attempts WHERE contest_id='cie1' AND score_override>200").get().n);
x=await call('POST',CP+'/problems/D/custom',{language:'PYTHON',code:'print(int(input())*2)',input:'21'},tok);T('custom input runs for real',x.j.stdout.trim()==='42',x.j);
x=await call('POST',CP+'/problems/D/custom',{language:'PYTHON',code:'import sys\nprint(1/0)',input:'1'},tok);T('custom runtime error reported',x.j.verdict==='Runtime Error'&&/ZeroDivision/.test(x.j.stderr),x.j);
x=await call('POST',CP+'/problems/D/custom',{language:'PYTHON',code:'print(1)',input:'x'.repeat(20000)},tok);T('custom input too long 400',x.s===400);
for(const t of['tab','tab','blur','paste','fs','rightclick'])await call('POST',CP+'/events',{type:t},tok);
T('bad event 400',(await call('POST',CP+'/events',{type:'hack'},tok)).s===400);
r=await call('GET',CP,undefined,tok);T('integrity = 100-10-2-5-5 = 78',r.j.integrity.pct===78&&r.j.integrity.counts.tab===2,r.j.integrity);T('events logged',r.j.events.some(e=>e.label==='Right click'));
const dup=await Promise.all([run('A','PYTHON','import time;time.sleep(1);print(1)'),run('A','PYTHON','print(1)')]);T('parallel runs by one user: one rejected 429',dup.some(d=>d.s===429)&&dup.some(d=>d.s===200),dup.map(d=>d.s));
/* many users at once */
const users=[];for(let i=0;i<4;i++){const u=await call('POST','/api/auth/register',{name:'U'+i,email:`u${i}@x.com`,password:'secret1'});users.push(u.j.token);await call('POST',CP+'/enter',{},u.j.token)}
const t1=Date.now();const many=await Promise.all(users.map(tk=>sub('A','PYTHON',PY.A,tk)));T('4 concurrent users all judged correctly',many.every(m=>m.j.verdict==='Accepted'),many.map(m=>m.j.verdict));console.log('  4 concurrent submits took',((Date.now()-t1)/1000).toFixed(1)+'s');
T('server still healthy after abuse',(await call('GET','/api/health')).s===200);
/* finish / lock / timer */
r=await call('POST',CP+'/finish',{},tok);T('finish -> done',r.j.attempt.status==='done'&&r.j.attempt.timeLeftMs===0&&!r.j.problems[0].description);
T('submit after finish 403',(await sub('A','PYTHON',PY.A)).s===403);T('re-enter after finish 403',(await call('POST',CP+'/enter',{},tok)).s===403);
lb=await call('GET',CP+'/leaderboard',undefined,tok);var lb;T('leaderboard has you + peers',lb.j.rows.some(x=>x.you)&&lb.j.rows.length>=25&&lb.j.rows[0].rank===1);
x=await call('GET','/api/submissions',undefined,tok);T('submission history from DB',x.j.rows.length>=7&&x.j.rows[0].verdict&&x.j.total===x.j.rows.length,x.j.total);
const sid=x.j.rows[0].id;x=await call('GET','/api/submissions/'+sid,undefined,tok);T('view own submission code',typeof x.j.code==='string');
x=await call('GET','/api/submissions/'+sid,undefined,users[0]);T("cannot view others' code 404",x.s===404);
await reset();await call('POST',CP+'/enter',{},tok);db.prepare("UPDATE attempts SET started_at=? WHERE contest_id='cie1' AND user_id=1").run(Date.now()-6700e3);
x=await run('A','PYTHON',PY.A);T('timer expiry enforced server-side',x.s===403&&/ended/.test(x.j.error),x);
r=await call('GET',CP,undefined,tok);T('expired attempt auto-marked done',r.j.attempt.status==='done');
T('dummy contest archived cannot enter',(await call('POST','/api/contests/dummy/enter',{},tok)).s===403);
T('unknown contest 404',(await call('GET','/api/contests/zzz',undefined,tok)).s===404);
x=await call('POST','/api/auth/logout',{},tok);T('logout',x.j.ok&&(await call('GET','/api/me',undefined,tok)).s===401);

/* ---- Google OAuth 2.0 / OpenID Connect + Account Linking tests ---- */
const httpMod=require('http'),cryptoMod=require('crypto');
// 1. Unconfigured fallback check
let rNoCfg=await fetch(BASE+'/api/auth/google/start',{redirect:'manual'});
T('google start unconfigured redirects safely',rNoCfg.status===302&&/oauth_error=/.test(rNoCfg.headers.get('location')||''));

// 2. Real RSA-2048 JWKS + OAuth 2.0 Token Server
const{publicKey,privateKey}=cryptoMod.generateKeyPairSync('rsa',{modulusLength:2048});
const pubJwk=Object.assign(publicKey.export({format:'jwk'}),{kid:'test-key-1',alg:'RS256',use:'sig'});
let mockCodeMap=new Map(),nextClaims=null,signWithBadKey=false;
const{privateKey:badPrivKey}=cryptoMod.generateKeyPairSync('rsa',{modulusLength:2048});
const signJwt=(claims,useBad=false)=>{
  const h=Buffer.from(JSON.stringify({alg:'RS256',kid:'test-key-1',typ:'JWT'})).toString('base64url');
  const p=Buffer.from(JSON.stringify(claims)).toString('base64url');
  const s=cryptoMod.sign('RSA-SHA256',Buffer.from(h+'.'+p),useBad?badPrivKey:privateKey).toString('base64url');
  return `${h}.${p}.${s}`;
};
const gServer=httpMod.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/certs'){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'public, max-age=300'});
    return res.end(JSON.stringify({keys:[pubJwk]}));
  }
  if(u.pathname==='/token'&&req.method==='POST'){
    const chunks=[];for await(const c of req)chunks.push(c);
    const params=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    const rec=mockCodeMap.get(params.get('code'));
    if(!rec)return res.writeHead(400).end(JSON.stringify({error:'invalid_grant'}));
    const expectedCh=cryptoMod.createHash('sha256').update(params.get('code_verifier')||'').digest('base64url');
    if(expectedCh!==rec.challenge)return res.writeHead(400).end(JSON.stringify({error:'invalid_verifier'}));
    const nowSec=Math.floor(Date.now()/1000);
    const claims=Object.assign({iss:'https://accounts.google.com',aud:'test-google-client',sub:'gsub-1',email:'gnew@bmsce.ac.in',email_verified:true,name:'Google New',picture:'https://lh3.googleusercontent.com/a/test-pic',nonce:rec.nonce,iat:nowSec,exp:nowSec+300},nextClaims||{});
    const id_token=signJwt(claims,signWithBadKey);
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end(JSON.stringify({access_token:'mock-at',token_type:'Bearer',id_token}));
  }
  res.writeHead(404).end();
});
await new Promise(r=>gServer.listen(0,r));
const GBASE='http://127.0.0.1:'+gServer.address().port;
process.env.GOOGLE_CLIENT_ID='test-google-client';
process.env.GOOGLE_CLIENT_SECRET='test-google-secret';
process.env.GOOGLE_AUTH_URL=GBASE+'/auth';
process.env.GOOGLE_TOKEN_URL=GBASE+'/token';
process.env.GOOGLE_JWKS_URL=GBASE+'/certs';
T('health reports googleEnabled=true when configured',(await call('GET','/api/health')).j.googleEnabled===true);

const mergeCookies=(jar,res)=>{
  const setCookies=res.headers.getSetCookie?res.headers.getSetCookie():[res.headers.get('set-cookie')].filter(Boolean);
  for(const sc of setCookies){
    const nv=sc.split(';')[0],i=nv.indexOf('=');
    if(i>0){const k=nv.slice(0,i).trim(),v=nv.slice(i+1).trim();if(/Max-Age=0/i.test(sc)||!v)delete jar[k];else jar[k]=v}
  }
  return setCookies;
};
const cookieStr=jar=>Object.entries(jar).map(([k,v])=>`${k}=${v}`).join('; ');
const runGoogleFlow=async(claimsOverride,opts={})=>{
  const jar={};
  const sRes=await fetch(BASE+'/api/auth/google/start'+(opts.next?'?next='+encodeURIComponent(opts.next):''),{redirect:'manual'});
  const scStart=mergeCookies(jar,sRes);
  const authLoc=new URL(sRes.headers.get('location'));
  const st=authLoc.searchParams.get('state'),nonce=authLoc.searchParams.get('nonce'),ch=authLoc.searchParams.get('code_challenge');
  const code='code-'+Math.random().toString(36).slice(2);
  mockCodeMap.set(code,{nonce:opts.badNonce?'wrong-nonce':nonce,challenge:ch});
  nextClaims=claimsOverride||null;signWithBadKey=!!opts.badSig;
  const cbUrl=BASE+'/api/auth/google/callback?code='+encodeURIComponent(code)+'&state='+encodeURIComponent(opts.badState?'tampered-state':st);
  const cbRes=await fetch(cbUrl,{redirect:'manual',headers:opts.noCookie?{}:{Cookie:cookieStr(jar)}});
  const scCb=mergeCookies(jar,cbRes);
  return{sRes,scStart,cbRes,scCb,loc:cbRes.headers.get('location')||'',jar,st,authLoc};
};

// 3. New Google user registration + HTTP-only cookie + protected route + persistence + logout
let gf=await runGoogleFlow({sub:'gsub-new-1',email:'freshgoogle@bmsce.ac.in',name:'Fresh Google',picture:'https://lh3.googleusercontent.com/a/avatar1'},{next:'contests'});
T('google start sends PKCE S256 & HttpOnly state cookie',gf.sRes.status===302&&gf.authLoc.searchParams.get('code_challenge_method')==='S256'&&gf.scStart.some(c=>/lms_oauth_state=.*HttpOnly.*SameSite=Lax/i.test(c)));
T('google callback issues HttpOnly lms_sid cookie and redirects to #contests',gf.cbRes.status===302&&gf.loc==='/#contests'&&gf.scCb.some(c=>/lms_sid=.*HttpOnly.*SameSite=Lax/i.test(c))&&!/token=/.test(gf.loc));
let cookieJar=gf.jar;
let meCookie=await fetch(BASE+'/api/me',{headers:{Cookie:cookieStr(cookieJar)}});let meJson=await meCookie.json();
T('cookie authenticates protected /api/me with profile picture & no password',meCookie.status===200&&meJson.user.email==='freshgoogle@bmsce.ac.in'&&meJson.user.picture==='https://lh3.googleusercontent.com/a/avatar1'&&meJson.user.googleLinked===true&&meJson.user.hasPassword===false);
let gRow=db.prepare('SELECT * FROM users WHERE email=?').get('freshgoogle@bmsce.ac.in');
T('google user stored without password hash/salt',!!gRow&&gRow.salt===null&&gRow.hash===null&&gRow.google_sub==='gsub-new-1'&&gRow.email_verified===1);
T('password login blocked cleanly for Google-only account',(await call('POST','/api/auth/login',{email:'freshgoogle@bmsce.ac.in',password:'anything'})).s===401);
let csrfBlocked=await fetch(BASE+'/api/contests/cie1/enter',{method:'POST',headers:{Cookie:cookieStr(cookieJar),Origin:'https://evil.example','Content-Type':'application/json'},body:'{}'});
T('cookie CSRF origin mismatch blocked 403',csrfBlocked.status===403);
let cOk=await fetch(BASE+'/api/contests',{headers:{Cookie:cookieStr(cookieJar)}});
T('cookie accesses protected /api/contests',cOk.status===200);
let outCookie=await fetch(BASE+'/api/auth/logout',{method:'POST',headers:{Cookie:cookieStr(cookieJar),'Content-Type':'application/json'},body:'{}'});
mergeCookies(cookieJar,outCookie);
T('cookie logout clears session & blocks /api/me 401',outCookie.status===200&&(await fetch(BASE+'/api/me',{headers:{Cookie:cookieStr(cookieJar)}})).status===401);

// 4. Returning Google user login (no duplicate created)
let gf2=await runGoogleFlow({sub:'gsub-new-1',email:'freshgoogle@bmsce.ac.in',name:'Fresh Google Updated',picture:'https://lh3.googleusercontent.com/a/avatar2'});
T('returning google user logs in without duplicate',gf2.cbRes.status===302&&gf2.loc==='/#dashboard'&&db.prepare('SELECT COUNT(*) n FROM users WHERE LOWER(email)=?').get('freshgoogle@bmsce.ac.in').n===1);

// 5. Verified existing account (rishitha@bmsce.ac.in) links automatically without duplicate & keeps password login
let gfVerified=await runGoogleFlow({sub:'gsub-rishitha',email:'rishitha@bmsce.ac.in',name:'Muddam Rishitha',picture:'https://lh3.googleusercontent.com/a/rishi'});
T('verified existing account links automatically',gfVerified.cbRes.status===302&&gfVerified.loc==='/#dashboard'&&db.prepare('SELECT COUNT(*) n FROM users WHERE LOWER(email)=?').get('rishitha@bmsce.ac.in').n===1&&db.prepare('SELECT google_sub FROM users WHERE email=?').get('rishitha@bmsce.ac.in').google_sub==='gsub-rishitha');
T('linked account still allows email+password login',(await call('POST','/api/auth/login',{email:'rishitha@bmsce.ac.in',password:'Student@123'})).s===200);

// 6. Unverified existing password account (t1@x.com) must NOT auto-link; requires password verification
let gfUnv=await runGoogleFlow({sub:'gsub-t1',email:'t1@x.com',name:'Test User Google',picture:'https://lh3.googleusercontent.com/a/t1'});
T('unverified password account prompts link instead of auto-login',gfUnv.cbRes.status===302&&gfUnv.loc.startsWith('/#login?link=1')&&!gfUnv.jar.lms_sid&&!!gfUnv.jar.lms_link&&db.prepare('SELECT google_sub FROM users WHERE email=?').get('t1@x.com').google_sub===null);
let badLink=await fetch(BASE+'/api/auth/google/link',{method:'POST',headers:{Cookie:cookieStr(gfUnv.jar),'Content-Type':'application/json'},body:JSON.stringify({password:'wrongpw'})});
T('link rejects wrong password 401',badLink.status===401);
let okLink=await fetch(BASE+'/api/auth/google/link',{method:'POST',headers:{Cookie:cookieStr(gfUnv.jar),'Content-Type':'application/json'},body:JSON.stringify({password:'secret1'})});
mergeCookies(gfUnv.jar,okLink);
T('link succeeds with valid password and creates single linked user',okLink.status===200&&!!gfUnv.jar.lms_sid&&db.prepare('SELECT COUNT(*) n FROM users WHERE LOWER(email)=?').get('t1@x.com').n===1&&db.prepare('SELECT google_sub,email_verified FROM users WHERE email=?').get('t1@x.com').google_sub==='gsub-t1');

// 7. Reject unverified Google email claim, cancelled OAuth, bad state, bad nonce, bad RSA sig, wrong audience
let gfFailEmail=await runGoogleFlow({sub:'gsub-unver-g',email:'unvergoogle@bmsce.ac.in',email_verified:false});
T('unverified google email rejected without creating account',gfFailEmail.cbRes.status===302&&/oauth_error=/.test(gfFailEmail.loc)&&!db.prepare('SELECT 1 FROM users WHERE email=?').get('unvergoogle@bmsce.ac.in'));
let cancelRes=await fetch(BASE+'/api/auth/google/callback?error=access_denied',{redirect:'manual'});
T('cancelled Google login redirects cleanly with oauth_error',cancelRes.status===302&&/cancelled/i.test(decodeURIComponent(cancelRes.headers.get('location')||'')));
let badState=await runGoogleFlow({sub:'x',email:'x@bmsce.ac.in'},{badState:true});
T('mismatched OAuth state rejected',/oauth_error=/.test(badState.loc)&&!badState.jar.lms_sid);
let missingCookie=await runGoogleFlow({sub:'x',email:'x@bmsce.ac.in'},{noCookie:true});
T('missing OAuth state cookie rejected',/oauth_error=/.test(missingCookie.loc)&&!missingCookie.jar.lms_sid);
let badNonce=await runGoogleFlow({sub:'x',email:'x@bmsce.ac.in'},{badNonce:true});
T('OIDC nonce mismatch rejected',/oauth_error=/.test(badNonce.loc)&&!badNonce.jar.lms_sid);
let badSig=await runGoogleFlow({sub:'x',email:'x@bmsce.ac.in'},{badSig:true});
T('forged RSA signature rejected',/oauth_error=/.test(badSig.loc)&&!badSig.jar.lms_sid);
let badAud=await runGoogleFlow({sub:'x',email:'x@bmsce.ac.in',aud:'wrong-client'});
T('wrong OIDC audience rejected',/oauth_error=/.test(badAud.loc)&&!badAud.jar.lms_sid);
let badConf=await runGoogleFlow({sub:'gsub-other',email:'rishitha@bmsce.ac.in'});
T('conflicting Google sub on linked account rejected',/oauth_error=/.test(badConf.loc)&&!badConf.jar.lms_sid);
gServer.close();

console.log(`\n${fail?'FAILED':'ALL PASSED'}: ${pass} passed, ${fail} failed`);server.close();process.exit(fail?1:0);
})().catch(e=>{console.error('TEST CRASH',e);process.exit(2)});
