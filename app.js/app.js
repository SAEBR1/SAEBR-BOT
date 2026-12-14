const {default:makeWASocket,useMultiFileAuthState,DisconnectReason}=require('@whiskeysockets/baileys')
const {Boom}=require('@hapi/boom')
const express=require('express')
const fs=require('fs')
const app=express()
app.use(express.json())
const S={}
async function startBot(n,id){
const {state,saveCreds}=await useMultiFileAuthState('sessions/'+id)
const sock=makeWASocket({auth:state,printQRInTerminal:false})
sock.ev.on('creds.update',saveCreds)
if(!sock.authState.creds.registered){
await new Promise(r=>setTimeout(r,3000))
for(let i=0;i<3;i++){
try{const c=await sock.requestPairingCode(n);S[id].code=c;break}catch(e){await new Promise(r=>setTimeout(r,3000))}
}
if(!S[id].code||S[id].code==='جاري التوليد...')S[id].code='خطأ حاول تاني'
}
sock.ev.on('connection.update',u=>{
if(u.connection==='open')S[id].status='connected'
if(u.connection==='close'){
const r=new Boom(u.lastDisconnect?.error)?.output?.statusCode!==DisconnectReason.loggedOut
if(r)startBot(n,id)
}})
sock.ev.on('messages.upsert',async({messages})=>{
const m=messages[0]
if(!m.message||m.key.fromMe)return
const f=m.key.remoteJid
const t=(m.message.conversation||m.message.extendedTextMessage?.text||"").trim()
if(t==='سلام')await sock.sendMessage(f,{text:'أهلا بيك 🔥 أنا بوت SAEBR\nاكتب !مساعدة'})
if(t==='!مساعدة')await sock.sendMessage(f,{text:'*بوت SAEBR 🤖*\n\n!نكتة\n!حكمة\n!منو_صانعك\n!تنصيب'})
if(t==='!نكتة')await sock.sendMessage(f,{text:'مرة واحد ماشي وقع، قال الأرض دي بتحبني شديد 😂'})
if(t==='!حكمة')await sock.sendMessage(f,{text:'اشرب موية كتيرة 💧'})
if(t==='!منو_صانعك')await sock.sendMessage(f,{text:'صانعي هو *SAEBR* 👑'})
if(t==='!تنصيب')await sock.sendMessage(f,{text:'خش موقع التنصيب:\nhttps://saebr-bot.onrender.com'})
})
}
app.get('/',(req,res)=>{res.send(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAEBR BOT</title><style>*{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',Tahoma,sans-serif}body{background:#000;color:#00ff88;overflow-x:hidden;min-height:100vh}#matrix{position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;opacity:.35}.wrap{position:relative;z-index:2;max-width:480px;margin:0 auto;padding:25px 18px;text-align:center}.intro{height:230px;display:flex;flex-direction:column;justify-content:center;align-items:center}.brackets{font-size:52px;font-weight:900;color:#00ff88;letter-spacing:2px}.brackets span{display:inline-block;transition:all 1s}.brackets.open .bl{transform:translateX(-18px)}.brackets.open .br{transform:translateX(18px)}#welcome{font-size:32px;font-weight:900;color:#fff;text-shadow:0 0 20px #00ff88;min-height:45px;margin-top:5px}#sub{font-size:17px;color:#00ff88;margin-top:8px;opacity:0;transition:1s}#sub.show{opacity:1}.card{background:rgba(0,20,10,.85);border:1px solid #00ff88;border-radius:20px;padding:22px;box-shadow:0 0 30px rgba(0,255,136,.35);margin-top:10px}h1{font-size:28px;color:#fff}h1 span{color:#00ff88}.desc{color:#aaa;font-size:14px;margin:10px 0 18px}input{width:100%;padding:16px;border-radius:12px;border:1px solid #00ff88;background:#000;color:#fff;font-size:19px;text-align:center;outline:none}input:focus{box-shadow:0 0 15px #00ff88}.hint{font-size:13px;color:#00ff88;margin-top:8px}button{width:100%;padding:16px;background:#007bff;color:#fff;border:none;border-radius:12px;font-size:20px;font-weight:900;margin-top:16px;cursor:pointer;box-shadow:0 0 20px rgba(0,123,255,.6)}button:active{transform:scale(.97)}.box{background:#001a0f;border:1px dashed #00ff88;border-radius:15px;padding:18px;margin-top:18px;min-height:110px}.box h2{font-size:16px;color:#fff}.code{font-size:44px;letter-spacing:8px;color:#00ff88;text-shadow:0 0 15px #00ff88;margin:10px 0}.wish{color:#ffd700;font-size:15px;font-weight:bold}.back{color:#00ff88;font-size:14px;margin-top:8px}.foot{margin-top:20px;color:#666;font-size:12px}</style></head><body><canvas id="matrix"></canvas><div class="wrap"><div class="intro"><div class="brackets" id="br"><span class="bl">[</span><span id="in"></span><span class="br">]</span></div><div id="welcome"></div><div id="sub">SAEBR تاريخ يدرسه الاجيال 👑</div></div><div class="card"><h1>SAEBR <span>BOT 🤖</span></h1><p class="desc">بوت واتساب سريع • آمن • احترافي</p><input id="n" type="tel" placeholder="2499xxxxxxxx"><div class="hint">اكتب رقمك مع رمز الدولة دون + أو صفر</div><button onclick="g()">توليد كود الربط</button><div class="box" id="o"><h2>كود الربط ح يظهر هنا...</h2><p style="color:#888;font-size:13px;margin-top:8px">واتساب &gt; الأجهزة المرتبطة &gt; ربط برقم الهاتف</p></div><div class="foot">عودة SAEBR © 2026</div></div></div><script>const c=document.getElementById('matrix');const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const chars='SAEBR01<>[]{}#$%&*';const drops=Array(Math.floor(c.width/16)).fill(1);function draw(){x.fillStyle='rgba(0,0,0,0.08)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#00ff88';x.font='16px monospace';for(let i=0;i<drops.length;i++){let t=chars[Math.floor(Math.random()*chars.length)];x.fillText(t,i*16,drops[i]*16);if(drops[i]*16>c.height&&Math.random()>0.975)drops[i]=0;drops[i]++}}setInterval(draw,50);function beep(f,t){try{let a=new (window.AudioContext||window.webkitAudioContext)();let o=a.createOscillator();let g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0.15,a.currentTime);o.start();o.stop(a.currentTime+t)}catch(e){}}let txt='عودة SAEBR';let el=document.getElementById('in');setTimeout(()=>{document.getElementById('br').classList.add('open');beep(880,0.2);let i=0;let iv=setInterval(()=>{el.textContent=txt.slice(0,++i);beep(600+i*30,0.08);if(i>=txt.length){clearInterval(iv);document.getElementById('welcome').textContent='';setTimeout(()=>{document.getElementById('sub').classList.add('show');beep(1200,0.4)},300)}},120)},600);async function g(){beep(900,0.15);let n=document.getElementById('n').value;if(!n){alert('اكتب رقمك أول');return}document.getElementById('o').innerHTML='<h2>⏳ جاري توليد الكود...</h2>';let r=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({number:n})});let d=await r.json();beep(1200,0.3);document.getElementById('o').innerHTML='<h2>كود الربط الخاص بك هو :</h2><div class=code>'+d.code+'</div><div class=wish>يتمنى لك SAEBR تجربة ممتعة ✨</div><div class=back>عودة SAEBR</div><p style=color:#aaa;font-size:13px;margin-top:10px>واتساب > الأجهزة المرتبطة > ربط برقم الهاتف</p>'}</script></body></html>`)})
app.post('/pair',async(req,res)=>{
const number=req.body.number.replace(/[^0-9]/g,'')
const id='user_'+number
S[id]={code:'جاري التوليد...'}
if(!fs.existsSync('sessions'))fs.mkdirSync('sessions')
startBot(number,id)
setTimeout(()=>res.json({code:S[id].code||'حاول تاني'}),15000)
})
app.listen(10000,()=>console.log('SAEBR شغال'))
