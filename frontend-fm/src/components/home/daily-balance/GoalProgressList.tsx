import styles from './DailyBalance.module.css';

export type GoalProgress = {
    id: string;
    name: string;
    minutes: number;
    goalMinutes: number;
    percent: number;
};

export default function GoalProgressList({ goals }: { goals: GoalProgress[] }) {
    return (
        <ul className={styles.list} aria-label="Današnji napredek ciljev">
            {goals.map(goal => (
                <li key={goal.id} className={styles.goal}>
                    <span className={styles.name} title={goal.name}>{goal.name}</span>
                    <span className={styles.minutes}>{goal.minutes} / {goal.goalMinutes} min</span>
                    <strong className={styles.percent}>{goal.percent}%</strong>
                    <span className={styles.track} aria-hidden="true">
                        <span className={styles.bar} style={{ width: `${Math.min(goal.percent, 100)}%` }} />
                    </span>
                </li>
            ))}
        </ul>
    );
}
