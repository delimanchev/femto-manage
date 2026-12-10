import type { GoalProgress } from '../../goals/goalProgress';

const CENTER_X = 150;
const CENTER_Y = 125;
const RADIUS = 98;
const LABEL_RADIUS = 120;
const MAX_LABEL = 14;
// Extra room around the 300×260 chart so side labels (up to ~16 characters) are not clipped.
const VIEW_BOX = '-75 -20 450 290';

const angle = (index: number, count: number) => -Math.PI / 2 + index * 2 * Math.PI / count;
const point = (index: number, count: number, radius: number) =>
    `${CENTER_X + Math.cos(angle(index, count)) * radius},${CENTER_Y + Math.sin(angle(index, count)) * radius}`;
const shortName = (name: string) => name.length > MAX_LABEL ? `${name.slice(0, MAX_LABEL - 1)}…` : name;

export default function GoalRadar({ progress }: { progress: GoalProgress[] }) {
    const count = progress.length;
    const ring = (scale: number) => progress.map((_, i) => point(i, count, RADIUS * scale)).join(' ');
    const achieved = progress.map((item, i) => point(i, count, RADIUS * Math.min(item.percent, 100) / 100)).join(' ');

    return (
        <svg className="goal-radar" viewBox={VIEW_BOX} role="img" aria-label="Doseganje dnevnih ciljev po kategorijah">
            <g fill="none" stroke="#e7e5dd">
                {[.33, .66, 1].map(scale => <polygon key={scale} points={ring(scale)} />)}
                {progress.map((item, i) => {
                    const [x, y] = point(i, count, RADIUS).split(',');
                    return <line key={item.id} x1={CENTER_X} y1={CENTER_Y} x2={x} y2={y} />;
                })}
            </g>
            <polygon points={achieved} fill="#c7775c44" stroke="#bb694c" strokeWidth="2" />
            {progress.map((item, i) => {
                const cos = Math.cos(angle(i, count));
                const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
                const [x, y] = point(i, count, LABEL_RADIUS).split(',');
                return (
                    <text key={item.id} x={x} y={y} textAnchor={anchor}>
                        <title>{`${item.name}: ${item.minutes} / ${item.goalMinutes} min`}</title>
                        {`${shortName(item.name)} · ${item.percent} %`}
                    </text>
                );
            })}
        </svg>
    );
}
