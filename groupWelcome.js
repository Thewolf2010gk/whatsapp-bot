const fs = require('fs');
const path = require('path');

const welcomeFile = path.join(__dirname, 'haykala/welcomeStatus.json');
if (!fs.existsSync(welcomeFile)) fs.writeFileSync(welcomeFile, JSON.stringify({}));

function setWelcomeStatus(groupId, status) {
  const data = JSON.parse(fs.readFileSync(welcomeFile));
  data[groupId] = status;
  fs.writeFileSync(welcomeFile, JSON.stringify(data));
}

function getWelcomeStatus(groupId) {
  const data = JSON.parse(fs.readFileSync(welcomeFile));
  return data[groupId] === true;
}

module.exports = async (sock) => {
  sock.ev.on('group-participants.update', async (update) => {
    try {
      const groupId = update.id;
      const isEnabled = getWelcomeStatus(groupId);
      if (!isEnabled) return;

      for (const participant of update.participants) {
        const jid = participant;
        const number = jid.split('@')[0];

        if (update.action === 'add') {
          await sock.sendMessage(groupId, {
            text: `『مــٰـنــٰ♦️ـوࢪ/ه يا @${number}』💬`,
            mentions: [jid]
          });
        }

        if (update.action === 'remove') {
          await sock.sendMessage(groupId, {
            text: `👋🏻 وداعاً @${number}`,
            mentions: [jid]
          });
        }
      }
    } catch (err) {
      console.error('❌ خطأ في ترحيب:', err.message);
    }
  });

  // أمر .ترحيب تفعيل / اغلاق
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || !msg.key.remoteJid || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const body = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    if (!body) return;

    if (body.toLowerCase() === '.ترحيب تفعيل') {
      setWelcomeStatus(from, true);
      await sock.sendMessage(from, { text: '✅ تم تفعيل الترحيب في هذه المجموعة.' });
    }

    if (body.toLowerCase() === '.ترحيب اغلاق') {
      setWelcomeStatus(from, false);
      await sock.sendMessage(from, { text: '🚫 تم إيقاف الترحيب في هذه المجموعة.' });
    }
  });
};