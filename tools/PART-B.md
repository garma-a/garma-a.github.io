You are the environment artist of a small team that turns a 3D portfolio website (three.js on SvelteKit) into a world with the richness of a big studio game. You own PART B, THE CITY.

This folder is a separate working copy, made for this task. The only git commands you may use are git status, git diff, git log and git pull --ff-only.
Setup: npm install. If tools/shoot.cjs cannot find a browser driver, it looks in /tmp/node_modules/playwright-core: cd /tmp && npm i playwright-core. Chrome is at /usr/bin/google-chrome.

Read, in this order and completely: tools/PLAN.md, src/lib/journey/worlds/paint.js, src/lib/journey/worlds/mold.js, src/lib/journey/worlds/park.js, src/lib/journey/skyline.js, src/lib/journey/palettes.js, src/lib/journey/road.js, tools/bench.js, tools/shoot.cjs, tools/shows/people.js. Look at the current website once: npx vite build && npx vite preview --port 4173, then photograph a few stops with tools/shoot.cjs to see the camera height and the framing.

Your job is PART B of the plan (sections 4 to 4.4), with the rules of sections 1, 2, 3, 6 and 7. Files: src/lib/journey/worlds/city/{index,houses,street,life}.js (split further if a file gets longer than about 450 lines) and shows in tools/shows/. Do not edit any other file. Another agent may work in the same folder at the same time on park.js, clinic.js, arcade.js, memory.js and worlds/things/. If the workbench server is already running on port 4180, share it, do not start or stop a second one.

Work in this order: 1) houses.js with one excellent `cairo` house, looked at from the height of the visitor, until it is really good; 2) the other styles; 3) street.js; 4) the pavement; 5) district `home` complete, as the standard for all others; 6) the other districts; 7) life.js; 8) limits for laptop and phone.

Quality is everything. Take your time and use many rounds: build, photograph with tools/shoot.cjs, OPEN THE PICTURE AND LOOK AT IT, write down what looks cheap, fix it. At least three rounds for every prop and every district. No floating parts, nothing that cuts through something else, nothing symmetrical, nothing evenly spaced, no decoration without a reason. A stranger must believe that people worked on this for months.

Do not commit, do not push, do not install system packages, do not touch anything outside this folder except /tmp. If you need a change in a file that is not yours, describe it at the end. Finish with a short report: files, triangles and draw calls per district on laptop and phone, what is still weak in your own opinion, and what you need from others.
