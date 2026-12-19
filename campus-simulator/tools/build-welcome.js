import { readFileSync } from 'node:fs'
export function welcome() {
  const photos = {
    grant: 'Grant Hall',
    nixon: 'Nixon Field',
    stauffer: 'Stauffer Library',
    victoria: 'Victoria Hall',
  }
  const views = Object.entries(photos)
    .map(
      ([id, label]) =>
        `<img alt="${label}" src="data:image/jpeg;base64,${readFileSync('welcome/' + id + '.jpg').toString('base64')}">`,
    )
    .join('')
  return readFileSync('welcome/menu.html', 'utf8').replace('<!--VIEWS-->', views)
}
