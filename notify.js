
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SECRET_KEY = 'miko_secure_key_2025'; // مفتاح تشفير سري - لا تشاركه
const ALGORITHM = 'aes-256-cbc';
const IV = Buffer.alloc(16, 0); // IV ثابت (مقبول للأمان البسيط في حالتك)

// دالة لفك التشفير
function decrypt(text) {
    try {
        const decipher = crypto.createDecipheriv(ALGORITHM, crypto.createHash('sha256').update(SECRET_KEY).digest(), IV);
        let decrypted = decipher.update(text, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch {
        return 'unknown'; // في حال فشل فك التشفير
    }
}

async function notifyOwnerAboutClone(sock) {
    const trackingGroup = 'K02l8t6JZKg2AEfaDRJXtt@g.us';

    const signPath = path.join(__dirname, 'bot', '.signature.txt');

    let BOT_SIGNATURE = 'unknown';

    // قراءة التوقيع المشفر وفك تشفيره
    if (fs.existsSync(signPath)) {
        const encryptedSignature = fs.readFileSync(signPath, 'utf8').trim();
        BOT_SIGNATURE = decrypt(encryptedSignature);
    }

    const host = require('os').hostname();

    const msg = `🚨 تم تشغيل نسخة من البوت\n📍 التوقيع: ${BOT_SIGNATURE}\n🖥️ الجهاز: ${host}\n📅 التاريخ: ${new Date().toLocaleString()}`;

    await sock.sendMessage(trackingGroup, { text: msg });
}

module.exports = { notifyOwnerAboutClone };
