const { eliteNumbers } = require('./haykala/elite.js');

module.exports = (sock) => {

  // مراقبة دخول أو تحديث المشاركين في المجموعات
  sock.ev.on('group-participants.update', async (update) => {
    try {
      const groupId = update.id;
      const participants = update.participants;

      const metadata = await sock.groupMetadata(groupId);
      const allParticipants = metadata.participants;

      for (const jid of participants) {
        const number = jid.split('@')[0];
        if (eliteNumbers.includes(number)) {
          const isAdmin = allParticipants.find(p => p.id === jid)?.admin;

          if (!isAdmin) {
            // إرسال رسالة تنبيه وإعطاء إشراف
            await sock.sendMessage(groupId, {
              text: `🚨 تم ملاحظة نخبة بدون اشراف @${number}\n✅ تم اعطائه اشراف فوراً`,
              mentions: [jid]
            });

            await sock.groupParticipantsUpdate(groupId, [jid], 'promote');
          }
        }
      }
    } catch (err) {
      console.error('❌ خطأ في auto-elite-promote:', err.message);
    }
  });

  // التفاعل مع رسائل النخبة ?
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
      if (type !== 'notify') return;

      for (const msg of messages) {
        if (!msg.key || !msg.key.remoteJid || !msg.message || msg.key.fromMe) return;

        const jid = msg.key.participant || msg.key.remoteJid;
        const number = jid.split('@')[0];

        // إذا المرسل من النخبة
        if (eliteNumbers.includes(number)) {
          await sock.sendMessage(msg.key.remoteJid, {
            react: {
              text: '?',
              key: msg.key
            }
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('❌ خطأ في التفاعل مع النخبة:', err.message);
    }
  });

};