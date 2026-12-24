export function run(n) {
  let text = "";
  for (let i = 0; i < n; i++) {
    text += i;
    text += ",";
  }

  let h = 0x811c9dc5 | 0;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);

  let sum = 0;
  for (const part of text.split(",")) {
    if (part !== "") sum = (sum + Number.parseInt(part, 10)) | 0;
  }
  return h ^ sum;
}
