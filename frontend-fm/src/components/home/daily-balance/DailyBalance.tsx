import { averagePercent, goalProgress } from '../../goals/goalProgress';
import { useOwnCategories } from '../../goals/useOwnCategories';
import TextButton from '../../ui/buttons/TextButton';
import GoalBars from './GoalBars';
import GoalRadar from './GoalRadar';

type DailyBalanceProps = {
    onViewGoals: () => void;
};

// The card always stays a single section.panel so the home grid keeps its spacing in every state.
export default function DailyBalance({ onViewGoals }: DailyBalanceProps) {
    const { categories, minutesToday, loading, error, reload } = useOwnCategories();
    const progress = goalProgress(categories, minutesToday);

    return (
        <section className="panel" aria-label="Ravnovesje dneva">
            <div className="row">
                <div>
                    <label className="eyebrow">TVOJ DANAŠNJI RITEM</label>
                    <h2>Ravnovesje dneva</h2>
                </div>
                <TextButton onClick={onViewGoals}>Vsi cilji ↗</TextButton>
            </div>
            {loading && <p role="status">Nalagam cilje …</p>}
            {!loading && error && (
                <div role="alert">
                    <p>Ciljev ni bilo mogoče naložiti.</p>
                    <button className="outline" onClick={() => void reload()}>Poskusi znova</button>
                </div>
            )}
            {!loading && !error && progress.length === 0 && (
                <div className="empty">
                    <p>Še nimaš kategorij z dnevnimi cilji.</p>
                    <button className="primary" onClick={onViewGoals}>Nastavi kategorije in cilje</button>
                </div>
            )}
            {!loading && !error && progress.length > 0 && (
                <>
                    {progress.length >= 3 ? <GoalRadar progress={progress} /> : <GoalBars progress={progress} />}
                    <div className="caption">● Današnji napredek <span>{averagePercent(progress)}% povprečno</span></div>
                </>
            )}
        </section>
    );
}
