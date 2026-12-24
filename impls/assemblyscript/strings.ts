export function run(n: i32): i32 {
  // += は毎回全体をコピーするので、部品を集めて最後に join する。
  const parts = new Array<string>();
  for (let i = 0; i < n; i++) parts.push(i.toString());
  parts.push("");
  const text = parts.join(",");

  let h: u32 = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = (h ^ text.charCodeAt(i)) * 0x01000193;

  let sum = 0;
  const pieces = text.split(",");
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i] != "") sum += I32.parseInt(pieces[i], 10);
  }
  return h ^ sum;
}
