/** Dirty Soda To-Go Kits — signature kits and build-your-own, from the client poster. */

export const DIRTY_SODA_MENU = {
  slug: 'dirty-sodas',
  headline: 'Dirty Soda To-Go Kits',
  /** Sorts after Protein Treats (8) and before Bulk Wellness Product (9+). */
  order: 8.5,
  intro: 'Sparkling water, flavored syrups and optional milk, packed in a grab-and-go kit.',
  image: {
    url: '/images/dirty-soda-kits/menu-poster.png',
    alt: 'Dirty Soda To-Go Kits menu with signature kits and create your own options',
  },
  signatureKits: [
    {
      name: 'Raspberry Nectarine Cloud',
      recipe: 'Raspberry Nectarine • Strawberry + French vanilla',
    },
    {
      name: 'Blackberry Coconut Cream',
      recipe: 'Blackberry Lemonade • Blackberry + coconut',
    },
    {
      name: 'Strawberry Melon Splash',
      recipe: 'Melon Medley • Watermelon + strawberry',
    },
    {
      name: 'Guava Coconut Dream',
      recipe: 'Guava Berry • Coconut + French vanilla',
    },
    {
      name: 'Strawberry Lime Cream',
      recipe: 'Lemon Lime • Strawberry + French vanilla',
    },
    {
      name: 'White Chocolate Berry',
      recipe: 'Summer Berry • White chocolate + strawberry',
    },
    {
      name: 'Apple Berry Fizz',
      recipe: 'Lemon Lime • Green apple + strawberry',
      liftOff: 'Optional lemon-lime LiftOff • 75 mg caffeine',
    },
    {
      name: 'Berry Bolt',
      recipe: 'Summer Berry • Strawberry + blue raspberry',
      liftOff: 'Optional pomegranate LiftOff • 75 mg caffeine',
    },
  ],
  pricing: {
    caffeineFree: [
      { size: '24 oz', price: '$7.50' },
      { size: '32 oz', price: '$8.50' },
    ],
    withCaffeine: [
      { size: '24 oz', price: '$8.50' },
      { size: '32 oz', price: '$9.50' },
    ],
  },
  caffeineNote:
    'All sodas are caffeine-free. Add caffeine to any soda for an additional charge. Please specify caffeine on your order.',
  createYourOwn: {
    title: 'Create Your Own',
    rule: 'Choose 1 can + 2 syrup flavors.',
    milk: 'Milk optional: 2 milk portions or no milk.',
    canFlavors: [
      'Raspberry Nectarine',
      'Blackberry Lemonade',
      'Melon Medley',
      'Guava Berry',
      'Lemon Lime',
      'Summer Berry',
    ],
    syrupFlavors: [
      'Strawberry',
      'Banana',
      'Watermelon',
      'White chocolate',
      'Caramel',
      'S’mores',
      'Toasted marshmallow',
      'Salted caramel',
      'Caramel apple',
      'Pumpkin',
      'Hazelnut',
      'French vanilla',
      'Brown sugar',
      'Blackberry',
      'Coconut',
      'Lemongrass',
      'Green apple',
      'Blue raspberry',
    ],
  },
  payments: 'Zelle • Venmo • Cash App • Credit card in person',
} as const;
