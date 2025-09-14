const fs = require('fs');
const path = require('path');
const { eliteNumbers } = require('./haykala/elite.js');

const protectionPath = path.join(__dirname, 'haykala', 'protectionStatus.json');

// دالة لتحميل/تحديث حالة الحماية
function getProtectionStatus() {
  if (!fs.existsSync(protectionPath)) return {};
  return JSON.parse(fs.readFileSync(protectionPath));
}

function saveProtectionStatus(data) {
  fs.writeFileSync(protectionPath, JSON.stringify(data, null, 2));
}

module.exports = (sock) => {
  // تفعيل/تعطيل الحماية عبر الرسائل
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      if (!msg.message?.conversation || !msg.key.remoteJid?.endsWith('@g.us')) continue;

      const body = msg.message.conversation.toLowerCase();
      const groupId = msg.key.remoteJid;
      const sender = msg.key.participant || msg.key.remoteJid;
      const number = sender.split('@')[0];

      // فقط نخبة يمكنهم التحكم بالحماية
      if (!eliteNumbers.includes(number)) continue;

      let protection = getProtectionStatus();

      if (body === '.الحماية اغلاق') {
        protection[groupId] = false;
        saveProtectionStatus(protection);
        await sock.sendMessage(groupId, { text: '🚫 تم *إيقاف الحماية* في هذا القروب.' });
      } else if (body === '.الحماية تفعيل') {
        protection[groupId] = true;
        saveProtectionStatus(protection);
        await sock.sendMessage(groupId, { text: '✅ تم *تفعيل الحماية* في هذا القروب.' });
      }
    }
  });

  // تنفيذ حماية الإشراف
  sock.ev.on('group-participants.update', async (update) => {
    try {
      const groupId = update.id;
      const action = update.action;
      const participants = update.participants;

      if (!['promote', 'demote'].includes(action)) return;

      const protection = getProtectionStatus();
      if (!protection[groupId]) return; // الحماية غير مفعلة في هذا القروب

      const authorJid = update.author || '';
      const authorNumber = authorJid.split('@')[0];
      const isAuthorElite = eliteNumbers.includes(authorNumber);

      const groupMetadata = await sock.groupMetadata(groupId);
      const allParticipants = groupMetadata.participants;

      for (const jid of participants) {
        const userNumber = jid.split('@')[0];
        const mention = `@${userNumber}`;
        const authorMention = `@${authorNumber}`;

        if (action === 'promote') {
          await sock.sendMessage(groupId, {
            text: `✅ تم اعطاء اشراف بواسطة ${authorMention}\nالعضو ${mention}\n${isAuthorElite ? 'هاذا الشخص نخبة تم الاشراف بنجاح' : 'تم ملاحظة ان هاذا الشخص قام بعطاء اشراف وهوا ليس نخبة تم سحب اشراف جميع غير نخبة'}`,
            mentions: [jid, authorJid]
          }).catch(() => {});
        } else if (action === 'demote') {
          await sock.sendMessage(groupId, {
            text: `🚫 تم سحب اشراف بواسطة ${authorMention}\nالمشرف السابق ${mention}\n${isAuthorElite ? 'هاذا الشخص نخبة تم سحب الاشراف بنجاح' : 'تم ملاحظة ان هاذا الشخص قام بسحب اشراف وهوا ليس نخبة تم سحب اشراف جميع غير نخبة'}`,
            mentions: [jid, authorJid]
          }).catch(() => {});
        }
      }

      if (!isAuthorElite) {
        const adminList = allParticipants.filter(p => p.admin === 'admin' || p.admin === 'superadmin');
        for (const admin of adminList) {
          const num = admin.id.split('@')[0];
          if (!eliteNumbers.includes(num)) {
            await sock.groupParticipantsUpdate(groupId, [admin.id], 'demote').catch(() => {});
          }
        }
      }

    } catch (err) {
      console.error('❌ خطأ داخل group-participants.update:', err.message);
    }
  });
};