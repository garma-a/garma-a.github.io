import { MathUtils } from "three";

/* What everybody along the road has in common. `gap` is how far away the request still is. It is
   negative once the request has passed. */

/** 0 while the request is `from` away, 1 as soon as it is `to` away. */
export const passage = (gap, from, to) => MathUtils.clamp((from - gap) / (from - to), 0, 1);

/** Says something once per visit, as soon as the request is `from` away. */
export function talker(kit, who, text, from) {
	let said = false;
	return (gap) => {
		if (gap > 30) said = false;
		if (said || gap > from || gap < -1 || kit.ball.speed > 0.9) return;
		said = true;
		kit.say(text, who, 3.4);
	};
}
