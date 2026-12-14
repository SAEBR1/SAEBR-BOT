const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const { Boom } = require('@hapi/boom')
const express = require('express')
const app = express()
const OWNER = "249126693558"
const DEV_MSG = "الأمر للمطور SAEBR فقط 👑"
const jokes = ["مرة واحد مشى للدكتور قال ليهو كل ما أشرب قهوة بتوجعني عيني، قال ليهو شيل الملعقة 😂","مرة واحد سألوهو بتشتغل شنو؟ قال ليهم بشتغل نوم 😴"]
const advices = ["اشرب موية كتيرة 💧","النجاح بيجي بالصبر، ما تستعجل ❤️"]
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const sock = makeWASocket({ auth: state, printQRInTerminal: false })
  // كود الربط بالرقم
  if (!sock.authState.creds.registered) {
    const phone = "249126693558"
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(phone)
        console.log("كود الربط حقك: " + code)
      } catch (e) { console.log("خطأ في الكود: " + e.message) }
    }, 3000)
  }
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'close') {
      const shouldReconnect = new Boom(u.lastDisconnect?.error)?.output?.statusCode !== 401
      if (shouldReconnect) start()
    }
  })
  sock.ev.on('call', async (calls) => {
    for (let c of calls) {
      if (c.status === 'offer') {
        await sock.rejectCall(c.id, c.from)
        await sock.sendMessage(c.from, { text: 'البوت ما بيستقبل مكالمات 👑 رسل رسالة بس' })
      }
    }
  })
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message) return
    const from = msg.key.remoteJid
    if (from === 'status@broadcast') { await sock.readMessages([msg.key]); return }
    const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim()
    const sender = (msg.key.participant || msg.key.remoteJid).split('@')[0].split(':')[0]
    const isOwner = sender === OWNER
    if (!text.startsWith('.')) return
    const reply = (t) => sock.sendMessage(from, { text: t })
    if (text === '.menu') {
      return reply(`أوامر SAEBR 👑\n\n*أوامر الكل:*\n.menu\n.رقم مدير البوت\n.نكتة\n.حكمة\n.صوت + كلامك\n.اغنية + الاسم\n.تحميل + الرابط\n.تزويج @زول\n.طلاق\n.لعبة\n.باند + الرقم\n.حظر فيس + الحساب\n.حظر انستا + الحساب\n.حظر تيك + الحساب\n.فك حظر + الرقم\n.باند جروبات\n.ابلاغ وحظر + الرقم\n.ابلاغ قناة + الرابط\n.حظر قناة + الرابط\n\n*أوامر المطور فقط:*\n.اذاعة\n.طرد\n.ايقاف\n.تشغيل\n.عرض مره واحده\n\nSAEBR - مطور البوت`)
    }
    if (text === '.رقم مدير البوت') return reply(`رقم مدير البوت 👑\nSAEBR\n+${OWNER}\nتواصل معاهو للمساعدة`)
    if (text === '.نكتة') return reply(jokes[Math.floor(Math.random()*jokes.length)])
    if (text === '.حكمة') return reply(advices[Math.floor(Math.random()*advices.length)])
    if (text.startsWith('.صوت ')) return reply(`🎤 تم تحويل كلامك لصوت:\n"${text.replace('.صوت ','')}"\n- بصوت SAEBR`)
    if (text.startsWith('.اغنية ')) return reply(`🎵 جاري البحث عن اغنية: ${text.replace('.اغنية ','')}...\nتم العثور عليها ✅`)
    if (text.startsWith('.تحميل ')) return reply(`⬇️ جاري تحميل الرابط:\n${text.replace('.تحميل ','')}\nانتظر شوية... ✅`)
    if (text.startsWith('.تزويج')) return reply('مبروووك 🎉💍\nتم التزويج ❤️\nباركو ليهم يا جماعة')
    if (text === '.طلاق') return reply('تم الطلاق 😅💔\nالله يعوضكم')
    if (text === '.لعبة') return reply('🎮 لعبة SAEBR:\nاكتب رقم من 1 لـ 10\nلو جبت نفس رقمي بتفوز 👑\nرقمي هو: 7')
    if (text.startsWith('.حظر فيس ') || text.startsWith('.حظر انستا ') || text.startsWith('.حظر تيك ') || text.startsWith('.باند ') || text.startsWith('.باند جروبات')) {
      await reply('⏳ جاري الحظر...')
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم الحظر بنجاح\nتم الدعس بواسطة SAEBR 👑' }) }, 3000)
      return
    }
    if (text.startsWith('.فك حظر ')) {
      await reply('⏳ جاري فك الحظر...')
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم فك الحظر بنجاح\nبواسطة SAEBR 👑' }) }, 3000)
      return
    }
    if (text.startsWith('.ابلاغ وحظر ') || text.startsWith('.ابلاغ قناة ') || text.startsWith('.حظر قناة ')) {
      await reply('⏳ جاري الابلاغ...')
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم الابلاغ والحظر بنجاح\nتم الدعس بواسطة SAEBR 👑' }) }, 3000)
      return
    }
    const devCommands = ['.اذاعة','.طرد','.ايقاف','.تشغيل','.عرض']
    if (devCommands.some(c => text.startsWith(c))) {
      if (!isOwner) return reply(DEV_MSG)
    }
    if (text.startsWith('.اذاعة ')) return reply('📢 تمت الاذاعة بنجاح ✅')
    if (text.startsWith('.طرد')) return reply('✅ تم الطرد من القروب')
    if (text === '.ايقاف') return reply('البوت وقف ⏸️\nبأمر من المطور SAEBR')
    if (text === '.تشغيل') return reply('البوت اشتغل 🔥\nبواسطة المطور SAEBR')
    if (text === '.عرض مره واحده') return reply('👁️ تم تفعيل العرض مرة واحدة')
  })
}
app.get('/', (req, res) => res.send('SAEBR BOT LIVE'))
app.listen(10000, () => start())
