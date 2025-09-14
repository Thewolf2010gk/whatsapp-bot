const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'reactData.json');

// تأكد من وجود ملف البيانات
if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify({}));
}

// تحميل البيانات من الملف
function loadData() {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

// حفظ البيانات في الملف
function saveData(data) {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

module.exports = {
    command: ['.رياكت'],
    description: '🔁 تفعيل تفاعل تلقائي على شخص أو نفسك',
    category: 'عام',
    async execute(sock, msg, args) {
        const reactEmoji = args[0];
        if (!reactEmoji) return await sock.sendMessage(msg.chat, { text: '❌ الرجاء كتابة إيموجي بعد الأمر' });

        const target = msg.mentionedJid?.[0] || msg.key.participant || msg.key.remoteJid;
        if (!target) return await sock.sendMessage(msg.chat, { text: '❌ لم يتم تحديد شخص' });

        const data = loadData();
        data[target] = reactEmoji;
        saveData(data);

        await sock.sendMessage(msg.chat, {
            text: `✅ سيتم التفاعل بـ ${reactEmoji} على كل رسائل ${target.includes('@s.whatsapp.net') ? '@' + target.split('@')[0] : 'العضو'}`,
            mentions: [target]
        });
    },

    async listen(sock, msg) {
        const sender = msg.key.participant || msg.key.remoteJid;
        const data = loadData();
        const emoji = data[sender];
        if (!emoji) return;

        // تفاعل على الرسالة
        try {
            await sock.sendMessage(msg.key.remoteJid, {
                react: {
                    text: emoji,
                    key: msg.key,
                }
            });
        } catch (e) {
            console.error('خطأ في إرسال التفاعل:', e);
        }
    }
};