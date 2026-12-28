# Where the skies come from

Each picture is the light of one real place at one hour, measured in every direction (128 by 64 pixels, under 1 KB). The scene is
lit with them. The value of a pixel is `(byte / 255)³ × 16`, where 1 is the average brightness of that sky, and its brightest side is
in the middle. Below the horizon there is grey street. `skies.json` has the colours of the sky at three heights, the glow around the
sun and the height of the sun in degrees.

They are made from the 512 pixel panoramas in the npm package `@pmndrs/assets`, which come from [Poly Haven](https://polyhaven.com/hdris), licence CC0:
venice (bluehour), sunrise (golden), dawn (dusk), park (clear), sunset (late), city (overcast), night, warehouse (hall).
