/** Practice data for `npm run dev:mock` and the tests. Same shapes as the API, kept in memory only. */
const minutes = (count: number) => new Date(Date.now() + count * 60_000).toISOString();
const days = (count: number) => minutes(count * 1440);

export const categories = [
  { id: 2, name: 'Ceramics', slug: 'ceramics' },
  { id: 5, name: 'Jewelry', slug: 'jewelry' },
  { id: 4, name: 'Leather', slug: 'leather' },
  { id: 1, name: 'Pottery', slug: 'pottery' },
  { id: 3, name: 'Weaving', slug: 'weaving' },
  { id: 6, name: 'Woodwork', slug: 'woodwork' },
];

export const stores = [
  { id: 1, artisan_id: 1, name: 'Hassan Pottery', slug: 'hassan-pottery', logo_url: '/samples/potter.jpg', is_active: true, description: 'Handmade pottery and ceramics from Fes, shaped for real kitchens, long meals and warm homes.',
    artisan: { id: 1, name: 'Hassan Artisan', bio: 'Hassan learned pottery in Fes, in a family workshop where everyday objects were treated with the same care as ceremonial pieces.', craft_type: 'pottery', city: 'Fes', region: 'Fes-Meknes', status: 'active' } },
  { id: 2, artisan_id: 2, name: 'Fatima Loom Studio', slug: 'fatima-loom-studio', logo_url: '/samples/loom.jpg', is_active: true, description: 'Woven textiles, throws and rugs made with calm palettes and tactile finishes.',
    artisan: { id: 2, name: 'Fatima Weaver', bio: 'Fatima works between Rabat and Salé, weaving pieces that balance traditional rhythm with quieter palettes.', craft_type: 'weaving', city: 'Rabat', region: 'Rabat-Sale-Kenitra', status: 'active' } },
  { id: 3, artisan_id: 3, name: 'Atelier Youssef', slug: 'atelier-youssef', logo_url: '/samples/workshop.jpg', is_active: true, description: 'Carved home pieces and small furniture accents made in Marrakech.',
    artisan: { id: 3, name: 'Youssef Ben Omar', bio: 'Youssef carves cedar and walnut into small furniture objects and everyday pieces.', craft_type: 'woodwork', city: 'Marrakech', region: 'Marrakech-Safi', status: 'active' } },
];

type Row = [name: string, slug: string, price: string, stock: number, category: number, store: number, photos: string[]];
const rows: Row[] = [
  ['Handmade Tagine', 'handmade-tagine', '177.00', 13, 1, 1, ['tagine', 'tagine-lid', 'tagine-band']],
  ['Fes Painted Vase', 'fes-painted-vase', '280.00', 4, 2, 1, ['vase-green']],
  ['Woven Leather Pouf', 'woven-leather-pouf', '520.00', 2, 4, 3, ['pouf-sand']],
  ['Ceramic Bowl Set', 'ceramic-bowl-set', '132.00', 9, 1, 1, ['bowls']],
  ['Wool Kilim Runner', 'wool-kilim-runner', '390.00', 3, 3, 2, ['kilim']],
  ['Ceramic Bowl Set, Cobalt', 'ceramic-bowl-set-cobalt', '132.00', 6, 2, 1, ['bowls-cobalt']],
  ['Tan Leather Pouf', 'tan-leather-pouf', '520.00', 5, 4, 2, ['pouf']],
  ['Dark Clay Tagine', 'dark-clay-tagine', '185.00', 1, 1, 1, ['tagine-dark']],
  ['Walnut Spice Box', 'walnut-spice-box', '134.00', 7, 6, 3, []],
];

export const products = rows.map(([name, slug, price, stock, category_id, store_id, photos], index) => ({
  id: index + 1,
  store_id,
  artisan_id: store_id,
  category_id,
  name,
  slug,
  price,
  stock,
  description: 'Made by hand in the workshop, in small numbers. No two pieces are quite the same.',
  images: photos.map((photo) => `/samples/${photo}.jpg`),
  status: 'active' as 'active' | 'pending' | 'inactive' | 'suspended',
  is_published: true,
  total_units_sold: [14, 6, 0, 9][index] ?? 0,
  created_at: days(-index),
  updated_at: days(-index),
  deleted_at: null as string | null,
}));

export const reviews = [
  { id: 1, user_id: 1, product_id: 1, rating: 5, comment: 'The tagine feels solid and balanced, and looks even better on the table than in the photos.', user: { id: 1, name: 'Amina H.' }, created_at: days(-12) },
  { id: 2, user_id: 3, product_id: 1, rating: 4, comment: 'Lovely piece with a warm finish.', user: { id: 3, name: 'Leo M.' }, created_at: days(-30) },
];

export const users = [
  { id: 14, name: 'Sara Bennett', email: 'sara.buyer@lamsa.ma', phone: '+212 612 345 678', address: '12 rue Ibn Battouta', avatar: null, role: 'buyer', is_profile_complete: true, created_at: days(-90) },
  { id: 2, name: 'Hassan Artisan', email: 'artisan@lamsa.ma', phone: null, address: null, avatar: null, role: 'artisan', is_profile_complete: false, created_at: days(-200),
    artisan_profile: { id: 1, bio: '', city: 'Fes', region: 'Fes-Meknes', status: 'active', craft_type: 'pottery' } },
  { id: 5, name: 'Nora Alami', email: 'new.artisan@lamsa.ma', phone: null, address: null, avatar: null, role: 'artisan', is_profile_complete: false, created_at: days(-1),
    artisan_profile: { id: 9, bio: '', city: 'Safi', region: 'Marrakech-Safi', status: 'pending', craft_type: 'ceramics' } },
];

export interface MockBid {
  id: number;
  auction_id: number;
  amount: number;
  user_id: number;
  name: string;
  created_at: string;
}
export const bids: MockBid[] = [
  { id: 1, auction_id: 1, amount: 290, user_id: 3, name: 'Omar T.', created_at: minutes(-90) },
  { id: 2, auction_id: 1, amount: 320, user_id: 4, name: 'Nadia K.', created_at: minutes(-20) },
  { id: 3, auction_id: 2, amount: 470.98, user_id: 14, name: 'Sara Bennett', created_at: minutes(-60) },
  { id: 4, auction_id: 3, amount: 250, user_id: 14, name: 'Sara Bennett', created_at: minutes(-300) },
  { id: 5, auction_id: 3, amount: 276.3, user_id: 4, name: 'Nadia K.', created_at: minutes(-30) },
  { id: 6, auction_id: 5, amount: 340, user_id: 14, name: 'Sara Bennett', created_at: days(-5) },
];

const auction = (id: number, name: string, photo: string[], category_id: number, store_id: number, starting_price: number, status: string, starts_at: string, ends_at: string) => ({
  id, name, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'), category_id, store_id, starting_price, status, starts_at, ends_at,
  description: 'Painted freehand in the workshop. One of a kind.', images: photo.map((item) => `/samples/${item}.jpg`), reserve_price: null as number | null, winner_id: null as number | null,
});
export const auctions = [
  auction(1, 'Atlas Ceramic Vessel', ['vase', 'vase-band', 'vase-neck'], 2, 1, 200, 'active', days(-2), minutes(42)),
  auction(2, 'Woven Salon Runner', ['kilim-indigo'], 3, 2, 300, 'active', days(-1), minutes(321)),
  auction(3, 'Dark Leather Pouf', ['pouf-dark'], 4, 3, 180, 'active', days(-1), minutes(723)),
  auction(4, 'Tall Fes Vase', ['vase-ochre'], 2, 1, 240, 'scheduled', days(2), days(5)),
  { ...auction(5, 'Sand Serving Bowls', ['bowls-ochre'], 1, 1, 120, 'ended', days(-8), days(-4)), winner_id: 14 },
];

export interface MockOrder {
  id: number;
  user_id: number;
  artisan_id: number;
  status: string;
  shipping_address: string;
  payment_method: string;
  notes: string | null;
  lines: { product_id: number; quantity: number }[];
  created_at: string;
}
const order = (id: number, user_id: number, status: string, address: string, lines: [number, number][], ago: number, notes: string | null = null, artisan_id = 1): MockOrder => ({
  id, user_id, artisan_id, status, shipping_address: address, payment_method: 'cash', notes, lines: lines.map(([product_id, quantity]) => ({ product_id, quantity })), created_at: days(-ago),
});
const sara = 'Sara Bennett, 12 rue Ibn Battouta, Rabat 10000';
export const orders: MockOrder[] = [
  order(1046, 3, 'pending', 'Leo M., 8 rue Tahar Sebti, Casablanca 20250', [[6, 2]], 0, 'Please pack the bowls separately, they are gifts.'),
  order(1045, 14, 'pending', sara, [[5, 1]], 0, null, 2),
  order(1044, 14, 'processing', sara, [[1, 1], [4, 1]], 0),
  order(1031, 14, 'shipped', sara, [[2, 1]], 15),
  order(1018, 14, 'delivered', sara, [[3, 1]], 33, null, 3),
  order(1015, 6, 'delivered', 'Salma R., 9 boulevard Mohammed V, Oujda 60000', [[1, 2]], 40),
  order(1009, 7, 'cancelled', 'Yassine E., 30 avenue Diouri, Kenitra 14000', [[4, 1]], 45),
  order(1002, 8, 'delivered', 'Karim B., 17 rue Rouamzine, Meknes 50000', [[2, 3], [4, 2]], 75),
  order(990, 9, 'delivered', 'Omar T., 3 rue de Fes, Agadir 80000', [[1, 3]], 110),
];

export const cart = new Map<number, Map<number, number>>();
export const favourites = new Map<number, Set<number>>([[14, new Set([5, 6])]]);
export const pages = [{ title: 'Shipping and returns', slug: 'shipping-and-returns', content: '## Shipping\n\nEach workshop packs and sends its own parcels.\n\n## Returns\n\nThis is practice text. An admin writes the real page.', updated_at: days(-10) }];
