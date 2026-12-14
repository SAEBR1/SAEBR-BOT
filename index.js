const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const { Boom } = require('@hapi/boom')
const express = require('express')
const app = express()

// ===== المطور / الادمن - بيتحكم في كل شي =====
const OWNER = "249126693558"
const DEV_MSG = "الأمر للمطور SAEBR فقط 👑\nانت ما ادمن"
const PHONE = process.env.PHONE_NUMBER || "249126693558"

const jokes = ["مرة واحد مشى للدكتور قال ليهو كل ما أشرب قهوة بتوجعني عيني، قال ليهو شيل الملعقة 😂","مرة واحد سألوهو بتشتغل شنو؟ قال ليهم بشتغل نوم 😴","مرة واحد دخل المطعم قال ليهم عندكم عصير؟ قالو ليهو اي، قال ليهم طيب ادوني موية 😂"]
const advices = ["اشرب موية كتيرة 💧","النجاح بيجي بالصبر، ما تستعجل ❤️","خليك قريب من الناس البتحبك 👑"]

let sock
let botStopped = false
let warnings = {}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  sock = makeWASocket({ auth: state, printQRInTerminal: false, markOnlineOnConnect: false, generateHighQualityLinkPreview: false, browser: ["SAEBR-BOT", "Chrome", "1.0"] })
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect } = u
    if (connection === 'close') {
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode
      console.log('اتقطع، الكود:', code)
      if (code !== DisconnectReason.loggedOut) start()
    }
    if (connection === 'open') console.log('SAEBR شغال ✅ متصل بالواتساب')
    if (!state.creds.registered) {
      try {
        await new Promise(r => setTimeout(r, 3000))
        const code = await sock.requestPairingCode(PHONE)
        console.log('=== PAIRING CODE ===')
        console.log(code)
        console.log('===================')
      } catch(e) { console.log('خطأ في كود الربط:', e.message) }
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
    if (!msg.message || msg.key.fromMe) return
    const from = msg.key.remoteJid
    if (from === 'status@broadcast') { await sock.readMessages([msg.key]); return }
    const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || '').trim()
    const sender = (msg.key.participant || msg.key.remoteJid).split('@')[0].split(':')[0]
    const isOwner = sender === OWNER
    const isGroup = from.endsWith('@g.us')
    if (!text.startsWith('.')) return
    const reply = (t) => sock.sendMessage(from, { text: t })

    // ===== أوامر المطور فقط - ايقاف / تشغيل =====
    if (text === '.ايقاف') {
      if (!isOwner) return reply(DEV_MSG)
      botStopped = true
      return reply('البوت وقف ⏸️\nبأمر من المطور SAEBR 👑\nعشان تشغلو تاني اكتب .تشغيل')
    }
    if (text === '.تشغيل') {
      if (!isOwner) return reply(DEV_MSG)
      botStopped = false
      return reply('البوت اشتغل 🔥\nبواسطة المطور SAEBR 👑')
    }
    if (botStopped && !isOwner) return

    // ===== أوامر المطور فقط - طرد / تحذير / اذاعة =====
    if (text.startsWith('.طرد')) {
      if (!isOwner) return reply(DEV_MSG)
      const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
      if (!isGroup) return reply('الأمر دا في القروبات بس')
      if (!target) return reply('منشن الزول الداير تطردو\nمثال: .طرد @زول')
      try { await sock.groupParticipantsUpdate(from, [target], 'remove'); return reply('✅ تم الطرد من القروب\nبواسطة المطور SAEBR 👑') } catch { return reply('ما قدرت اطردو، البوت ما ادمن في القروب') }
    }
    if (text.startsWith('.تحذير') || text.startsWith('.انذار')) {
      if (!isOwner) return reply(DEV_MSG)
      const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
      if (!target) return reply('منشن الزول\nمثال: .تحذير @زول')
      warnings[target] = (warnings[target] || 0) + 1
      if (warnings[target] >= 3) {
        warnings[target] = 0
        if (isGroup) { try { await sock.groupParticipantsUpdate(from, [target], 'remove') } catch {} }
        return reply('⚠️ تحذير رقم 3\nتم الطرد بعد 3 تحذيرات 👑')
      }
      return reply(`⚠️ تحذير ${warnings[target]}/3\nللزول دا\nبواسطة المطور SAEBR 👑`)
    }
    if (text.startsWith('.اذاعة ')) {
      if (!isOwner) return reply(DEV_MSG)
      return reply('📢 تمت الاذاعة بنجاح ✅\nبواسطة المطور SAEBR')
    }
    if (text === '.عرض مره واحده') {
      if (!isOwner) return reply(DEV_MSG)
      return reply('👁️ تم تفعيل العرض مرة واحدة')
    }

    // ===== أوامر الكل =====
    if (text === '.menu') return reply(`أوامر SAEBR 👑\n\n*أوامر الكل:*\n.menu\n.رقم مدير البوت\n.نكتة\n.حكمة\n.صوت + كلامك\n.اغنية + الاسم\n.تحميل + الرابط\n.تزويج @زول\n.طلاق\n.لعبة\n.باند + الرقم\n.حظر فيس + الحساب\n.حظر انستا + الحساب\n.حظر تيك + الحساب\n.فك حظر + الرقم\n.باند جروبات\n.ابلاغ وحظر + الرقم\n.ابلاغ قناة + الرابط\n.حظر قناة + الرابط\n\n*أوامر المطور فقط 👑:*\n.ايقاف - يوقف البوت\n.تشغيل - يشغل البوت\n.طرد @زول - يطرد من القروب\n.تحذير @زول - 3 تحذيرات = طرد\n.اذاعة + رسالتك\n.عرض مره واحده\n\nالمطور: SAEBR - +249126693558`)
    if (text === '.رقم مدير البوت') return reply(`رقم مدير البوت 👑\nSAEBR\n+${OWNER}`)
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
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم الحظر بنجاح\nتم الدعس بواسطة SAEBR 👑' }) }, 2000)
      return
    }
    if (text.startsWith('.فك حظر ')) {
      await reply('⏳ جاري فك الحظر...')
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم فك الحظر بنجاح\nبواسطة SAEBR 👑' }) }, 2000)
      return
    }
    if (text.startsWith('.ابلاغ وحظر ') || text.startsWith('.ابلاغ قناة ') || text.startsWith('.حظر قناة ')) {
      await reply('⏳ جاري الابلاغ...')
      setTimeout(async () => { await sock.sendMessage(from, { text: '✅ تم الابلاغ والحظر بنجاح\nتم الدعس بواسطة SAEBR 👑' }) }, 2000)
      return
    }
  })
}
app.get('/', (req, res) => res.send('SAEBR BOT LIVE - ' + new Date().toISOString()))
app.listen(process.env.PORT || 10000, () => start())
