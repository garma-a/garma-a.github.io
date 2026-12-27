# The people on the road

Sixteen characters with real proportions, faces and clothes. `cast.py` says who they are, `cook.py` makes them, `pack.mjs` writes what the website loads.

1. Body, faces, clothes and hair come from the npm package `ara3d-data` 1.4.0. It holds the MakeHuman base body with its targets, skins and wardrobe, released under CC0 1.0 by Data Collection AB, Joel Palmius, Jonas Hauquier, and the MakeHuman community (Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski and others). Only its data is read, none of its code runs.
2. Hoods, lab coats, headscarves, the gown, the cap, glasses, headsets and stethoscopes are made here (`extras.py`), and so are the folds, ribs, seams and beards (`paint.py`).

```
npm pack ara3d-data@1.4.0 && tar xzf ara3d-data-1.4.0.tgz     # in an empty folder
pip install bpy numpy scipy pillow opencv-python-headless
cd tools/people && mkdir -p out
PEOPLE_DATA=<folder>/package/assets python cook.py garma      # add -q for a quick look
python show.py out/look.jpg garma,doctor close                # a photograph
cd ../.. && node tools/people/pack.mjs tools/people/out garma # static/people and bones.json
```

After a change in `static/people`, raise `EDITION` in `src/lib/journey/sets/parts/wardrobe.js`.
