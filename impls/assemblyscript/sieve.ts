export function run(n: i32): i32 {
  const composite = new Uint8Array(n + 1);
  for (let i = 2; i * i <= n; i++) {
    if (composite[i] != 0) continue;
    for (let j = i * i; j <= n; j += i) composite[j] = 1;
  }
  let count = 0;
  for (let i = 2; i <= n; i++) {
    if (composite[i] == 0) count++;
  }
  return count;
}
