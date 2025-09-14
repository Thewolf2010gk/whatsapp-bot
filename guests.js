import fs from 'fs';
import path from 'path';

export let guestNumbers = [
  '2061768912949',
  '251067279368313',
  '7993571721290',
  '90469862269041',
  '227113927991491'
];

export const extractPureNumber = (jid) => {
  return jid.toString().replace(/[@:].*/g, '');
};

export const isGuest = (number) => {
  if (!number) return false;
  const pureNumber = extractPureNumber(number);
  return guestNumbers.includes(pureNumber);
};

export const updateGuestNumbers = () => {
  const guestPath = path.join(process.cwd(), 'haykala', 'guests.js');
  const numbersStr = guestNumbers.map(num => `'${num}'`).join(',\n  ');
  const newContent = `import fs from 'fs';\nimport path from 'path';\n\nexport let guestNumbers = [\n  ${numbersStr}\n];\n\nexport const extractPureNumber = (jid) => {\n  return jid.toString().replace(/[@:].*/g, '');\n};\n\nexport const isGuest = ${isGuest.toString()};\n\nexport const updateGuestNumbers = ${updateGuestNumbers.toString()};\n\nexport const addGuestNumber = ${addGuestNumber.toString()};\n\nexport const removeGuestNumber = ${removeGuestNumber.toString()};\n`;

  fs.writeFileSync(guestPath, newContent);
};

export const addGuestNumber = (number) => {
  if (!guestNumbers.includes(number)) {
    guestNumbers.push(number);
    updateGuestNumbers();
  }
};

export const removeGuestNumber = (number) => {
  const index = guestNumbers.indexOf(number);
  if (index > -1) {
    guestNumbers.splice(index, 1);
    updateGuestNumbers();
  }
};
