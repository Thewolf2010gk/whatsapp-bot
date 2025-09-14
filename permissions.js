const fs = require('fs');
const path = require('path');
const { isElite } = require('./elite');
const { isGuest } = require('./guests');

const getMode = () => {
  const modePath = path.join(process.cwd(), 'data', 'mode.txt');
  if (fs.existsSync(modePath)) {
    const content = fs.readFileSync(modePath, 'utf-8');
    const match = content.match(/\[(on|off|not)\]/i);
    if (match) return match[1];
  }
  return 'off';
};

const isAllowed = (commandName, number) => {
  const mode = getMode();

  if (mode === 'off') return true; // الكل مسموح له
  if (mode === 'on') return isElite(number) || isGuest(number); // فقط نخبة وضيوف
  if (mode === 'not') {
    const restrictedPath = path.join(process.cwd(), 'data', 'elite-commands.json');
    if (fs.existsSync(restrictedPath)) {
      const restricted = JSON.parse(fs.readFileSync(restrictedPath));
      if (restricted.includes(commandName)) {
        return isElite(number); // الأمر مقيد → نخبة فقط
      }
    }
    return true; // الكل مسموح له بباقي الأوامر
  }

  return true; // fallback
};

module.exports = {
  isAllowed,
  getMode
};