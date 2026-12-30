const clothes = {
  Navy: 0x152b50,
  Scarlet: 0xcb263b,
  Gold: 0xffb621,
  Cream: 0xfff1ce,
  Black: 0x222330,
  Pine: 0x197061,
  Lilac: 0xa78dda,
  Denim: 0x374663,
}
export const options = {
  skin: {
    Porcelain: 0xffdfc8,
    Sand: 0xf2bb8c,
    Honey: 0xd48c58,
    Amber: 0xb7734b,
    Chestnut: 0x975634,
    Umber: 0x773f2a,
    Espresso: 0x552c21,
    Ebony: 0x39201b,
  },
  hair: {
    Black: 0x211c24,
    Brown: 0x462821,
    Auburn: 0x903f25,
    Copper: 0xdb7036,
    Blond: 0xf4cd78,
    Silver: 0xc4c8d2,
    Pink: 0xec8faf,
    Blue: 0x4369ba,
  },
  hat: ['Red toque', 'Queen’s toque'],
  jacket: ['Varsity', 'Puffer', 'Track', 'Gaels jersey', 'Purple', 'Tricolour'],
  coat: clothes,
  scarf: ['None', 'Tricolour'],
  pants: ['Jeans', 'Cargo', 'Joggers'],
  denim: clothes,
  bike: ['Classic', 'Gold'],
}
// These jackets come in one colour, whatever jacket colour is chosen.
export const fixedCoat = { 'Gaels jersey': 0x132b57, Purple: 0x57288f, Tricolour: 0x152b50 }
export const original = {
  skin: 'Honey',
  hair: 'Brown',
  hat: 'Red toque',
  jacket: 'Varsity',
  coat: 'Navy',
  scarf: 'None',
  pants: 'Jeans',
  denim: 'Denim',
  bike: 'Classic',
}
export function outfit(value) {
  const result = { ...original }
  for (const [key, list] of Object.entries(options)) {
    const v = value?.[key]
    if (typeof v === 'string' && (Array.isArray(list) ? list.includes(v) : Object.hasOwn(list, v)))
      result[key] = v
  }
  return result
}
