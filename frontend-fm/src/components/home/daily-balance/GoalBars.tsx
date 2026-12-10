import type { GoalProgress } from '../../goals/goalProgress';

// With one or two categories a radar collapses into a line, so progress is shown as bars instead.
export default function GoalBars({ progress }: { progress: GoalProgress[] }) {
    return (
        <div className="list">
            {progress.map(item => (
                <div className="progress" key={item.id}>
                    <b>{item.name} · {item.percent} %</b> ({item.minutes} / {item.goalMinutes} min)
                    <i><i style={{ width: `${Math.min(item.percent, 100)}%`, background: '#356859' }} /></i>
                </div>
            ))}
        </div>
    );
}
