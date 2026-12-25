// A small in-browser version of RedisGo's command set. It copies the behavior visitors
// can see (replies, lazy expiry, direct hand-off to blocked clients), not the Go code.

export const MAX_KEYS = 35;

const bytes = (text) => new TextEncoder().encode(text).length;
const ok = (text) => ({ text });
const error = (text) => ({ text, error: true });
const integer = (n) => ok(`(integer) ${n}`);
const nil = () => ok("(nil)");
const arity = (name) => error(`ERR wrong number of arguments for '${name.toLowerCase()}' command`);
const NOT_INTEGER = "ERR value is not an integer or out of range";
const WRONG_TYPE = "WRONGTYPE Operation against a key holding the wrong kind of value";
const isInteger = (text) => /^-?\d+$/.test(text);
const listing = (items) =>
	ok(items.length ? items.map((item, i) => `${i + 1}) ${item}`).join("\n") : "(empty array)");

export function tokenize(line) {
	return [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}

export function encode(args) {
	return `*${args.length}\\r\\n` + args.map((a) => `$${bytes(a)}\\r\\n${a}\\r\\n`).join("");
}

const compareIds = (a, b) => a[0] - b[0] || a[1] - b[1];

export function createRedis(now = () => Date.now()) {
	const keys = new Map();
	const waiters = [];

	// Expired strings stay in memory until something reads them, as in RedisGo.
	function read(key) {
		const entry = keys.get(key);
		if (entry?.expiresAt && entry.expiresAt <= now()) {
			keys.delete(key);
			return { purged: true };
		}
		return { entry };
	}

	const full = (key) => !keys.has(key) && keys.size >= MAX_KEYS;
	const FULL = "OOM command not allowed when used memory > 'maxmemory'";

	function push(name, key, values) {
		const { entry } = read(key);
		if (entry && entry.type !== "list") return { reply: error(WRONG_TYPE) };
		const waiter = waiters.findIndex((w) => w.key === key);
		if (waiter < 0 && full(key)) return { reply: error(FULL) };
		const items = entry ? entry.items : [];
		const length = items.length + values.length;
		for (const value of values) name === "LPUSH" ? items.unshift(value) : items.push(value);
		let handoff;
		if (waiter >= 0) {
			handoff = { value: items.shift(), waiter: waiters.splice(waiter, 1)[0] };
		}
		if (items.length) keys.set(key, { type: "list", items });
		return { reply: integer(length), key, action: handoff ? "handoff" : "write", handoff };
	}

	const commands = {
		PING: (args) => ({ reply: args.length > 1 ? arity("ping") : ok(args[0] ?? "PONG") }),

		SET([key, value, ...options]) {
			if (value === undefined) return { reply: arity("set") };
			let expiresAt = null;
			let ttl = null;
			if (options.length) {
				const unit = options[0].toUpperCase();
				if (options.length !== 2 || !["EX", "PX"].includes(unit)) return { reply: error("ERR syntax error") };
				if (!isInteger(options[1])) return { reply: error(NOT_INTEGER) };
				ttl = Number(options[1]) * (unit === "EX" ? 1000 : 1);
				if (ttl <= 0) return { reply: error("ERR invalid expire time in 'set' command") };
				expiresAt = now() + ttl;
			}
			if (full(key)) return { reply: error(FULL) };
			keys.set(key, { type: "string", value, expiresAt, ttl });
			return { reply: ok("OK"), key, action: "write" };
		},

		GET([key, ...rest]) {
			if (key === undefined || rest.length) return { reply: arity("get") };
			const { entry, purged } = read(key);
			if (purged) return { reply: nil(), key, action: "purge" };
			if (!entry) return { reply: nil() };
			if (entry.type !== "string") return { reply: error(WRONG_TYPE) };
			return { reply: ok(JSON.stringify(entry.value)), key, action: "read" };
		},

		TYPE([key, ...rest]) {
			if (key === undefined || rest.length) return { reply: arity("type") };
			const { entry, purged } = read(key);
			return { reply: ok(entry?.type ?? "none"), key, action: purged ? "purge" : entry && "read" };
		},

		RPUSH: ([key, ...values]) => (values.length ? push("RPUSH", key, values) : { reply: arity("rpush") }),
		LPUSH: ([key, ...values]) => (values.length ? push("LPUSH", key, values) : { reply: arity("lpush") }),

		LPOP([key, ...rest]) {
			if (key === undefined || rest.length) return { reply: arity("lpop") };
			const { entry } = read(key);
			if (!entry) return { reply: nil() };
			if (entry.type !== "list") return { reply: error(WRONG_TYPE) };
			const value = entry.items.shift();
			if (!entry.items.length) keys.delete(key);
			return { reply: ok(JSON.stringify(value)), key, action: "read" };
		},

		LLEN([key, ...rest]) {
			if (key === undefined || rest.length) return { reply: arity("llen") };
			const { entry } = read(key);
			if (entry && entry.type !== "list") return { reply: error(WRONG_TYPE) };
			return { reply: integer(entry?.items.length ?? 0), key, action: entry && "read" };
		},

		LRANGE([key, start, stop, ...rest]) {
			if (stop === undefined || rest.length) return { reply: arity("lrange") };
			if (!isInteger(start) || !isInteger(stop)) return { reply: error(NOT_INTEGER) };
			const { entry } = read(key);
			if (!entry) return { reply: listing([]) };
			if (entry.type !== "list") return { reply: error(WRONG_TYPE) };
			const n = entry.items.length;
			const at = (i) => (Number(i) < 0 ? n + Number(i) : Number(i));
			const items = entry.items.slice(Math.max(0, at(start)), Math.max(0, at(stop) + 1));
			return { reply: listing(items.map((v) => JSON.stringify(v))), key, action: "read" };
		},

		BLPOP([key, timeout, ...rest]) {
			if (timeout === undefined || rest.length) return { reply: arity("blpop") };
			if (!/^\d+(\.\d+)?$/.test(timeout)) return { reply: error("ERR timeout is not a float or out of range") };
			const { entry } = read(key);
			if (entry && entry.type !== "list") return { reply: error(WRONG_TYPE) };
			if (entry) {
				const value = entry.items.shift();
				if (!entry.items.length) keys.delete(key);
				return { reply: listing([JSON.stringify(key), JSON.stringify(value)]), key, action: "read" };
			}
			const waiter = { key, timeout: Number(timeout) };
			waiters.push(waiter);
			return { reply: ok("(blocked, waiting for a job)"), action: "wait", waiter };
		},

		XADD([key, id, ...fields]) {
			if (fields.length < 2 || fields.length % 2) return { reply: arity("xadd") };
			const { entry } = read(key);
			if (entry && entry.type !== "stream") return { reply: error(WRONG_TYPE) };
			const last = entry ? entry.items[entry.items.length - 1].id : [0, 0];
			const nextSeq = (ms) => (ms === last[0] ? last[1] + 1 : 0);
			let next;
			if (id === "*") {
				const ms = Math.max(now(), last[0]);
				next = [ms, nextSeq(ms)];
			} else {
				const match = id.match(/^(\d+)-(\d+|\*)$/);
				if (!match) return { reply: error("ERR Invalid stream ID specified as stream command argument") };
				const ms = Number(match[1]);
				next = [ms, match[2] === "*" ? nextSeq(ms) : Number(match[2])];
			}
			if (next[0] === 0 && next[1] === 0) return { reply: error("ERR The ID specified in XADD must be greater than 0-0") };
			if (compareIds(next, last) <= 0)
				return { reply: error("ERR The ID specified in XADD is equal or smaller than the target stream top item") };
			if (full(key)) return { reply: error(FULL) };
			const items = [...(entry?.items ?? []), { id: next, fields }];
			keys.set(key, { type: "stream", items });
			return { reply: ok(JSON.stringify(next.join("-"))), key, action: "write" };
		},

		XRANGE([key, start, end, ...rest]) {
			if (end === undefined || rest.length) return { reply: arity("xrange") };
			const bound = (text, seq) => {
				if (text === "-") return [0, 0];
				if (text === "+") return [Infinity, Infinity];
				const match = text.match(/^(\d+)(?:-(\d+))?$/);
				return match && [Number(match[1]), match[2] === undefined ? seq : Number(match[2])];
			};
			const from = bound(start, 0);
			const to = bound(end, Infinity);
			if (!from || !to) return { reply: error("ERR Invalid stream ID specified as stream command argument") };
			const { entry } = read(key);
			if (!entry) return { reply: listing([]) };
			if (entry.type !== "stream") return { reply: error(WRONG_TYPE) };
			const items = entry.items.filter((e) => compareIds(e.id, from) >= 0 && compareIds(e.id, to) <= 0);
			return { reply: listing(items.map((e) => `${e.id.join("-")} ${e.fields.join(" ")}`)), key, action: "read" };
		},
	};

	return {
		run(line) {
			const args = tokenize(line);
			if (!args.length) return null;
			const command = commands[args[0].toUpperCase()];
			const result = command
				? command(args.slice(1))
				: { reply: error(`ERR unknown command '${args[0]}'. Try ${Object.keys(commands).join(", ")}`) };
			return { ...result, wire: encode(args) };
		},
		/** Stops a blocked BLPOP. Returns false when it was already served. */
		cancel(waiter) {
			const i = waiters.indexOf(waiter);
			if (i >= 0) waiters.splice(i, 1);
			return i >= 0;
		},
		snapshot: () =>
			[...keys].map(([key, e]) => ({
				key,
				type: e.type,
				count: e.items?.length ?? 1,
				expiresAt: e.expiresAt ?? null,
				ttl: e.ttl ?? null,
			})),
	};
}
