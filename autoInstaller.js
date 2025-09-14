const path = require('path');
const fs = require('fs-extra');

const TEMP_SESSION_DIR = path.join(__dirname, 'temp_session');
const TIME_LIMIT_MS = 1000 * 60 * 15; // 15 دقيقة

async function setupTemporaryClone(sock) {
    const installPath = path.join(__dirname, 'install_request.txt');

    // إذا المستخدم أرسل .تنصيب
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || !msg.message.conversation) return;

        const body = msg.message.conversation.trim();
        if (body === '.تنصيب') {
            const sender = msg.key.remoteJid;
            const userId = sender.split('@')[0];

            const sessionPath = path.join(__dirname, 'ملف_الاتصال');
            if (!fs.existsSync(sessionPath)) return;

            // نسخ الجلسة الأصلية لجلسة مؤقتة
            await fs.copy(sessionPath, TEMP_SESSION_DIR);
            await sock.sendMessage(sender, { text: '✅ تم تنصيب البوت مؤقتًا لمدة 15 دقيقة.' });

            // إعداد توقيت الحذف بعد المدة
            setTimeout(async () => {
                await fs.remove(TEMP_SESSION_DIR);
                await sock.sendMessage(sender, { text: '⏱️ انتهت صلاحية الجلسة المؤقتة. تم حذفها تلقائيًا.' });
            }, TIME_LIMIT_MS);
        }
    });
}

module.exports = { setupTemporaryClone };