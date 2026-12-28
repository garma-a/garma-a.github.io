# The shops of the street

`sheet.js` draws one picture with everything the shops need: eight signs, the shelves behind the glass, posters, awning cloth and four plain surfaces. `src/lib/journey/worlds/city/shops.js` builds the shops from it. The names are invented.

```
npm i --prefix <folder> @fontsource/{lalezar,cairo,aref-ruqaa,el-messiri,rakkas,changa,lemonada}     # all SIL OFL 1.1
npm i --prefix <folder> sharp playwright
NODE_PATH=<folder>/node_modules node tools/shops/draw.cjs <folder>/node_modules/@fontsource static/scans
```

Alpha says how much something shines in the evening: 255 not at all, 128 like a light box. After a change raise `EDITION` in `src/lib/journey/worlds/scans.js`.
