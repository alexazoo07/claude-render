import {BEATS} from '/home/claude/claude-render/elmapahincha/src/w198/Video198';
import VO from '/home/claude/claude-render/elmapahincha/src/w198/vo198.json';
const D = VO as Record<string, number>;
BEATS.forEach((b, i) => {
	const s = (b.say ?? []).map(([id, k, at]) => ({id, at, e: at + (D[id] ?? 0)}));
	s.forEach((x, j) => {
		const nx = s[j + 1];
		if (x.e > b.d - 0.2) console.log('END', i, x.id, x.e.toFixed(2), '>', b.d);
		if (nx && x.e + 0.25 > nx.at) console.log('OVERLAP', i, x.id, x.e.toFixed(2), nx.id, nx.at);
	});
});
