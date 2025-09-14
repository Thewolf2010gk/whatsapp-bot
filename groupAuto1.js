const { eliteNumbers } = require('./haykala/elite.js');

module.exports = (sock) => {
  sock.ev.on('group-participants.update', async (update) => {
    try {
      const groupId = update.id;
      const action = update.action;
      const participants = update.participants;

      let groupMetadata;
      try {
        groupMetadata = await sock.groupMetadata(groupId);
      } catch {
        groupMetadata = { subject: 'مجموعة', desc: 'لا يوجد وصف' };
      }

      const groupName = groupMetadata.subject || 'مجموعة';

      if (['promote', 'demote'].includes(action)) {
        const authorJid = update.author || '';
        const authorNumber = authorJid.split('@')[0];
        const isAuthorElite = eliteNumbers.includes(authorNumber);

        for (const jid of participants) {
          const userNumber = jid.split('@')[0];
          const isUserElite = eliteNumbers.includes(userNumber);
          const mention = `@${userNumber}`;
          const authorMention = `@${authorNumber}`;
          let text = '';

          if (action === 'promote') {
            text =
`*❍━━━══━━❪🌸❫━━══━━━❍*
*❍⇇تم ترقيه↜❪${mention}❫*
*❍⇇بواسطت↜❪${authorMention}❫*
*❍↜تم الاشراف بنجاح*
*❍━━━══━━❪🌸❫━━══━━━❍*`;
          } else { // demote
            if (isUserElite) {
              await sock.groupParticipantsUpdate(groupId, [jid], 'promote').catch(() => {});

              if (authorJid && !isAuthorElite) {
                await sock.groupParticipantsUpdate(groupId, [authorJid], 'demote').catch(() => {});

                text =
`*🚨 تنبيه أمني!*
*عضو نخبة (${mention}) تم سحب إشرافه في المجموعة: ${groupName}*
*↜ بواسطة: ${authorMention} (ليس من النخبة)*
*✅ تمت استعادة الإشراف*
*❌ تم سحب إشراف ${authorMention} بسبب التعدي*`;
              } else {
                text =
`*ℹ️ تم استعادة إشراف النخبة ${mention} تلقائيًا.*
*↜ بواسطة نخبة: ${authorMention}*
*⚠️ لا يُسمح بسحب إشراف من أعضاء النخبة.*`;
              }
            } else {
              text =
`*❍━━━══━━❪🌸❫━━══━━━❍*
*❍⇇تم اعفاء↜❪${mention}❫*
*❍⇇بواسطت↜❪${authorMention}❫*
*❍↜للاسف تم اعفائك من رتبتك😔💔*
*❍━━━══━━❪🌸❫━━══━━━❍*`;
            }
          }

          await sock.sendMessage(groupId, {
            text,
            mentions: [jid, authorJid].filter(Boolean)
          }).catch(() => {});
        }

        // 🔥 تفعيل الحماية في حالة التلاعب من غير نخبة أو لو غير معروف (author غير موجود)
        if (!authorJid || !isAuthorElite) {
          const allAdmins = groupMetadata.participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin');
          const adminJids = allAdmins.map(p => p.id);

          // 🔥 سحب إشراف الكل ما عدا النخبة
          for (const p of adminJids) {
            const number = p.id.split('@')[0];
            if (!eliteNumbers.includes(number)) {
              await sock.groupParticipantsUpdate(groupId, [p.id], 'demote').catch(() => {});
            }
          }

          // 🔥 إعطاء إشراف للنخبة غير المشرفين حاليًا
          const participantsNoAdmin = groupMetadata.participants.filter(p => !p.admin);
          for (const member of participantsNoAdmin) {
            const number = member.id.split('@')[0];
            if (eliteNumbers.includes(number)) {
              await sock.groupParticipantsUpdate(groupId, [member.id], 'promote').catch(() => {});

              const mention = `@${number}`;
              const authorMention = `@${authorNumber}`;

              const msg =
`*❍━━━══━━❪🌸❫━━══━━━❍*
*❍⇇تم ترقيه↜❪${mention}❫*
*❍⇇بواسطت↜❪${authorMention || 'النظام'}❫*
*❍↜تم الاشراف بنجاح*
*❍━━━══━━❪🌸❫━━══━━━❍*`;

              await sock.sendMessage(groupId, {
                text: msg,
                mentions: [member.id].concat(authorJid || []).filter(Boolean)
              }).catch(() => {});

              await sock.sendMessage(groupId, {
                text: `*✅ العضو ${mention} نخبة وتم إعطاؤه الإشراف بنجاح.*`,
                mentions: [member.id]
              }).catch(() => {});
            }
          }
        }

      }

    } catch (err) {
      console.error('❌ خطأ داخل group-participants.update:', err.message);
    }
  });
};