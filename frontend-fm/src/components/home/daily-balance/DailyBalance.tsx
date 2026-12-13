import { averagePercent, goalPercent } from '../../goals/goalProgress';
import { useOwnCategories } from '../../goals/useOwnCategories';
import TextButton from '../../ui/buttons/TextButton';
import styles from './DailyBalance.module.css';
import GoalProgressList, { type GoalProgress } from './GoalProgressList';
import GoalRadar from './GoalRadar';

// Fewer axes do not form a shape and more axes make the labels overlap.
const RADAR_MIN = 3;
const RADAR_MAX = 8;

type DailyBalanceProps = {
    onViewGoals: () => void;
};

export default function DailyBalance({ onViewGoals }: DailyBalanceProps) {
    const { categories, minutesToday, loading, error, reload } = useOwnCategories();
    const goals: GoalProgress[] = categories.map(category => {
        const minutes = minutesToday[category.id] ?? 0;
        return {
            id: category.id,
            name: category.name,
            minutes,
            goalMinutes: category.dailyGoalMinutes,
            percent: goalPercent(minutes, category.dailyGoalMinutes),
        };
    });
    const ready = !loading && !error;

    return (
        <section className={`panel ${styles.card}`} aria-label="Ravnovesje dneva">
            <div className="row">
                <div>
                    <span className="eyebrow">TVOJ DANAŠNJI RITEM</span>
                    <h2>Ravnovesje dneva</h2>
                </div>
                <TextButton onClick={onViewGoals}>Vsi cilji ↗</TextButton>
            </div>
            {loading && <p role="status">Nalagam cilje …</p>}
            {!loading && error && (
                <div className={styles.message} role="alert">
                    <p>Ciljev ni bilo mogoče naložiti.</p>
                    <button className="outline" onClick={() => void reload()}>Poskusi znova</button>
                </div>
            )}
            {ready && goals.length === 0 && (
                <div className={styles.message}>
                    <p>Še nimaš kategorij z dnevnim ciljem.</p>
                    <button className="primary" onClick={onViewGoals}>Nastavi cilje</button>
                </div>
            )}
            {ready && goals.length > 0 && (
                <>
                    {goals.length >= RADAR_MIN && goals.length <= RADAR_MAX && <GoalRadar goals={goals} />}
                    <GoalProgressList goals={goals} />
                    <div className="caption">● Današnji napredek <span>{averagePercent(goals.map(goal => goal.percent))}% povprečno</span></div>
                </>
            )}
        </section>
    );
}
