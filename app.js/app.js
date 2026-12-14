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
try{S[id].code=await sock.requestPairingCode(n)}catch(e){S[id].code='خطأ حاول تاني'}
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
app.get('/',(req,res)=>{res.send("<html><head><meta name='viewport' content='width=device-width'><style>body{background:#111;color:#fff;text-align:center;font-family:sans-serif;padding:20px}input{padding:15px;width:90%;border-radius:10px;border:none;font-size:18px}button{padding:15px 30px;background:#25D366;border:none;border-radius:10px;font-size:18px;font-weight:bold;margin-top:10px}.box{background:#222;padding:20px;border-radius:15px;margin-top:20px}</style></head><body><h1>SAEBR BOT 🤖</h1><p>اكتب رقمك مثال: 249912345678</p><input id='n' placeholder='2499xxxxxxxx'><br><button onclick='g()'>احصل على كود الربط</button><div class='box' id='o'>الكود ح يظهر هنا...</div><script>async function g(){let n=document.getElementById('n').value;let r=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({number:n})});let d=await r.json();document.getElementById('o').innerHTML='كودك:<h1 style=\"font-size:40px\">'+d.code+'</h1><p>واتساب > الأجهزة المرتبطة > ربط برقم الهاتف</p>'}<\/script></body></html>")})
app.post('/pair',async(req,res)=>{
const number=req.body.number.replace(/[^0-9]/g,'')
const id='user_'+number
S[id]={code:'جاري التوليد...'}
if(!fs.existsSync('sessions'))fs.mkdirSync('sessions')
startBot(number,id)
setTimeout(()=>res.json({code:S[id].code||'حاول تاني'}),8000)
})
app.listen(10000,()=>console.log('SAEBR شغال'))
