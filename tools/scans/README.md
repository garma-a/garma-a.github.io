# Photographed things

Houses, the street lamp, the covered car, the tree, plants and café tables in `static/scans/` come from
models of [Poly Haven](https://polyhaven.com), all CC0. Nothing here runs on the website, only what it bakes does.

| On the road | Model | Author |
| --- | --- | --- |
| flats, corner, narrow | modular_urban_apartments_facade | James Ray Cock |
| lantern | street_lamp_01 | Josh Dean |
| covered | covered_car | MP |
| tree | jacaranda_tree | Rob Tuytel (guidance), Rico Cilliers |
| pot, planter | potted_plant_02, planter_box_02 | Rico Cilliers, James Ray Cock |
| rubber | potted_plant_01 | Rico Cilliers |
| cafe | outdoor_table_chair_set_01 | James Ray Cock |
| sofa | sofa_02 | Kirill Sannikov |
| shutter | rollershutter_window_01 | MP |
| cooler | exterior_aircon_unit | Monsta3D |
| hydrant | fire_hydrant | Gonçalo Felício |
| bin, oldbin | metal_trash_can | GurJas Studios |
| cabinet | utility_box_02 | James Ray Cock |
| pole | modular_electricity_poles | James Ray Cock |
| walllight | security_light | Maximilian Schuster |
| rubbish | trashbag | Benny Weimer |
| box | cardboard_box_01 | Rahul Chaudhary |
| barrier | concrete_road_barrier | Amal Kumar |
| chair | plastic_monobloc_chair_01 | Kuutti Siitonen |
| tyre | old_tyre | MP |
| drum | barrel_03 | Serhii Khromov |
| crate | wooden_crate_02 | James Ray Cock, Jurita Burger |

The plants and tables were taken from the npm package `fitout-assets`, which holds lighter copies of the
Poly Haven models under other names. Those names are used in `things.mjs`.

1. Put the 1k glTF of every model in one folder, `<name>/<name>_1k.gltf` or `<name>.glb`.
2. `python tree.py <folder>/jacaranda_tree <folder>/street_tree` makes a tree of 12 000 triangles out of four million.
3. `node bake.mjs <folder> ../../static/scans` writes everything, or only the names that follow.
   Phones get houses with a flat front that is photographed from the real one (`flatten.mjs`): 36 triangles instead of 9 000.
4. Raise `EDITION` in `src/lib/journey/worlds/scans.js`.

`things.mjs` says what each thing is made of. The houses are put together from single walls, windows and doors,
so a new house is one more line. `scans.js` gives the walls the colour of their spot and lights some of the windows.

The pictures of the covered car were made lighter afterwards (a gamma of 0.52 on `covered-c.webp`), because the
original cover is nearly black and could not be seen at night.
