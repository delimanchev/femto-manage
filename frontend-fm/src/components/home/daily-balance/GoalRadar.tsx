import type { GoalProgress } from './GoalProgressList';

const CENTER_X = 180;
const CENTER_Y = 120;
const RADIUS = 85;
const LABEL_LENGTH = 12;

const shorten = (name: string) => name.length > LABEL_LENGTH ? `${name.slice(0, LABEL_LENGTH - 1).trimEnd()}…` : name;

// The list below the radar carries the same values as text, so the drawing is hidden from assistive technology.
export default function GoalRadar({ goals }: { goals: GoalProgress[] }) {
    const point = (index: number, radius: number) => {
        const angle = -Math.PI / 2 + index * 2 * Math.PI / goals.length;
        return { x: CENTER_X + Math.cos(angle) * radius, y: CENTER_Y + Math.sin(angle) * radius };
    };
    const polygon = (radius: (goal: GoalProgress) => number) => goals.map((goal, index) => {
        const { x, y } = point(index, radius(goal));
        return `${x},${y}`;
    }).join(' ');
    const anchor = (x: number) => Math.abs(x - CENTER_X) < 1 ? 'middle' : x > CENTER_X ? 'start' : 'end';

    return (
        <svg viewBox="0 0 360 240" aria-hidden="true" data-testid="goal-radar">
            <g fill="none">
                {[1 / 3, 2 / 3, 1].map(scale => <polygon key={scale} points={polygon(() => RADIUS * scale)} />)}
                {goals.map((goal, index) => {
                    const end = point(index, RADIUS);
                    return <line key={goal.id} x1={CENTER_X} y1={CENTER_Y} x2={end.x} y2={end.y} />;
                })}
            </g>
            <polygon points={polygon(goal => RADIUS * Math.min(goal.percent, 100) / 100)} strokeWidth="2" />
            {goals.map((goal, index) => {
                const label = point(index, RADIUS + 12);
                return <text key={goal.id} x={label.x} y={label.y} textAnchor={anchor(label.x)} dominantBaseline="middle">{shorten(goal.name)}</text>;
            })}
        </svg>
    );
}
