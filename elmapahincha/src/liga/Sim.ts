// Continuous, deterministic football simulation for the league videos.
// World: x 0..105 (home attacks toward x=105), y 0..68. One step = one video frame (60 fps).
// Players move with limited speed/acceleration, the ball really travels between them, nothing teleports
// (except at kick-off resets, which the video always hides behind a transition).

export type Team = 'h' | 'a';
export type Out = 'goal' | 'post' | 'save' | 'wide';
export type SimEvent = {t: number; team: Team; kind: 'shot' | 'header'; out: Out; side?: number};
export type SimSpec = {frames: number; seed: number; events: SimEvent[]; start: Team; resets?: {t: number; team: Team; mode?: 'kick' | 'attack'}[]; endAt?: number};
export type SimOut = {
	n: number;
	px: Float32Array; py: Float32Array; pz: Float32Array; // 22 players per frame (0..10 home, 11..21 away)
	bx: Float32Array; by: Float32Array; bz: Float32Array;
	hold: Int8Array; // player index holding the ball or -1
	camX: Float32Array; zoom: Float32Array;
	goals: {t: number; team: Team; scorer: number}[];
	touches: number[]; // frames of kicks (for sound)
	post: number[]; saves: number[];
	hit: Map<SimEvent, number>; // frame where each scripted shot arrived
	used?: number[]; // event times actually fed to the sim (after syncing)
};

const FPS = 60;
const PL = 105, PW = 68;
const SLOTS: [number, number][] = [[4, 34], [19, 10], [16, 26], [16, 42], [19, 58], [36, 18], [33, 34], [36, 50], [53, 12], [56, 34], [53, 56]];
const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// attacking-coordinate helpers: for a team, ax = distance from own goal
const toAtt = (tm: Team, x: number, y: number): [number, number] => (tm === 'h' ? [x, y] : [PL - x, PW - y]);
const fromAtt = (tm: Team, x: number, y: number): [number, number] => (tm === 'h' ? [x, y] : [PL - x, PW - y]);
const teamOf = (i: number): Team => (i < 11 ? 'h' : 'a');
const idx = (tm: Team, k: number) => (tm === 'h' ? k : 11 + k);

type Flight = {from: [number, number, number]; to: [number, number, number]; t0: number; t1: number; kind: 'pass' | 'lob' | 'shot' | 'cross' | 'clear'; recv: number; out?: Out; ev?: SimEvent};

export function simulate(spec: SimSpec): SimOut {
	const R = rng(spec.seed);
	const N = spec.frames;
	const o: SimOut = {
		n: N, px: new Float32Array(N * 22), py: new Float32Array(N * 22), pz: new Float32Array(N * 22),
		bx: new Float32Array(N), by: new Float32Array(N), bz: new Float32Array(N), hold: new Int8Array(N),
		camX: new Float32Array(N), zoom: new Float32Array(N), goals: [], touches: [], post: [], saves: [], hit: new Map(),
	};
	const P = Array.from({length: 22}, (_, i) => {
		const tm = teamOf(i), k = i % 11;
		const [ax, ay] = SLOTS[k];
		const [x, y] = fromAtt(tm, Math.min(ax, 50), ay);
		return {x, y, vx: 0, vy: 0, z: 0, ph: R() * 6.28};
	});
	let ball = {x: PL / 2, y: PW / 2, z: 0};
	let holder = -1, flight: Flight | null = null;
	let holdUntil = 0, dribDir = 0;
	let dead = 0; // frames where play is stopped (goal celebration etc.)
	let celebrate: {team: Team; scorer: number; t: number} | null = null;
	let keeperHold = -1;
	let loose = -1; let lv = [0, 0]; let stg = 0; let shooter = -1; let stEv: SimEvent | undefined; let chaser = -1;
	let lastTouch: Team = spec.start;
	const evs = [...spec.events].sort((a, b) => a.t - b.t);
	const resets = [...(spec.resets ?? [])];

	const kickoff = (tm: Team, mode: 'kick' | 'attack' = 'kick') => {
		for (let i = 0; i < 22; i++) {
			const t = teamOf(i), k = i % 11; const [ax, ay] = SLOTS[k];
			let [x, y] = fromAtt(t, Math.min(ax * 0.85, 49), ay);
			if (mode === 'attack') {
				// mid-attack snapshot: attackers pushed up, defenders deep
				const ax2 = k === 0 ? ax : t === tm ? ax + 24 : ax - 2;
				const ay2 = k === 0 ? ay : PW / 2 + (ay - PW / 2) * (t === tm ? 1.05 : 0.75);
				[x, y] = fromAtt(t, clamp(ax2, 2, 88), ay2);
			}
			P[i].x = x; P[i].y = y; P[i].vx = 0; P[i].vy = 0; P[i].z = 0;
		}
		let c = idx(tm, 9);
		if (mode === 'kick') { P[c].x = PL / 2 - (tm === 'h' ? 0.8 : -0.8); P[c].y = PW / 2; ball = {x: PL / 2, y: PW / 2, z: 0}; }
		else { c = idx(tm, 8); const [bx, by] = fromAtt(tm, 68, 13); P[c].x = bx; P[c].y = by; ball = {x: bx + (tm === 'h' ? 0.7 : -0.7), y: by, z: 0}; }
		holder = c; flight = null; loose = -1; holdUntil = 0; celebrate = null; keeperHold = -1; dead = 0;
	};
	kickoff(spec.start);

	const nearest = (tm: Team, x: number, y: number, excl = -1, noGK = true) => {
		let best = -1, bd = 1e9;
		for (let k = noGK ? 1 : 0; k < 11; k++) { const i = idx(tm, k); if (i === excl) continue; const d = Math.hypot(P[i].x - x, P[i].y - y); if (d < bd) { bd = d; best = i; } }
		return best;
	};
	const done = new Set<SimEvent>();
	const nextEv = (t: number) => evs.find((e) => !done.has(e));
	const shootTarget = (e: SimEvent): [number, number, number] => {
		const gy = PW / 2 + (e.side ?? (R() < 0.5 ? -1 : 1)) * (e.out === 'post' ? 3.66 : e.out === 'wide' ? 5.6 : e.out === 'save' ? 1.6 : 2.4);
		const gz = e.kind === 'header' ? 1.3 : e.out === 'post' ? 1.2 : 0.8 + R() * 0.8;
		const [x, y] = fromAtt(e.team, PL + (e.out === 'goal' ? 1.2 : 0), gy);
		return [x, y, gz];
	};
	const startFlight = (t: number, from: number, to: [number, number], recv: number, kind: Flight['kind'], speed: number, z = 0) => {
		const d = Math.hypot(to[0] - ball.x, to[1] - ball.y);
		const dur = Math.max(10, Math.round((d / speed) * FPS));
		flight = {from: [ball.x, ball.y, ball.z], to: [to[0], to[1], z], t0: t, t1: t + dur, kind, recv};
		holder = -1; loose = -1; o.touches.push(t);
		if (from >= 0) lastTouch = teamOf(from);
	};

	for (let t = 0; t < N; t++) {
		// scheduled kick-off resets (hidden by a transition in the video)
		if (resets.length && t >= resets[0].t) { const r = resets.shift()!; kickoff(r.team, r.mode); }
		const ev = nextEv(t);
		const ending = spec.endAt !== undefined && t >= spec.endAt;
		// ---------------- ball
		if (flight) {
			const f = flight;
			const k = clamp((t - f.t0) / (f.t1 - f.t0), 0, 1);
			const kk = f.kind === 'shot' ? k : 1 - Math.pow(1 - k, 1.6); // passes decelerate
			const arc = f.kind === 'lob' || f.kind === 'cross' ? 7 : f.kind === 'clear' ? 10 : f.kind === 'shot' ? 0 : Math.min(1.2, Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]) / 25);
			ball = {x: lerp(f.from[0], f.to[0], kk), y: lerp(f.from[1], f.to[1], kk), z: lerp(f.from[2], f.to[2], kk) + Math.sin(k * Math.PI) * arc};
			if (k >= 1) {
				flight = null;
				if (f.kind === 'shot' && f.out) {
					const tm = f.ev!.team; o.hit.set(f.ev!, t);
					if (f.out === 'goal') { o.goals.push({t, team: tm, scorer: f.recv}); celebrate = {team: tm, scorer: f.recv, t}; dead = 1; ball.z = 0.4; }
					else if (f.out === 'post') {
						o.post.push(t);
						const [rx, ry] = fromAtt(tm, PL - 12, PW / 2 + (R() < 0.5 ? -8 : 8));
						const rec = nearest(R() < 0.6 ? (tm === 'h' ? 'a' : 'h') : tm, rx, ry);
						startFlight(t, -1, [rx, ry], rec, 'pass', 14, 0);
					} else if (f.out === 'save') {
						o.saves.push(t);
						const gk = idx(tm === 'h' ? 'a' : 'h', 0); keeperHold = t + Math.round(1.4 * FPS); holder = gk;
					} else {
						// wide: rolls out, keeper collects for a goal kick
						const gk = idx(tm === 'h' ? 'a' : 'h', 0);
						const [kx, ky] = fromAtt(tm, PL - 5.5, PW / 2 + 4);
						startFlight(t + 50, -1, [kx, ky], gk, 'pass', 10, 0);
						flight!.t0 = t + 50; flight!.from = [ball.x, ball.y, 0];
						keeperHold = flight!.t1 + 60;
					}
				} else {
					// the ball keeps rolling a little until the receiver controls it
					loose = f.recv; const dd = Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]) || 1;
					lv = [((f.to[0] - f.from[0]) / dd) * 0.05, ((f.to[1] - f.from[1]) / dd) * 0.05];
				}
			}
		} else if (loose >= 0) {
			ball = {x: ball.x + lv[0], y: ball.y + lv[1], z: Math.max(0, ball.z - 0.08)};
			lv = [lv[0] * 0.96, lv[1] * 0.96];
			if (Math.hypot(P[loose].x - ball.x, P[loose].y - ball.y) < 1.6) { holder = loose; loose = -1; holdUntil = t + Math.round((0.45 + R() * 0.9) * FPS); dribDir = 0; o.touches.push(t); }
		} else if (holder >= 0) {
			const h = P[holder];
			const sp = Math.hypot(h.vx, h.vy);
			const dx = sp > 0.01 ? h.vx / sp : teamOf(holder) === 'h' ? 1 : -1, dy = sp > 0.01 ? h.vy / sp : 0;
			const touch = 0.55 + 0.35 * Math.abs(Math.sin(t / 9 + h.ph));
			const tb = {x: h.x + dx * touch, y: h.y + dy * touch, z: keeperHold > t ? 1.1 : 0};
			ball = {x: lerp(ball.x, tb.x, 0.3), y: lerp(ball.y, tb.y, 0.3), z: lerp(ball.z, tb.z, 0.3)};
		}
		// ---------------- scripted chances: planned move, as a little state machine (nothing snaps)
		// stg 0 = nothing yet, 1 = ball won, 2 = wing pass played, 3 = final ball played, 4 = shot
		const tc = ev ? ev.t : 1e9;
		const T6 = tc - 6 * FPS, TA = tc - Math.round(3.2 * FPS), TC = tc - Math.round(1.15 * FPS);
		if (ev && ev !== stEv) { stEv = ev; stg = 0; shooter = idx(ev.team, 9); }
		const inChain = !!ev && t >= TA && stg < 4;
		const mine = (i: number) => ev && i >= 0 && teamOf(i) === ev.team;
		if (ev && !dead && t >= T6 && stg === 0) {
			const tm = ev.team;
			// win the ball: redirect passes / loose balls, or a close tackle
			if (flight && flight.kind !== 'shot' && !mine(flight.recv)) flight.recv = nearest(tm, flight.to[0], flight.to[1]);
			else if (loose >= 0 && !mine(loose)) loose = nearest(tm, ball.x, ball.y);
			else if (holder >= 0 && !mine(holder) && keeperHold < 0) { const q = nearest(tm, ball.x, ball.y); chaser = q; if (Math.hypot(P[q].x - ball.x, P[q].y - ball.y) < 1.6) { holder = -1; loose = q; lv = [0, 0]; o.touches.push(t); } }
			// still not ours after a moment: the next pass of the other team gets cut out
			if (holder >= 0 && !mine(holder) && !flight && t >= T6 + 50) {
				if (keeperHold > t) keeperHold = t;
				else if (keeperHold < 0) {
					const h = P[holder]; const oth = teamOf(holder);
					const mate = nearest(oth, h.x + (oth === 'h' ? 14 : -14), h.y + (h.y < PW / 2 ? 8 : -8), holder);
					const mx = lerp(h.x, P[mate].x, 0.55), my = lerp(h.y, P[mate].y, 0.55);
					startFlight(t, holder, [mx, my], nearest(tm, mx, my), 'pass', 16);
				}
			}
			if ((flight && mine(flight.recv)) || mine(loose) || mine(holder)) stg = 1;
		}
		if (ev && !dead && t >= TA && stg === 1 && mine(holder) && !flight) {
			const tm = ev.team;
			const [bax, bay] = toAtt(tm, ball.x, ball.y);
			const W = idx(tm, bay < PW / 2 ? 8 : 10);
			// who finishes: the attacker closest to the shooting spot (not the passer / winger)
			{ const [sx0, sy0] = fromAtt(tm, ev.kind === 'header' ? PL - 8.5 : PL - 16, PW / 2); let bd = 1e9;
				for (const k of [9, 8, 10, 7, 5, 6]) { const i = idx(tm, k); if (i === holder || i === W) continue; const d = Math.hypot(P[i].x - sx0, P[i].y - sy0); if (d < bd) { bd = d; shooter = i; } } }
			if (holder !== W) {
				const ay = bay < PW / 2 ? 12 : PW - 12;
				let ax = 80, ay2 = ay; const d0 = Math.hypot(ax - bax, ay - bay);
				if (d0 > 28) { ax = bax + ((80 - bax) * 28) / d0; ay2 = bay + ((ay - bay) * 28) / d0; }
				const d = Math.min(d0, 28);
				const [wx, wy] = fromAtt(tm, clamp(ax, 20, 86), ay2);
				startFlight(t, holder, [wx, wy], W, d > 24 ? 'lob' : 'pass', d > 24 ? 21 : 19);
			}
			stg = 2;
		}
		if (ev && !dead && t >= TC && stg === 2 && mine(holder) && !flight) {
			const tm = ev.team;
			const S = shooter;
			const [px0, py0] = fromAtt(tm, ev.kind === 'header' ? PL - 8.5 : PL - 16, PW / 2 + (ev.side ?? 0) * -3);
			// play it into his run: between where he is and the spot
			const sx = lerp(P[S].x, px0, 0.6), sy = lerp(P[S].y, py0, 0.6);
			if (holder !== S) { startFlight(t, holder, [sx, sy], S, ev.kind === 'header' ? 'cross' : 'pass', ev.kind === 'header' ? 22 : 20, ev.kind === 'header' ? 2.0 : 0); }
			stg = 3;
		}
		// shot: header straight off the cross, or once the striker has it
		const crossIn = ev && stg === 3 && flight && flight.kind === 'cross' && flight.recv === shooter && t >= flight.t1 - 1;

		if (ev && !dead && stg === 3 && (crossIn || (holder === shooter && t >= tc - 24) || (mine(holder) && t > tc + 45))) {
			const sh = holder >= 0 ? holder : shooter;
			const tgt = shootTarget(ev);
			flight = {from: [ball.x, ball.y, ball.z], to: tgt, t0: t, t1: t + Math.max(ev.kind === 'header' ? 22 : 18, Math.round(Math.hypot(tgt[0] - ball.x, tgt[1] - ball.y) / 28 * FPS)), kind: 'shot', recv: sh, out: ev.out, ev}; holder = -1; loose = -1; o.touches.push(t); done.add(ev); stg = 4;
		}
		// ---------------- decisions of the holder (normal play)
		if (holder >= 0 && !flight && !dead && !ending && !inChain) {
			const tm = teamOf(holder), h = P[holder];
			const [hax] = toAtt(tm, h.x, h.y);
			const evMine = ev && ev.team === tm && ev.t - t < 6 * FPS;
			if (keeperHold > t) { /* keeper holds */ }
			else if (keeperHold >= 0 && t >= keeperHold) {
				keeperHold = -1;
				const k = idx(tm, R() < 0.5 ? 2 : 3);
				startFlight(t, holder, [P[k].x, P[k].y], k, 'pass', 15);
			} else if (t >= holdUntil) {
				let best = -1, bs = -1e9;
				for (let k = 1; k < 11; k++) {
					const i = idx(tm, k); if (i === holder) continue;
					const [ax] = toAtt(tm, P[i].x, P[i].y);
					const d = Math.hypot(P[i].x - h.x, P[i].y - h.y);
					if (d < 7 || d > 36) continue;
					let open = 99; for (let j = 0; j < 11; j++) { const q = idx(tm === 'h' ? 'a' : 'h', j); open = Math.min(open, Math.hypot(P[q].x - P[i].x, P[q].y - P[i].y)); }
					const fwd = ax - hax;
					const s2 = fwd * (evMine ? 0.9 : 0.3) + Math.min(open, 12) * 0.6 - Math.abs(d - 17) * 0.12 + R() * 4;
					if (s2 > bs) { bs = s2; best = i; }
				}
				if (best < 0) best = nearest(tm, h.x, h.y, holder);
				const r = P[best];
				const lead = 2.5 + R() * 2;
				const [rax, ray] = toAtt(tm, r.x, r.y);
				const [tx, ty] = fromAtt(tm, clamp(rax + lead, 3, PL - 10), clamp(ray, 3, PW - 3));
				const dist = Math.hypot(tx - h.x, ty - h.y);
				const nearEv = ev && ev.t - t < 7 * FPS;
				const intercept = !nearEv && R() < 0.14;
				let recv = best;
				if (intercept) recv = nearest(tm === 'h' ? 'a' : 'h', (tx + h.x) / 2, (ty + h.y) / 2);
				const tgt: [number, number] = intercept ? [lerp(h.x, tx, 0.6), lerp(h.y, ty, 0.6)] : [tx, ty];
				startFlight(t, holder, tgt, recv, dist > 30 ? 'lob' : 'pass', dist > 30 ? 20 : 15 + R() * 3);
			}
		}
		// ---------------- players
		const bAtt = (tm: Team) => toAtt(tm, ball.x, ball.y);
		const possTeam: Team | null = holder >= 0 ? teamOf(holder) : flight ? teamOf(flight.recv) : loose >= 0 ? teamOf(loose) : null;
		const presser = possTeam && holder >= 0 ? [nearest(possTeam === 'h' ? 'a' : 'h', P[holder].x, P[holder].y), -1] : [-1, -1];
		if (possTeam && holder >= 0) presser[1] = nearest(possTeam === 'h' ? 'a' : 'h', P[holder].x, P[holder].y, presser[0]);
		for (let i = 0; i < 22; i++) {
			const tm = teamOf(i), k = i % 11, p = P[i];
			const [bx, by] = bAtt(tm);
			const inPoss = possTeam === tm;
			const line = clamp((bx - 52.5) * 0.62 + (inPoss ? 7 : -3), -16, 26);
			let [sx, sy] = SLOTS[k];
			let tx: number, ty: number;
			if (k === 0) { tx = 3 + clamp((bx - 70) * 0.06, 0, 4); ty = PW / 2 + clamp((by - PW / 2) * 0.12, -3, 3); }
			else { tx = sx + line + (k >= 8 && inPoss ? 6 : 0); ty = PW / 2 + (sy - PW / 2) * (inPoss ? 1.05 : 0.78) + (by - PW / 2) * 0.22; }
			tx += Math.sin(t / 170 + p.ph) * 2.2; ty += Math.cos(t / 150 + p.ph * 1.3) * 2.2;
			if (k !== 0) tx = clamp(tx, 6, PL - 8);
			let [wx, wy] = fromAtt(tm, tx, ty);
			let vmax = 6.2;
			if (i === holder && keeperHold < 0) {
				// dribble forward, drifting away from the presser
				const [hax, hay] = toAtt(tm, p.x, p.y);
				dribDir = lerp(dribDir, clamp((PW / 2 - hay) * 0.02 + Math.sin(t / 40 + p.ph) * 0.4, -0.7, 0.7), 0.05);
				const [ax2, ay2] = [hax + Math.cos(dribDir) * 6, hay + Math.sin(dribDir) * 6];
				[wx, wy] = fromAtt(tm, clamp(ax2, 2, PL - 2), clamp(ay2, 2, PW - 2));
				vmax = 4.6;
			} else if (flight && flight.recv === i) { wx = flight.to[0]; wy = flight.to[1]; vmax = 8.5; }
			else if (loose === i) { wx = ball.x; wy = ball.y; vmax = 8.5; }
			else if (presser[0] === i) { wx = P[holder].x; wy = P[holder].y; vmax = 6.5; }
			else if (presser[1] === i) { wx = lerp(P[holder].x, tm === 'h' ? 0 : PL, 0.15); wy = lerp(P[holder].y, PW / 2, 0.3); vmax = 6; }
			else if (!possTeam && !flight) { /* loose */ }
			// scripted chance: the striker attacks the space
			if (ev && ev.team === tm && i === shooter && stg >= 2 && stg < 4 && ev.t - t < 3.2 * FPS && ev.t > t - 60 && !(flight && flight.recv === i) && loose !== i && holder !== i) {
				const [ax, ay] = [ev.kind === 'header' ? PL - 8.5 : PL - 16, PW / 2 + (ev.side ?? 0) * -3]; [wx, wy] = fromAtt(tm, ax, ay); vmax = 9;
			}
			// keeper reacts to shots
			if (k === 0 && flight && flight.kind === 'shot' && teamOf(flight.recv) !== tm) {
				const kk = clamp((t - flight.t0) / (flight.t1 - flight.t0), 0, 1);
				const ty2 = flight.out === 'save' ? flight.to[1] : lerp(PW / 2, flight.to[1], 0.45);
				wy = ty2; vmax = 9;
				p.z = flight.out === 'save' || flight.out === 'goal' ? Math.sin(kk * Math.PI * 0.5) * (flight.out === 'save' ? 1.3 : 0.8) : 0;
			} else if (k === 0) p.z = lerp(p.z, 0, 0.2);
			// celebration: scorer runs to the corner, team mates follow
			if (celebrate && dead) {
				const c = celebrate;
				const [cx, cy] = fromAtt(c.team, PL - 2, P[c.scorer].y > PW / 2 ? PW - 2 : 2);
				if (tm === c.team && k > 0) { wx = i === c.scorer ? cx : lerp(P[c.scorer].x, cx, 0.5) + Math.sin(i) * 3; wy = i === c.scorer ? cy : P[c.scorer].y + Math.cos(i) * 3; vmax = i === c.scorer ? 7 : 6.5; p.z = Math.abs(Math.sin((t + i * 9) / 7)) * 1.0 * clamp((t - c.t) / 30, 0, 1); }
				else if (tm !== c.team) { vmax = 2; p.z = 0; }
			}
			if (ending) { vmax = 1.5; }
			// steering with acceleration limits
			const dx = wx - p.x, dy = wy - p.y, d = Math.hypot(dx, dy);
			const vm = vmax / FPS;
			const want = d > 0.05 ? Math.min(vm, d * 0.06) : 0;
			const tvx = d > 0.05 ? (dx / d) * want : 0, tvy = d > 0.05 ? (dy / d) * want : 0;
			p.vx = lerp(p.vx, tvx, 0.08); p.vy = lerp(p.vy, tvy, 0.08);
			p.x += p.vx; p.y += p.vy;
			if (!(celebrate && dead)) p.z = k === 0 ? p.z : 0;
		}
		// ---------------- record
		for (let i = 0; i < 22; i++) { o.px[t * 22 + i] = P[i].x; o.py[t * 22 + i] = P[i].y; o.pz[t * 22 + i] = P[i].z; }
		o.bx[t] = ball.x; o.by[t] = ball.y; o.bz[t] = ball.z; o.hold[t] = holder;
		void lastTouch;
	}
	// camera: smoothed ball x, zoom around chances and goals
	const keyT = [...spec.events.map((e) => e.t)];
	// around chances the camera leans towards the goal being attacked so the finish is in frame
	const lean = (t: number) => {
		let w = 0, gx = 0;
		for (const e of spec.events) { const d = t - e.t; if (d > -150 && d < 90) { const k = d < 0 ? 1 - Math.pow(-d / 150, 2) : 1 - Math.pow(d / 90, 2); if (k > w) { w = k; gx = e.team === 'h' ? PL : 0; } } }
		return [w, gx];
	};
	let cx = o.bx[0], cv = 0;
	for (let t = 0; t < N; t++) { const [w, gx] = lean(t); const tgt = o.bx[t] + w * (gx - o.bx[t]) * 0.45; cv = lerp(cv, (tgt - cx) * 0.06, 0.09); cx += cv; o.camX[t] = cx; }
	for (let t = 0; t < N; t++) {
		let z = 0;
		for (const k of keyT) { const d = t - k; if (d > -100 && d < 140) z = Math.max(z, d < 0 ? 1 - Math.pow(-d / 100, 2) : 1 - Math.pow(d / 140, 2)); }
		o.zoom[t] = 1 + 0.45 * z * z * (3 - 2 * z);
	}
	return o;
}

export const frameOf = (s: SimOut, t: number) => {
	const f = Math.max(0, Math.min(s.n - 1, Math.floor(t)));
	return f;
};

// runs the sim a few times nudging each chance earlier/later until the ball arrives on the wanted frame
export function simulateSync(spec: SimSpec, cached?: number[]): SimOut {
	if (cached && cached.length === spec.events.length) { const ev2 = [...spec.events].sort((a, b) => a.t - b.t).map((e, i) => ({...e, t: cached[i]})); const o = simulate({...spec, events: ev2}); o.used = cached; return o; }
	const want = [...spec.events].sort((a, b) => a.t - b.t);
	let evs = want.map((e) => ({...e}));
	let out = simulate({...spec, events: evs});
	for (let k = 0; k < want.length; k++) {
		// try a few lead times, keep whichever lands closest (the chain can be fast or slow depending on the play)
		let best = 1e9, bt = evs[k].t;
		for (let d = 0; d <= 150; d += 3) {
			const tr = evs.map((e, j) => (j === k ? {...e, t: want[k].t - d} : e));
			const r = simulate({...spec, events: tr});
			const h = r.hit.get(tr[k]);
			const err = h === undefined ? 1e6 : Math.abs(h - want[k].t);
			if (err < best) { best = err; bt = want[k].t - d; }
			if (err <= 2) break;
		}
		evs = evs.map((e, j) => (j === k ? {...e, t: bt} : e));
	}
	out = simulate({...spec, events: evs});
	out.used = evs.map((e) => e.t);
	return out;
}
