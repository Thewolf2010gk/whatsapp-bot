const fs = require('fs-extra');
const path = require('path');

async function autoDeleteSession(dirPath, delayInMinutes = 10) {
    console.log(`[CLEANER] سيتم حذف الجلسة خلال ${delayInMinutes} دقيقة:`, dirPath);

    setTimeout(async () => {
        try {
            if (await fs.exists(dirPath)) {
                await fs.remove(dirPath);
                console.log(`[CLEANER] ✅ تم حذف مجلد الجلسة المؤقتة: ${dirPath}`);
            } else {
                console.log(`[CLEANER] المجلد غير موجود أو تم حذفه مسبقًا: ${dirPath}`);
            }
        } catch (e) {
            console.error(`[CLEANER] ❌ فشل في حذف مجلد الجلسة: ${dirPath}`, e.message);
        }
    }, delayInMinutes * 60 * 1000); // من دقائق إلى ميلي ثانية
}

module.exports = { autoDeleteSession };