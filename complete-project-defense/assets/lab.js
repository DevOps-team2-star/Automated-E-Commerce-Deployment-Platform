window.initLab=function(){

{
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C={ship:'var(--red)',run:'var(--blue)',obs:'var(--amber)',prov:'var(--green)'};
const LN={ship:'SHIP · الشحن',run:'RUN · التشغيل',obs:'OBSERVE · المراقبة',prov:'PROVISION · البنية'};
const ST={v:['v','اتجرّب'],e:['e','على المحاكي'],s:['e','فحص ثابت بس'],c:['v','في الكود']};
const S=[
{id:'git',n:'Git + PR',l:'ship',x:90,y:80,st:'v',what:'المكان اللي فيه كل كود المشروع وتاريخه. كل جزء اتعمل في branch لوحده واتدمج بـ Pull Request.',prob:'من غيره مانعرفش مين غيّر إيه، ومانقدرش نرجع لنسخة قديمة.',how:'branch لكل جزء، PR، دمج squash. Jenkins بيبص على الريبو كل دقيقتين.',files:['README.md','docs/PROGRESS.md'],ver:'أكتر من 35 PR متدمجين على GitHub، و release v1.0.0.',ask:'«إزاي بتربطوا pod شغال بالكود؟» → الـ image tag هو الـ git SHA، فبنعرف الـ commit بالظبط.'},
{id:'jenkins',n:'Jenkins',l:'ship',x:290,y:80,st:'v',what:'سيرفر أتمتة بيشغّل الـ pipeline: 7 مراحل من الـ commit لحد نسخة متحقق منها.',prob:'النشر باليد بطيء وكل مرة بيتعمل بشكل مختلف.',how:'Checkout → Lint → Build → Test → Push → Deploy → Verify. لو فشل بعد الـ Deploy بيعمل rollback.',files:['jenkins/Jenkinsfile','jenkins/casc/jobs.yaml'],ver:'builds #1 و #2 كل المراحل خضرا يوم 26 نوفمبر. (شغّلوه تاني النهارده.)',ask:'«إيه اللي بيحصل لو Lint فشل؟» → الـ pipeline يقف والـ cluster ماتلمسش، لأن DEPLOYED لسه false.'},
{id:'registry',n:'Registry',l:'ship',x:490,y:80,st:'v',what:'مخزن الـ images. حاليًا registry محلي على اللابتوب (localhost:5050)، و Docker Hub لما نحط الـ credential.',prob:'الـ cluster محتاج يجيب الـ image من مكان.',how:'مرحلة Push بترفع ecom-*:<sha>، والـ cluster بيسحبها.',files:['jenkins/Jenkinsfile'],ver:'اتجرّب محليًا. Docker Hub لسه ما اتحطش له credential.',ask:'«ليه AWS محتاج Docker Hub؟» → سيرفرات AWS ماتقدرش توصل للـ registry اللي على اللابتوب.'},
{id:'apply',n:'kubectl apply -k',l:'ship',x:690,y:80,st:'v',what:'الخطوة اللي بتطبّق ملفات Kubernetes (عن طريق Kustomize overlay) على الـ cluster.',prob:'محتاجين نفس الملفات تشتغل محليًا وعلى AWS بفروق صغيرة.',how:'kustomize edit set image بيحط الـ tag الجديد، وبعدين apply على overlays/local أو overlays/aws.',files:['k8s/overlays/local','k8s/overlays/aws'],ver:'كل نشر محلي.',ask:'«إيه الفرق بين الـ overlays؟» → local فيه Postgres و HPA ماكس 4؛ aws فيه db-init Job و images من Docker Hub.'},
{id:'users',n:'Users',l:'run',x:90,y:240,st:'v',what:'المتصفح. محليًا بيفتح http://127.0.0.1:8888.',prob:'',how:'port 8888 على الجهاز ← k3d LoadBalancer port 80 ← nginx.',files:['scripts/local-k8s-up.sh'],ver:'المتجر اشتغل وأكدتوه يوم 4 ديسمبر.',ask:'«ليه 8888 مش 8080؟» → 8080 كان مستخدم من برنامج تاني على اللابتوب.'},
{id:'nginx',n:'Nginx',l:'run',x:260,y:240,st:'v',what:'البوّاب الوحيد (reverse proxy). نسختين.',prob:'مش عايزين كل خدمة مكشوفة للعالم، ومحتاجين حماية للدفع.',how:'/ ← web، /api/search/ ← search، /api/payment/ ← payment مع limit 10/ث و burst 20 وبعدها 429. بيعيد المحاولة لو الخدمة رجعت 502/503.',files:['nginx/default.conf','k8s/base/nginx.yaml'],ver:'nginx-demo.sh بيوري الـ 429.',ask:'«ليه مش Ingress controller؟» → ingress-nginx اتقفل مارس 2026، ونفس الـ config شغال في compose و Kubernetes.'},
{id:'web',n:'web',l:'run',x:430,y:240,st:'v',what:'الواجهة (Flask): الصفحة، السلة، والـ checkout.',prob:'',how:'بيجيب المنتجات من search، وفي الـ checkout بينادي payment مرة لكل سطر. السلة في المتصفح (localStorage).',files:['app/web/app.py'],ver:'smoke test + البروفة: طلب COD اتدفع بـ 119.88.',ask:'«ليه web يبقى not ready لو search واقع؟» → الـ readiness بتاعه بيسأل search، فمش هيستقبل زباين وهو مش قادر يعرض منتجات.'},
{id:'search',n:'search',l:'run',x:600,y:200,st:'v',what:'كتالوج المنتجات والبحث.',prob:'',how:'SELECT من جدول products. بيحرق CPU قصد (CPU_WORK) عشان الـ HPA يبان في العرض.',files:['app/search/app.py'],ver:'اتكبّر من 2 لـ 4 pods في البروفة.',ask:'«مش ده غش؟» → محاكاة لشغل حقيقي في الديمو؛ في الحقيقة نكبّر على عدد الطلبات أو الـ latency.'},
{id:'payment',n:'payment',l:'run',x:600,y:290,st:'v',what:'دفع وهمي بيسجّل الطلبات.',prob:'محتاجين ما نبيعش أكتر من المخزون.',how:'SELECT … FOR UPDATE (قفل على الصف)، لو المخزون مش كفاية 409، الكارت اللي آخره 0000 ← 402، وبعدين UPDATE + INSERT في نفس الـ transaction.',files:['app/payment/app.py'],ver:'الكارت المرفوض رجع 402 في البروفة.',ask:'«طريقة الدفع بتتحفظ؟» → لأ، مفيش عمود ليها. دي label للعرض.'},
{id:'db',n:'PostgreSQL',l:'run',x:800,y:240,st:'v',what:'قاعدة البيانات: جدولين products و orders.',prob:'',how:'محليًا StatefulSet بمساحة 1Gi؛ على AWS هتبقى RDS. init.sql بيعمل الجداول و12 منتج ولو اتشغّل مرتين مابيكررش.',files:['app/db/init.sql','k8s/overlays/local/postgres.yaml'],ver:'محليًا شغالة.',ask:'«إيه أول حاجة هتقع لو المستخدمين زادوا 10 أضعاف؟» → قاعدة البيانات: نسخة واحدة واتصال جديد مع كل طلب.'},
{id:'hpa',n:'HPA',l:'run',x:520,y:168,st:'v',what:'بيزوّد ويقلّل عدد pods لـ web و search حسب الـ CPU.',prob:'الزحمة بتيجي فجأة، والسيرفرات الثابتة يا إما كتير ع الفاضي يا إما قليلة.',how:'الهدف 60% من الـ request (100m). من 2 لـ 6 (4 محليًا). التقليل بعد 120 ثانية استقرار.',files:['k8s/base/hpa.yaml'],ver:'2 ← 4 الساعة 14:41:59 في البروفة.',ask:'«احسبها» → ceil(2 × 249 ÷ 60) = 9، والسقف 4، يبقى 4.'},
{id:'metrics',n:'/metrics',l:'obs',x:170,y:400,st:'v',what:'كل خدمة بتطلّع أرقامها: عدد الطلبات بكل status و الـ latency.',prob:'من غير أرقام مانعرفش فيه مشكلة غير لما الزباين يشتكوا.',how:'prometheus_client في كل app.py، و nginx عنده exporter جنبه.',files:['monitoring/servicemonitor-shop.yaml'],ver:'كل الـ targets UP في Prometheus.',ask:'«إزاي Prometheus عرف يقرأ مين؟» → ServiceMonitor بيختار الـ Services بالـ label.'},
{id:'prom',n:'Prometheus',l:'obs',x:360,y:400,st:'v',what:'بيجمع الأرقام كل 15 ثانية ويحفظها يومين ويقيّم قواعد التنبيه.',prob:'',how:'بيتسطب بـ Helm (kube-prometheus-stack).',files:['monitoring/values.yaml','monitoring/install.sh'],ver:'شغال محليًا.',ask:'«الـ metric gate بيكلم Prometheus إزاي؟» → عن طريق Kubernetes API proxy، من غير port-forward.'},
{id:'alerts',n:'4 Alerts',l:'obs',x:560,y:400,st:'v',what:'قواعد تنبيه: نسبة 5xx، pod بيعيد تشغيل نفسه، target واقع، HPA في الماكس.',prob:'',how:'الشرط لازم يفضل صح مدة معينة (for: 2m) قبل ما يبقى firing.',files:['monitoring/alerts-shop.yaml'],ver:'inactive ← pending 14:49:07 ← firing 14:51:07.',ask:'«مين بيوصله التنبيه؟» → محدش أوتوماتيك لسه؛ مفيش receiver متظبط. بيبان في الواجهة بس.'},
{id:'grafana',n:'Grafana',l:'obs',x:760,y:400,st:'v',what:'شاشات الرسومات: Golden Signals و Scaling.',prob:'',how:'اللوحات مولّدة بكود Python ومتحمّلة أوتوماتيك.',files:['monitoring/dashboards/generate.py'],ver:'اللوحتين ظاهرين.',ask:'«إيه الـ golden signals؟» → latency، traffic، errors، saturation.'},
{id:'tf',n:'Terraform',l:'prov',x:170,y:510,st:'e',what:'بيوصف بنية AWS ككود: شبكة، سيرفرات، قاعدة بيانات، تخزين، load balancer.',prob:'السيرفرات المتظبطة باليد مختلفة عن بعض وماتتعادش.',how:'5 modules، الـ state في S3 مع use_lockfile، ومحاكي محلي MiniStack للتجربة.',files:['terraform/envs/demo/main.tf','terraform/modules/'],ver:'على المحاكي: 47 مورد اتعملوا واتمسحوا. AWS الحقيقي لسه.',ask:'«المحاكي بيثبت إيه؟» → الكود والمتغيرات والـ state والـ outputs؛ مش بيثبت الشبكة الحقيقية ولا الصلاحيات.'},
{id:'ansible',n:'Ansible',l:'prov',x:420,y:510,st:'s',what:'بيدخل السيرفرات بـ SSH ويجهّزها: k3s والمراقبة وربط التطبيق بـ RDS.',prob:'Terraform بيعمل سيرفرات فاضية.',how:'4 plays و 5 roles. agentless ومكتوب بحيث يبقى idempotent.',files:['ansible/site.yml','ansible/roles/'],ver:'فحص ثابت بس (syntax-check، list-tasks).',ask:'«ليه مش Terraform يعمل كله؟» → فصل مسؤوليات: Terraform للموجود، Ansible للي شغال جواه، ويتعاد تشغيله بأمان.'},
{id:'aws',n:'k3s on EC2 + RDS',l:'prov',x:680,y:510,st:'e',what:'الشكل المستهدف على AWS: ALB ← NodePort 30080 ← nginx، و RDS في subnets خاصة.',prob:'',how:'Service اسمها db من نوع ExternalName بتشاور على RDS، فالتطبيق مايتغيرش.',files:['terraform/modules/loadbalancer','ansible/roles/app_config'],ver:'متصمم ومتجرّب على المحاكي بس.',ask:'«ليه مفيش NAT؟» → توفير. الـ nodes في public subnets.'}
];
const L={ship:[['git','jenkins','registry','apply']],run:[['users','nginx','web','search','db'],['web','payment','db'],['web','hpa','search']],obs:[['metrics','prom','alerts','grafana']],prov:[['tf','ansible','aws']]};
const by=Object.fromEntries(S.map(s=>[s.id,s]));
let sel='jenkins';
function drawMap(){
 const svg=$('#msvg');let h='';
 const lineY={ship:80,run:240,obs:400,prov:510};
 h+=`<rect x="185" y="118" width="720" height="214" rx="18" fill="none" stroke="var(--blue)" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/><text class="lab" x="200" y="140">k3s cluster · namespace shop</text>`;
 h+=`<text class="lab" x="24" y="46">SHIP</text><text class="lab" x="24" y="200">RUN</text><text class="lab" x="24" y="432">OBSERVE</text><text class="lab" x="24" y="470">PROVISION</text>`;
 for(const k in L){for(const seg of L[k]){const pts=seg.map(i=>by[i]);let d='M'+pts.map(p=>p.x+' '+p.y).join(' L');h+=`<path d="${d}" fill="none" stroke="${C[k]}" stroke-width="${seg.includes('hpa')?5:9}" stroke-linecap="round" stroke-linejoin="round" ${seg.includes('hpa')?'stroke-dasharray="2 10"':''}/>`;}}
 h+=`<path d="M690 92 L690 112" fill="none" stroke="var(--red)" stroke-width="4"/><path d="M682 104 L690 116 L698 104" fill="none" stroke="var(--red)" stroke-width="4"/><text class="lab" x="702" y="110">deploy</text>`;
 h+=`<path d="M360 388 L360 372 L12 372 L12 16 L290 16 L290 66" fill="none" stroke="var(--amber)" stroke-width="4" stroke-dasharray="8 7"/><text class="lab" x="24" y="318">metric gate</text>`;
 h+=`<path d="M420 498 L420 338" fill="none" stroke="var(--green)" stroke-width="4" stroke-dasharray="8 7"/><text class="lab" x="432" y="456">installs k3s (AWS)</text>`;
 for(const s of S){const below=!(s.id==='search'||s.id==='hpa'||s.id==='apply');h+=`<g class="st${s.id===sel?' sel':''}" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}"><circle class="hit" cx="${s.x}" cy="${s.y}" r="24"/><circle cx="${s.x}" cy="${s.y}" r="10"/><text x="${s.x}" y="${below?s.y+34:s.y-22}" text-anchor="middle" font-weight="700">${esc(s.n)}</text></g>`;}
 svg.innerHTML=h;
 svg.querySelectorAll('.st').forEach(g=>{g.onclick=()=>pick(g.dataset.id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g.dataset.id);}}});
}
function drawList(){
 $('#mlist').innerHTML=Object.keys(L).map(k=>{const ids=[...new Set(L[k].flat())];return `<div class="lrow"><h3>${LN[k]}</h3><div class="track" style="border-color:${C[k]}">${ids.map(i=>`<button data-id="${i}" class="${i===sel?'sel':''}">${esc(by[i].n)}</button>`).join('')}</div></div>`}).join('');
 $('#mlist').querySelectorAll('button').forEach(b=>b.onclick=()=>pick(b.dataset.id));
}
function panel(){
 const s=by[sel],t=ST[s.st];
 $('#panel').innerHTML=`<div class="hd"><h2>${esc(s.n)}</h2><span class="chip" style="color:${C[s.l]}">${LN[s.l]}</span><span class="chip ${t[0]}">${t[1]}</span></div>
 <div><h4>ده إيه أصلًا؟</h4><p>${esc(s.what)}</p>${s.prob?`<h4>بيحل أنهي مشكلة؟</h4><p>${esc(s.prob)}</p>`:''}<h4>بيشتغل إزاي؟</h4><p>${esc(s.how)}</p></div>
 <div><h4>فين في مشروعنا؟</h4><div class="files">${s.files.map(f=>`<code>${esc(f)}</code>`).join('')}</div><h4>نعرف منين إنه شغال؟</h4><p>${esc(s.ver)}</p></div>
 <div class="ask"><b>لو اللجنة سألت:</b> ${esc(s.ask)}</div>`;
}
function pick(id){sel=id;drawMap();drawList();panel();}
pick(sel);

const NODES=[['Browser','127.0.0.1:8888'],['nginx',':8080'],['web',':8080'],['search / payment',':8081 / :8082'],['PostgreSQL',':5432']];
const SC={
 browse:{t:'تصفّح المنتجات',s:[[0,'المتصفح بيطلب الصفحة الرئيسية /.'],[1,'k3d بيوصّل الطلب لـ Service اسمها nginx، و nginx يطابق location / ويبعته لـ upstream web_up.'],[2,'web (دالة index) بيطلب GET http://search:8081/products.'],[3,'search بيحرق شوية CPU (CPU_WORK) وبعدين يعمل SELECT.'],[4,'PostgreSQL ترجع صفوف المنتجات.'],[2,'web يرسم الصفحة بالـ Jinja template ويرجّع HTML بـ 200.'],[0,'المتصفح يعرض 12 منتج.']]},
 buy:{t:'Place order من السلة',s:[[0,'السلة متخزنة في المتصفح (localStorage). الضغط على Place order بيبعت POST /checkout.'],[1,'nginx يبعته لـ web.'],[2,'web يتأكد: طريقة الدفع من الأربعة، والسلة من 1 لـ 20 سطر، والكمية بين 1 و 20.'],[3,'لكل سطر: POST http://payment:8082/pay (مباشرة، مش عن طريق nginx).'],[4,'payment: SELECT … FOR UPDATE على صف المنتج، يشيك المخزون، UPDATE stock، INSERT order.'],[2,'web يجمّع: paid و failed و total.'],[0,'المتصفح يعرض رقم الطلب والإجمالي.']]},
 limit:{t:'API عام: أكتر من 10 طلبات/ث',s:[[0,'سكربت أو مستخدم بيضرب /api/payment/pay بسرعة.'],[1,'nginx: limit_req zone=payment_limit rate=10r/s burst=20 nodelay.'],[1,'أول 20 طلب زيادة بيعدّوا فورًا (burst)، وبعدها nginx يرد 429 من غير ما يوصّل لـ payment.',true],[0,'العميل يشوف 429 Too Many Requests. payment محمي.']]}
};
let sc='browse',rs=0;
function req(){
 const st=SC[sc].s,cur=st[rs];
 $('#trk').innerHTML=NODES.map((n,i)=>`<div class="nd ${i===cur[0]?(cur[2]?'bad':'hot'):''}">${esc(n[0])}<small>${esc(n[1])}</small></div>`).join('');
 $('#rsteps').innerHTML=st.map((x,i)=>`<li class="${i===rs?'now':''}">${esc(x[1])}</li>`).join('');
 $('#scen').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===sc));
 $('#rprev').disabled=rs===0;$('#rnext').disabled=rs===st.length-1;
}
$('#scen').innerHTML=Object.keys(SC).map(k=>`<button class="btn" data-k="${k}">${SC[k].t}</button>`).join('');
$('#scen').querySelectorAll('button').forEach(b=>b.onclick=()=>{sc=b.dataset.k;rs=0;req();});
$('#rnext').onclick=()=>{rs=Math.min(rs+1,SC[sc].s.length-1);req();};
$('#rprev').onclick=()=>{rs=Math.max(rs-1,0);req();};
req();

const K8=[['Pod','أصغر وحدة: container أو أكتر شغالين مع بعض.','web-5d9b857764-g9kgr'],['Deployment','بيقول «عايز النسخة دي» وبيدير التحديث. فيه revisionHistoryLimit: 5 للـ rollback.','web.yaml · search.yaml · payment.yaml'],['Service','اسم وعنوان ثابت للوصول لمجموعة pods، وبيوزّع عليهم.','search:8081 · nodePort 30080'],['ConfigMap / Secret','إعدادات عادية / سرية بتتحقن في الـ pod.','app-config · db-credentials'],['HPA','بيغيّر عدد الـ pods حسب الـ CPU.','hpa.yaml'],['PodDisruptionBudget','يضمن pod واحد على الأقل وقت الصيانة.','pdb.yaml'],['StatefulSet + PVC','لقاعدة البيانات المحلية: اسم ثابت ومساحة تخزين تفضل.','postgres.yaml · 1Gi'],['Kustomize overlay','نفس الملفات الأساسية + تعديلات صغيرة لكل بيئة.','overlays/local · overlays/aws']];
$('#k8objs').innerHTML=K8.map(k=>`<div class="obj"><b class="lat">${esc(k[0])}</b><p>${esc(k[1])}</p><div class="ex"><code>${esc(k[2])}</code></div></div>`).join('');

let mx=4;
function hpa(){
 const p=+$('#hp').value,c=+$('#hc').value,raw=Math.ceil(p*c/60),want=Math.max(2,Math.min(mx,raw||0));
 $('#hpo').textContent=p;$('#hco').textContent=c+'%';
 $('#hres').textContent=want+' pods';
 $('#hmsg').textContent=want>p?'هيزوّد pods.':want<p?'هيقلّل، بس بعد 120 ثانية من الهدوء.':'هيفضل زي ما هو.';
 $('#hpods').innerHTML=Array.from({length:mx},(_,i)=>`<div class="pod ${i<want?'':'ghost'}">${i<want?'search':'—'}</div>`).join('');
 $('#hsum').textContent=`desired = ceil(${p} × ${c} ÷ 60) = ${raw}  →  clamp to [2, ${mx}] = ${want}`;
}
['#hp','#hc'].forEach(s=>$(s).oninput=hpa);
$('#m4').onclick=()=>{mx=4;$('#m4').classList.add('on');$('#m6').classList.remove('on');hpa();};
$('#m6').onclick=()=>{mx=6;$('#m6').classList.add('on');$('#m4').classList.remove('on');hpa();};
hpa();

const SG=[['Checkout','tag = SHA'],['Lint','hadolint · kustomize'],['Build','compose build'],['Test','smoke test'],['Push','registry'],['Deploy','apply -k'],['Verify','rollout · gate']];
const LOG=['git rev-parse --short=8 HEAD → TAG=3bb725e1','hadolint … ; kustomize build k8s/overlays/{local,aws} ; py_compile ; terraform fmt -check','docker compose build db web search payment nginx','compose-smoke-test.sh: PASS purchase, PASS declined card -> 402','docker push localhost:5050/ecom-*:3bb725e1','kustomize edit set image … ; kubectl apply -k k8s/overlays/local  → DEPLOYED=true','rollout status (150s) ; smoke-test.sh ; metric-gate.sh 120 0.05'];
let timer=null;
function pipeReset(){$('#pipe').innerHTML=SG.map((s,i)=>`<div class="sg" id="sg${i}">${i+1} ${s[0]}<small>${s[1]}</small></div>`).join('');$('#plog').textContent='';}
pipeReset();
$('#prun').onclick=()=>{
 clearTimeout(timer);pipeReset();const f=$('#fail').value;let i=0;const out=$('#pout');out.style.borderColor='var(--line)';out.textContent='شغّال…';
 const failAt=f==='1'?1:f==='3'?3:(f==='r'||f==='g')?6:-1;
 const step=()=>{
  const el=$('#sg'+i);el.classList.add('run');
  $('#plog').textContent+=`[${SG[i][0]}] ${LOG[i]}\n`;
  timer=setTimeout(()=>{el.classList.remove('run');
   if(i===failAt){el.classList.add('ko');
    if(i<5){$('#plog').textContent+=`ERROR: stage failed\npost { failure }: Failed before deploying: nothing to roll back\n`;for(let j=i+1;j<7;j++)$('#sg'+j).classList.add('skip');out.style.borderColor='var(--amber)';out.innerHTML='<b>وقف قبل الـ Deploy.</b> الـ cluster ماتلمسش خالص، والنسخة القديمة شغالة زي ما هي. مفيش حاجة نرجّعها.';}
    else{$('#plog').textContent+=(f==='r'?'error: timed out waiting for the condition (new pods 0/1 Ready)\n':'FAIL metric gate: 5xx ratio 0.31 is above 0.05\n')+'post { failure }: DEPLOYED=true → ./jenkins/scripts/rollback.sh\nROLLBACK web … OK web is back on its previous revision\n';out.style.borderColor='var(--red)';out.innerHTML=f==='r'?'<b>Rollback أوتوماتيك.</b> الـ pods الجديدة ماكانتش Ready، فالقديمة فضلت تخدم الزباين طول الوقت (طبقة 1)، و Jenkins عمل <code>rollout undo</code> (طبقة 2).':'<b>Rollback أوتوماتيك عن طريق الـ metric gate.</b> النسخة كانت Ready بس بترجع أخطاء. Prometheus قال إن الـ 5xx فوق 5%، فـ Verify فشل و Jenkins رجّع النسخة اللي قبلها (طبقة 3 ← طبقة 2).';}
    return;}
   el.classList.add('ok');i++;
   if(i<7)step();else{$('#plog').textContent+='PASS metric gate\nDeployed 3bb725e1 to local\n';out.style.borderColor='var(--green)';out.innerHTML='<b>النسخة اتنشرت.</b> عدّت كل الفحوص وقعدت دقيقتين من غير أخطاء 5xx.';}
  },f==='none'?380:520);
 };step();
};

const RG={good:[[['v1','r'],['v1','r']],'البداية: نسختين v1 جاهزين.',[['v1','r'],['v1','r'],['v2','n']],'Kubernetes يعمل pod جديد v2 (maxSurge 1). لسه مش Ready، فمابياخدش طلبات.',[['v1','r'],['v1','r'],['v2','r']],'v2 بقى Ready ودخل الـ Service.',[['v1','r'],['v2','r']],'دلوقتي بس يشيل v1 واحد (maxUnavailable 0).',[['v1','r'],['v2','r'],['v2','n']],'يعمل v2 تاني.',[['v2','r'],['v2','r']],'خلص: نسختين v2 والزباين ماحسّوش بحاجة.'],
 bad:[[['v1','r'],['v1','r']],'البداية: نسختين v1 جاهزين.',[['v1','r'],['v1','r'],['v2','n']],'النسخة البايظة: v2 اتعمل بس /ready بيرجّع 503.',[['v1','r'],['v1','r'],['v2','x']],'v2 مش بيبقى Ready أبدًا. الـ rollout واقف، وv1 مش بيتشال لأن maxUnavailable 0.',[['v1','r'],['v1','r']],'kubectl rollout undo: v2 يتشال، ونرجع للـ ReplicaSet القديمة.']};
let rk='good',ri=0;
function roll(){
 const a=RG[rk],pods=a[ri*2],txt=a[ri*2+1];
 $('#lane').innerHTML=pods.map(p=>`<div class="p2 ${p[0]} ${p[1]==='n'?'nr':''} ${p[1]==='x'?'bad nr':''}">${p[0]}<br>${p[1]==='r'?'Ready':p[1]==='x'?'0/1 ✗':'starting'}</div>`).join('');
 $('#rtxt').textContent=txt;const ready=pods.filter(p=>p[1]==='r').length;
 $('#rcnt').innerHTML=`أخطاء للمستخدم: 0 <small style="font-size:15px;font-weight:600;color:var(--mute)">· pods Ready: <span class="num">${ready}</span></small>`;
 $('#rb').disabled=ri===0;$('#rf').disabled=ri===a.length/2-1;
}
$('#rgood').onclick=()=>{rk='good';ri=0;$('#rgood').classList.add('on');$('#rbad').classList.remove('on');roll();};
$('#rbad').onclick=()=>{rk='bad';ri=0;$('#rbad').classList.add('on');$('#rgood').classList.remove('on');roll();};
$('#rf').onclick=()=>{ri++;roll();};$('#rb').onclick=()=>{ri--;roll();};
roll();

const T=[['Install base packages','apt'],['Disable SSH password logins','lineinfile'],['Install k3s server (skipped when already installed)','shell + creates'],['Read join token','slurp'],['Service db → RDS','kubernetes.core.k8s']];
function idem(n){
 $('#itasks').innerHTML=T.map((t,i)=>`<div class="task"><span>${esc(t[0])}</span><b class="${n===1&&i!==3?'c':'o'}">${n===1&&i!==3?'changed':'ok'}</b></div>`).join('');
 $('#irecap').textContent=n===1?'server : ok=5 changed=4 failed=0':'server : ok=5 changed=0 failed=0';
 $('#i1').classList.toggle('on',n===1);$('#i2').classList.toggle('on',n===2);
}
$('#i1').onclick=()=>idem(1);$('#i2').onclick=()=>idem(2);idem(1);

const R=[['المتجر + السلة + طرق الدفع','v','البروفة 4 ديسمبر · app/web/app.py'],['Docker images + Compose','v','compose smoke test في الـ pipeline'],['Nginx + rate limit','v','nginx/default.conf · nginx-demo.sh'],['Kubernetes + probes + rolling update','v','k8s/base/'],['HPA 2 ← 4','v','البروفة · hpa.yaml'],['Prometheus + Grafana + 4 alerts','v','alert وصل firing'],['Jenkins 7 مراحل','v','builds #1 و #2 · 26 نوفمبر'],['Rollback أوتوماتيك (طبقة 1 و 2)','v','3 تجارب كلها 200'],['Metric gate (طبقة 3)','c','metric-gate.sh · بيشتغل في كل Verify؛ ماحصلش إنه رفض نسخة حقيقية'],['Terraform (EC2, RDS, S3, ALB)','e','47 مورد على MiniStack فقط'],['Ansible','s','syntax-check + list-tasks فقط'],['Docker Hub','n','لسه مفيش credential'],['AWS حقيقي','n','ما اتشغلش'],['Unit tests','n','مش موجودة'],['HTTPS على الـ ALB','n','HTTP بس'],['إرسال التنبيهات (email/Slack)','n','مفيش receiver'],['Central logging','n','stdout بس'],['Login / حسابات','n','مش في التطبيق']];
const RL={v:['v','اتنفّذ واتجرّب'],c:['v','اتنفّذ، اتجرّب جزئيًا'],e:['e','على المحاكي بس'],s:['e','متكتب، فحص ثابت بس'],n:['s','مش موجود / لسه']};
$('#rt').innerHTML=R.map(r=>`<tr><td>${esc(r[0])}</td><td><span class="chip ${RL[r[1]][0]}">${RL[r[1]][1]}</span></td><td>${esc(r[2])}</td></tr>`).join('');

}

};
