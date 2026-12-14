const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const { Boom } = require('@hapi/boom')
const express = require('express')
const app = express()

const BOT_NAME = "SAEBR"

const jokes = ["مرة واحد ماشي وقع، قال الأرض دي بتحبني شديد 😂","ليه الكمبيوتر زعلان؟ عشان الماوس خلى الكيبورد 😂","واحد قال لصاحبو أنا ذكي، قال ليهو اثبت؟ قال ليهو أنا ما محتاج اثبت 😎"]
const advices = ["اشرب موية كتيرة 💧","ما تقارن نفسك بزول، انت ماشي في طريقك ✨","خليك قريب من الناس البترفع معنوياتك ❤️"]

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')
    const sock = makeWASocket({ auth: state, printQRInTerminal: true })
    sock.ev.on('creds.update', saveCreds)
    sock.ev.on('connection.update', (u) => {
        if (u.connection === 'close') {
            const shouldReconnect = new Boom(u.lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut
            if (shouldReconnect) start()
        }
    })
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return
        const from = msg.key.remoteJid
        const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").trim()
        await new Promise(r => setTimeout(r, 800))
        if (text === 'سلام' || text === 'هاي') {
            await sock.sendMessage(from, { text: `أهلا بيك 🔥 أنا *${BOT_NAME}*\nاكتب !مساعدة عشان تشوف أوامري` })
        }
        else if (text === '!مساعدة') {
            await sock.sendMessage(from, { text: `*أنا ${BOT_NAME} 🤖*\n\n!نكتة - أضحكك 😂\n!حكمة - نصيحة لليوم ✨\n!منو_صانعك - تعرف صانعي ❤️` })
        }
        else if (text === '!نكتة') {
            await sock.sendMessage(from, { text: jokes[Math.floor(Math.random() * jokes.length)] })
        }
        else if (text === '!حكمة') {
            await sock.sendMessage(from, { text: advices[Math.floor(Math.random() * advices.length)] })
        }
        else if (text === '!منو_صانعك') {
            await sock.sendMessage(from, { text: `صانعي هو *SAEBR* 👑` })
        }
    })
}
start()

app.get('/', (req,res) => res.send('بوت SAEBR شغال 🔥'))
app.listen(3000, () => console.log('SAEBR شغال'))
