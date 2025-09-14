const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const SECRET_KEY = 'miko_secure_key_2025';
const ALGORITHM = 'aes-256-cbc';
const IV = Buffer.alloc(16, 0);

function encrypt(text) {
    const cipher = crypto.createCipheriv(ALGORITHM, crypto.createHash('sha256').update(SECRET_KEY).digest(), IV);
    let encrypted = cipher.update(text, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    return encrypted;
}

// أدخل التوقيع هنا يدويًا
const signature = 'BOT-MIKO-UNIQUE-9876';

const encrypted = encrypt(signature);

// حفظ التوقيع المشفر في نفس الملف
fs.writeFileSync(path.join(__dirname, 'bot', '.signature.txt'), encrypted);

console.log('✅ تم تشفير التوقيع وحفظه.');