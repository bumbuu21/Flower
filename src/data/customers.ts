import type { CustomerProfile } from '../types'

export const CUSTOMERS: CustomerProfile[] = [
  {
    id: 'emma',
    name: 'Emma',
    avatar: '👩🏻',
    tint: '#f7d3dd',
    personality: 'romantic',
    lines: [
      "I'd love something romantic!",
      'It’s for someone very special…',
      'Make my heart flutter, please!',
    ],
  },
  {
    id: 'lily',
    name: 'Lily',
    avatar: '👧🏽',
    tint: '#fde3c4',
    personality: 'cheerful',
    lines: ['Yay, flower time!', 'Something happy, please!', 'This is going to be so cute!'],
  },
  {
    id: 'mia',
    name: 'Mia',
    avatar: '👩🏾',
    tint: '#e6d4c3',
    personality: 'elegant',
    lines: ['Something elegant, darling.', 'Refined, but not fussy.', 'Impress me, please.'],
  },
  {
    id: 'sophie',
    name: 'Sophie',
    avatar: '👩🏼',
    tint: '#e8e0f3',
    personality: 'simple',
    lines: ['Keep it simple and sweet.', 'Nothing fancy for me!', 'Just a little something.'],
  },
  {
    id: 'olivia',
    name: 'Olivia',
    avatar: '👩🏻‍🦰',
    tint: '#fbdcc9',
    personality: 'colorful',
    lines: ['All the colours, please!', 'The brighter the better!', 'Surprise my eyes!'],
  },
  {
    id: 'ava',
    name: 'Ava',
    avatar: '👩🏿',
    tint: '#f2cfd8',
    personality: 'loves roses',
    lines: ['Roses are my weakness.', 'Something classic, please.', 'You know what I like!'],
  },
  {
    id: 'nina',
    name: 'Nina',
    avatar: '🧑🏻',
    tint: '#d9ecdc',
    personality: 'calm',
    lines: ['Something peaceful, please.', 'A quiet little bouquet.', 'Soft colours today.'],
  },
  {
    id: 'zoe',
    name: 'Zoe',
    avatar: '👩🏽‍🦱',
    tint: '#f6e0b8',
    personality: 'in a hurry',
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
