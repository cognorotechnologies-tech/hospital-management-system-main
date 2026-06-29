import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { SurveyStats } from '../api/surveyAnalytics.api';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

interface SurveyChartProps {
    questionStats: SurveyStats;
}

export default function SurveyChart({ questionStats }: SurveyChartProps) {
    const labels = Object.keys(questionStats.answerCounts);
    const dataValues = Object.values(questionStats.answerCounts);

    const data = {
        labels,
        datasets: [
            {
                label: 'Responses',
                data: dataValues,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.5)',
                    'rgba(16, 185, 129, 0.5)',
                    'rgba(245, 158, 11, 0.5)',
                    'rgba(239, 68, 68, 0.5)',
                    'rgba(139, 92, 246, 0.5)',
                ],
                borderColor: [
                    'rgb(59, 130, 246)',
                    'rgb(16, 185, 129)',
                    'rgb(245, 158, 11)',
                    'rgb(239, 68, 68)',
                    'rgb(139, 92, 246)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: questionStats.text,
            },
        },
    };

    if (questionStats.type === 'yes_no') {
        return <div className="h-64 flex justify-center"><Pie data={data} options={options} /></div>;
    }

    return <Bar data={data} options={options} />;
}
