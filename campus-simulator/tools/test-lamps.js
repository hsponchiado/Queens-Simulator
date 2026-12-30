import { build } from 'esbuild'
import assert from 'node:assert/strict'

// Place the lamps of both campuses and check that none stands on a street, a path or in a doorway.
const { outputFiles } = await build({
  stdin: {
    contents: `
      export { streetLamps, atPost } from './src/night.js'
      export { roads, segmentDistance } from './src/map.js'
      export * from './src/westPlan.js'
      export { Group } from 'three'`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
  define: { LOCAL_ROOM: 'false' },
})
const { streetLamps, atPost, roads, westRoads, westFree, westStops, westExtra, segmentDistance, Group } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))
for (const [west, streets, clear, least] of [
  [false, roads, () => true, 600],
  [true, westRoads, westFree, 200],
]) {
  const scene = new Group()
  const posts = streetLamps(scene, west, streets, { height: () => 0, clear })
  assert(posts.length > least, 'Too few lamps: ' + posts.length)
  for (const [x, z] of posts) {
    assert(clear(x, z), 'Lamp inside something solid at ' + [x, z])
    assert(atPost(west, x, z), 'People cannot see the post at ' + [x, z])
    for (const [w, p] of streets)
      for (let i = 1; i < p.length; i++)
        assert(segmentDistance(x, z, p[i - 1], p[i]) > w / 2 + 0.2, 'Lamp on a path at ' + [x, z])
  }
  if (west)
    for (const s of [...westStops, ...westExtra])
      assert(!atPost(true, s.x, s.z), 'Lamp on the arrival point of ' + s.name)
}
console.log('Lamps keep clear of streets, paths and arrival points.')
