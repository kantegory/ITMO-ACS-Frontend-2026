import styles from "./weightProgressChart.module.css";

type WeightProgressRecord = {
  date: string;
  weightKg: number | null;
};

type WeightProgressChartProps = {
  records: WeightProgressRecord[];
};

export const WeightProgressChart = ({ records }: WeightProgressChartProps) => {
  const chartRecords = records
    .filter(
      (record): record is WeightProgressRecord & { weightKg: number } =>
        record.weightKg !== null,
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-6);
  const chartWeights = chartRecords.map((record) => record.weightKg);
  const chartMin = chartWeights.length ? Math.min(...chartWeights) : 0;
  const chartMax = chartWeights.length ? Math.max(...chartWeights) : 0;
  const chartRange = chartMax - chartMin || 1;
  const chartPoints = chartRecords.map((record, index) => {
    const x =
      chartRecords.length === 1
        ? 521
        : 54 + (index * 934) / (chartRecords.length - 1);
    const y = 200 - ((record.weightKg - chartMin) / chartRange) * 176;
    return { x, y, date: new Date(record.date).toLocaleDateString("ru-RU") };
  });
  const chartPath = chartPoints
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");

  return (
    <article className={styles.chartCard}>
      <div className={styles.chartHeader}>
        <div>
          <h3>Вес в динамике</h3>
          <p>Стабильность важнее скорости</p>
        </div>
        <span className={styles.chartPeriod}>Последние 6 измерений</span>
      </div>
      <div className={styles.chart}>
        {chartPoints.length > 0 ? (
          <>
            <svg
              viewBox="0 0 1000 230"
              role="img"
              aria-label="График веса по сохраненным измерениям"
              preserveAspectRatio="none"
            >
              {[24, 68, 112, 156, 200].map((y, index) => (
                <g key={y}>
                  <text x="0" y={y + 4}>
                    {(chartMax - (chartRange * index) / 4).toFixed(1)}
                  </text>
                  <line x1="52" x2="990" y1={y} y2={y} />
                </g>
              ))}
              <path className={styles.chartLine} d={chartPath} />
            </svg>
            <div className={styles.chartDates} aria-hidden="true">
              {chartPoints.map(({ date }, index) => (
                <span key={`${date}-${index}`}>{date}</span>
              ))}
            </div>
          </>
        ) : (
          <p>Добавьте измерение, чтобы увидеть динамику веса.</p>
        )}
      </div>
      <p className={styles.chartNote}>
        Каждая точка — ваше измерение. Результаты могут меняться день ото дня.
      </p>
    </article>
  );
};
