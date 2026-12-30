/*
 * The Little Wow collection: the 18 balloon sculptures from littlewowballoons.com
 * (repo littlewowballoonsmarketing), moved here 2026-12-30 because Hao is
 * letting that domain go ("把内容都搬过来"). Names, notes, forms, palettes and
 * difficulty stars are the old site's, word for word; the Chinese notes and
 * the tile colours were added here.
 *
 * Order is the catalogue order: the first entry is No. 01. Photographs are
 * transparent cut-outs in /public/balloons/pieces. Optional fields (film,
 * steps, balloons, time) only show once filled.
 */

export type PieceTile = "sun" | "coral" | "mint" | "sky" | "lilac";

export type Piece = {
  slug: string;
  /** The colour tile the cut-out stands on: one the piece's own colours do not vanish into. */
  tile: PieceTile;
  name: string;
  nameZh: string;
  form: string;
  /**
   * How hard the piece is to make, in stars: 1 is a first twist, 5 is the hardest.
   * Halves are allowed. Anything above 5 is shown as off the scale.
   */
  difficulty: number;
  palette: { name: string; swatches: string[] };
  /** One or two sentences describing what is in the photograph. */
  note: string;
  noteZh: string;
  image: { src: string; width: number; height: number; alt: string };
  film?: { src: string; poster?: string };
  steps?: string[];
  balloons?: string;
  time?: string;
};

export const pieces: Piece[] = [
  {
    slug: "dog",
    tile: "sky",
    noteZh: "人人都认识的那一只：四条腿、两只耳朵、一条尾巴，粉粉的，还戴着黄色项圈。",
    name: "The Dog",
    nameZh: "小狗",
    form: "Animal",
    difficulty: 1,
    palette: { name: "Rose pink, lemon", swatches: ["#F99FBC", "#F5D83B"] },
    note: "The one everybody knows: four legs, two ears and a tail in soft pink, finished with a yellow collar.",
    image: {
      src: "/balloons/pieces/dog.webp",
      width: 822,
      height: 728,
      alt: "The Dog, a pink balloon dog with a yellow collar",
    },
  },
  {
    slug: "bear",
    tile: "mint",
    noteZh: "一只坐着的粉色小熊，圆耳朵竖着，小爪子收在身前。",
    name: "The Bear",
    nameZh: "小熊",
    form: "Animal",
    difficulty: 1.5,
    palette: { name: "Rose pink", swatches: ["#FB9CB7"] },
    note: "A seated bear in soft pink, round ears up and paws tucked in.",
    image: {
      src: "/balloons/pieces/bear.webp",
      width: 607,
      height: 839,
      alt: "The Bear, a seated pink balloon bear",
    },
  },
  {
    slug: "sword",
    tile: "lilac",
    noteZh: "长长的黄色剑身，环形护手，剑柄是一串小珠子。",
    name: "The Sword",
    nameZh: "宝剑",
    form: "Prop",
    difficulty: 1,
    palette: { name: "Lemon yellow", swatches: ["#F7D808"] },
    note: "A long yellow blade with a looped guard and a beaded grip.",
    image: {
      src: "/balloons/pieces/sword.webp",
      width: 308,
      height: 975,
      alt: "The Sword, a yellow balloon sword with a beaded grip",
    },
  },
  {
    slug: "four-petal-flower",
    tile: "lilac",
    noteZh: "蓝、红、橙、粉四片双层花瓣，围着绿色花心，立在高高的绿茎上。",
    name: "Four-Petal Flower",
    nameZh: "四瓣花",
    form: "Flower",
    difficulty: 3,
    palette: {
      name: "Blue, red, orange, pink, green",
      swatches: ["#1877E0", "#E53C2E", "#F47B20", "#F896A4", "#84C132"],
    },
    note: "Four double petals in blue, red, orange and pink around a green heart, on a tall green stem.",
    image: {
      src: "/balloons/pieces/four-petal-flower.webp",
      width: 670,
      height: 928,
      alt: "Four-Petal Flower, a balloon flower with blue, red, orange and pink petals",
    },
  },
  {
    slug: "dinosaur",
    tile: "sun",
    noteZh: "长脖子、带棱的背、四条结实的腿，一身深绿。",
    name: "The Dinosaur",
    nameZh: "恐龙",
    form: "Animal",
    difficulty: 1,
    palette: { name: "Emerald, moss", swatches: ["#1C780B", "#579F10"] },
    note: "A long neck, a ridged back and four sturdy legs, all in deep green.",
    image: {
      src: "/balloons/pieces/dinosaur.webp",
      width: 952,
      height: 745,
      alt: "The Dinosaur, a green balloon dinosaur with a ridged back",
    },
  },
  {
    slug: "fish",
    tile: "coral",
    noteZh: "一条蓝色的珊瑚鱼，鱼鳍舒展，眼睛是亮黄色的。",
    name: "The Fish",
    nameZh: "小鱼",
    form: "Animal",
    difficulty: 4,
    palette: { name: "Sapphire, lemon, sky", swatches: ["#067EDA", "#F4D21F", "#7CC4EA"] },
    note: "A blue reef fish with sweeping fins and a bright yellow eye.",
    image: {
      src: "/balloons/pieces/fish.webp",
      width: 713,
      height: 917,
      alt: "The Fish, a blue balloon fish with a yellow eye",
    },
  },
  {
    slug: "rose",
    tile: "sky",
    noteZh: "一朵裹得紧紧的红玫瑰花苞，长茎上带两片绿叶。",
    name: "The Rose",
    nameZh: "玫瑰",
    form: "Flower",
    difficulty: 2,
    palette: { name: "Red, leaf green", swatches: ["#F90902", "#42A20B"] },
    note: "A red rosebud, tightly folded, with two green leaves on a long stem.",
    image: {
      src: "/balloons/pieces/rose.webp",
      width: 319,
      height: 809,
      alt: "The Rose, a red balloon rose on a green stem",
    },
  },
  {
    slug: "rainbow-lollipop",
    tile: "lilac",
    noteZh: "天蓝、黄、桃色一圈圈盘起来，插在浅蓝色的棒子上。",
    name: "Rainbow Lollipop",
    nameZh: "彩虹棒棒糖",
    form: "Sweet",
    difficulty: 3,
    palette: { name: "Peach, lemon, sky blue", swatches: ["#F3C9B5", "#FBDA0C", "#AAD2DF"] },
    note: "Rings of sky blue, yellow and peach, coiled into a lollipop on a pale blue stick.",
    image: {
      src: "/balloons/pieces/rainbow-lollipop.webp",
      width: 430,
      height: 912,
      alt: "Rainbow Lollipop, coiled rings of peach, yellow and blue balloons on a stick",
    },
  },
  {
    slug: "sceptre",
    tile: "sun",
    noteZh: "一颗紫色圆球，嵌在桃色和青柠色的托里，下面是长长的桃色手柄。",
    name: "The Sceptre",
    nameZh: "权杖",
    form: "Wand",
    difficulty: 3,
    palette: { name: "Violet, peach, lime", swatches: ["#8C74F3", "#FFBE8D", "#BACB46"] },
    note: "A violet orb set in a collar of peach and lime, raised on a long peach handle.",
    image: {
      src: "/balloons/pieces/sceptre.webp",
      width: 267,
      height: 864,
      alt: "The Sceptre, a balloon wand topped with a violet orb",
    },
  },
  {
    slug: "bow-wand",
    tile: "mint",
    noteZh: "浅粉色圆球系着天蓝色蝴蝶结，配一根细细的蓝色魔法棒。",
    name: "Bow Wand",
    nameZh: "蝴蝶结魔法棒",
    form: "Wand",
    difficulty: 3,
    palette: { name: "Blush pink, sky blue", swatches: ["#FAC1D5", "#8AD4F2"] },
    note: "A pale pink orb tied with a sky-blue bow, on a slender blue wand.",
    image: {
      src: "/balloons/pieces/bow-wand.webp",
      width: 246,
      height: 839,
      alt: "Bow Wand, a pink balloon orb with a blue bow on a blue wand",
    },
  },
  {
    slug: "wrist-corsage",
    tile: "sky",
    noteZh: "一朵黄心红花，用粉色腕带戴在手腕上。",
    name: "Wrist Corsage",
    nameZh: "手腕花",
    form: "Wearable",
    difficulty: 2,
    palette: { name: "Red, yellow, pink", swatches: ["#F70104", "#F4C21C", "#F59BB5"] },
    note: "A red flower with a yellow centre, worn at the wrist on a pink band.",
    image: {
      src: "/balloons/pieces/wrist-corsage.webp",
      width: 645,
      height: 524,
      alt: "Wrist Corsage, a red balloon flower worn on a wrist",
    },
  },
  {
    slug: "octopus",
    tile: "mint",
    noteZh: "浅粉色的脑袋，两只大眼睛，蓝、橙、黄三色的长触手。",
    name: "The Octopus",
    nameZh: "章鱼",
    form: "Animal",
    difficulty: 2,
    palette: {
      name: "Blush, blue, orange, yellow",
      swatches: ["#F7D0D9", "#039CEA", "#F47B20", "#F1C232"],
    },
    note: "A pale pink head, two wide eyes and long arms in blue, orange and yellow.",
    image: {
      src: "/balloons/pieces/octopus.webp",
      width: 877,
      height: 538,
      alt: "The Octopus, a balloon octopus with a pink head and colourful arms",
    },
  },
  {
    slug: "sphere-in-a-cube",
    tile: "coral",
    noteZh: "十二条黄色棱边搭成一个立方体，里面关着一颗青绿色的球。",
    name: "Sphere in a Cube",
    nameZh: "笼中球",
    form: "Structure",
    difficulty: 5,
    palette: { name: "Lemon yellow, turquoise", swatches: ["#FEE90B", "#1E9FB4"] },
    note: "A turquoise sphere held inside a cube of twelve yellow edges.",
    image: {
      src: "/balloons/pieces/sphere-in-a-cube.webp",
      width: 803,
      height: 807,
      alt: "Sphere in a Cube, a turquoise balloon held inside a yellow balloon cube",
    },
  },
  {
    slug: "lantern",
    tile: "mint",
    noteZh: "一只深红色的圆灯笼，一棱一棱像切过的宝石，顶和穗子是金色的。",
    name: "The Lantern",
    nameZh: "灯笼",
    form: "Festival piece",
    difficulty: 5,
    palette: { name: "Deep red, gold", swatches: ["#C30417", "#F2B705"] },
    note: "A round lantern in deep red, ribbed like a cut stone and finished with gold at the crown and the tassel.",
    image: {
      src: "/balloons/pieces/lantern.webp",
      width: 629,
      height: 1100,
      alt: "The Lantern, a ribbed red balloon lantern with gold crown and tassel",
    },
  },
  {
    slug: "spring",
    tile: "sky",
    noteZh: "用红气球写的“春”字，里面嵌了一朵小黄花。",
    name: "Spring",
    nameZh: "春",
    form: "Character",
    difficulty: 5,
    palette: { name: "Red, yellow", swatches: ["#CF010C", "#F2C21B"] },
    note: "The character 春, spring, written in red balloons with a small yellow flower set inside.",
    image: {
      src: "/balloons/pieces/spring.webp",
      width: 1100,
      height: 817,
      alt: "Spring, the character 春 made from red balloons",
    },
  },
  {
    slug: "mario-and-luigi",
    tile: "sun",
    noteZh: "戴帽子、穿背带裤的两兄弟并排站着。胡子是黑色小泡泡，手套是一簇白色小泡泡，帽子上的字母是手画的。",
    name: "Mario and Luigi",
    nameZh: "马里奥兄弟",
    form: "Figures",
    difficulty: 100,
    palette: {
      name: "Red, green, blue, gold",
      swatches: ["#D62A22", "#3FA535", "#4B84D8", "#B8902F"],
    },
    note: "Two brothers in caps and overalls, side by side. The moustaches are black bubbles, the gloves are clusters of white ones, and the letters on the caps are drawn on by hand.",
    image: {
      src: "/balloons/pieces/mario-and-luigi.webp",
      width: 1100,
      height: 902,
      alt: "Mario and Luigi as balloon figures, one in a green cap and one in a red cap",
    },
  },
  {
    slug: "blossom-staff",
    tile: "lilac",
    noteZh: "圆圆的橘色花开在青柠色叶子上，花茎是黄色和粉色拧在一起的，护手是一圈粉色小泡泡。",
    name: "Blossom Staff",
    nameZh: "花杖",
    form: "Wand",
    difficulty: 5,
    palette: {
      name: "Tangerine, lime, yellow, pink",
      swatches: ["#E0452A", "#9DBE2C", "#F0C02A", "#F6A9B8"],
    },
    note: "A round tangerine bloom on lime leaves, carried on a stem of yellow and pink twisted together, with a ring of pink bubbles for a guard.",
    image: {
      src: "/balloons/pieces/blossom-staff.webp",
      width: 457,
      height: 1100,
      alt: "Blossom Staff, a balloon staff with an orange bloom, green leaves and a spiral stem in yellow and pink",
    },
  },
  {
    slug: "paw-wands",
    tile: "coral",
    noteZh: "一对白色魔法棒，顶端的圆环里各嵌一个爪印：一个柠檬黄，一个粉色。",
    name: "Paw Wands",
    nameZh: "爪印魔法棒",
    form: "Wand",
    difficulty: 3,
    palette: { name: "White, lemon, pink", swatches: ["#F1F1F3", "#F3D21E", "#F08FB6"] },
    note: "A pair of white wands, each ending in a ring with a paw print set inside: one in lemon yellow, one in pink.",
    image: {
      src: "/balloons/pieces/paw-wands.webp",
      width: 930,
      height: 1067,
      alt: "Paw Wands, two white balloon wands with a yellow and a pink paw print",
    },
  },
];

/** The piece shown first on the home tile and the share card. */
export const FLAGSHIP = "mario-and-luigi";

export const FORM_ZH: Record<string, string> = {
  Animal: "动物",
  Prop: "道具",
  Flower: "花",
  Sweet: "糖果",
  Wand: "魔法棒",
  Wearable: "戴在身上的",
  Structure: "结构",
  "Festival piece": "节庆",
  Character: "汉字",
  Figures: "人物",
};

const DIFFICULTY_NAMES = ["Beginner", "Easy", "Intermediate", "Advanced", "Expert", "Off the scale"];
const DIFFICULTY_NAMES_ZH = ["入门", "简单", "中等", "进阶", "高手", "爆表"];

/** The star band a piece falls in: 1 to 5, or 6 for anything off the scale. A bear at 1.5 sits in band 1. */
export const difficultyBand = (difficulty: number) =>
  difficulty > 5 ? 6 : Math.max(1, Math.floor(difficulty));

export const difficultyName = (difficulty: number) => DIFFICULTY_NAMES[difficultyBand(difficulty) - 1];
export const difficultyNameZh = (difficulty: number) => DIFFICULTY_NAMES_ZH[difficultyBand(difficulty) - 1];

export const pieceNumber = (index: number) => String(index + 1).padStart(2, "0");

export function findPiece(slug: string) {
  const index = pieces.findIndex((p) => p.slug === slug);
  if (index === -1) return null;
  const count = pieces.length;
  return {
    piece: pieces[index],
    index,
    previous: { piece: pieces[(index - 1 + count) % count], index: (index - 1 + count) % count },
    next: { piece: pieces[(index + 1) % count], index: (index + 1) % count },
  };
}

export const TILE_CLASS: Record<PieceTile, string> = {
  sun: "bg-sun",
  coral: "bg-coral",
  mint: "bg-mint",
  sky: "bg-sky",
  lilac: "bg-lilac",
};
