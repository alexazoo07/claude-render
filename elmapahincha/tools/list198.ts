import {BEATS} from '../src/w198/Video198';
BEATS.forEach((b, i) => console.log(i, (b.st / 60).toFixed(0) + 's', b.d.toFixed(1), typeof b.ev === 'number' ? b.ev : b.ev.join('-'), JSON.stringify(b.cam).slice(0, 60), (b.ui ?? []).map((x) => x.t).join(','), (b.say ?? []).map((x) => x[0]).join(','), '|', (b.cap?.[0]?.[0] ?? '').slice(0, 50)));
