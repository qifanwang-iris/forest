export const slots = [
  ["none", "blue", "red", "tie"],
  ["none", "wind"],
  ["none", "leaf", "santa"],
];
export const defaults = [
  ["blue", "none", "none"],
  ["tie", "wind", "none"],
  ["none", "none", "leaf"],
];
export function wardrobe(data) {
  return defaults.map((set, i) =>
    set.map((v, j) => (slots[j].includes(data?.[i]?.[j]) ? data[i][j] : v)),
  );
}
export const namesByItem = {
  blue: "蓝莓围兜",
  red: "草莓围兜",
  tie: "薄荷领带",
  wind: "小风车",
  leaf: "四叶草",
  santa: "圣诞帽",
  none: "不佩戴",
};
export const views = {
  blue: "46 161 108 71",
  red: "46 161 108 71",
  tie: "45 154 140 62",
  wind: "147 103 94 110",
  leaf: "111 15 64 64",
  santa: "42 -42 127 100",
};
