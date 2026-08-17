import type { CustomerProfile } from '../types'

/**
 * Customers are drawn as little SVG characters, so each one carries its own
 * palette and hair shape rather than an emoji.
 */
export const CUSTOMERS: CustomerProfile[] = [
  {
    id: 'emma',
    name: 'Emma',
    personality: 'romantic',
    skin: '#f3d0bb',
    hair: '#5b3a2e',
    hairStyle: 'long',
    shirt: '#e58fae',
    lines: [
      "I'd love something romantic!",
      'It’s for someone very special…',
      'Make my heart flutter, please!',
    ],
  },
  {
    id: 'lily',
    name: 'Lily',
    personality: 'cheerful',
    skin: '#e8b78f',
    hair: '#2f2622',
    hairStyle: 'twintails',
    shirt: '#f2c14e',
    lines: ['Yay, flower time!', 'Something happy, please!', 'This is going to be so cute!'],
  },
  {
    id: 'mia',
    name: 'Mia',
    personality: 'elegant',
    skin: '#8d5a3c',
    hair: '#1f1713',
    hairStyle: 'bun',
    shirt: '#9d84cd',
    lines: ['Something elegant, darling.', 'Refined, but not fussy.', 'Impress me, please.'],
  },
  {
    id: 'sophie',
    name: 'Sophie',
    personality: 'simple',
    skin: '#f6dcc8',
    hair: '#c9a227',
    hairStyle: 'bob',
    shirt: '#a9c2a1',
    lines: ['Keep it simple and sweet.', 'Nothing fancy for me!', 'Just a little something.'],
  },
  {
    id: 'olivia',
    name: 'Olivia',
    personality: 'colorful',
    skin: '#f2cdb0',
    hair: '#c8552b',
    hairStyle: 'curly',
    shirt: '#5fb4c4',
    lines: ['All the colours, please!', 'The brighter the better!', 'Surprise my eyes!'],
  },
  {
    id: 'ava',
    name: 'Ava',
    personality: 'loves roses',
    skin: '#6b4028',
    hair: '#241a15',
    hairStyle: 'curly',
    shirt: '#d96e94',
    lines: ['Roses are my weakness.', 'Something classic, please.', 'You know what I like!'],
  },
  {
    id: 'nina',
    name: 'Nina',
    personality: 'calm',
    skin: '#f0d3bd',
    hair: '#7c6b76',
    hairStyle: 'short',
    shirt: '#8fb8a0',
    lines: ['Something peaceful, please.', 'A quiet little bouquet.', 'Soft colours today.'],
  },
  {
    id: 'zoe',
    name: 'Zoe',
    personality: 'in a hurry',
    skin: '#d9a06b',
    hair: '#3b2b23',
    hairStyle: 'ponytail',
    shirt: '#e8834e',
    lines: ['I’m in a rush — help!', 'Quick quick quick!', 'Running late, sorry!'],
  },
]

export function pickCustomer(lastId?: string): CustomerProfile {
  const pool = CUSTOMERS.filter((c) => c.id !== lastId)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function pickLine(profile: CustomerProfile): string {
  return profile.lines[Math.floor(Math.random() * profile.lines.length)]
}
