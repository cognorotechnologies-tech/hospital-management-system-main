import pool from '../config/database';

async function addNewSurveys() {
    try {
        console.log('📝 Adding new sales-focused surveys...\n');

        // Get the sales person ID
        const userRes = await pool.query(`SELECT id FROM users WHERE email = 'john.doe@hmsales.com'`);
        if (userRes.rows.length === 0) {
            console.log('❌ Sales person not found');
            process.exit(1);
        }
        const salesPersonId = userRes.rows[0].id;

        const newSurveys = [
            {
                title: 'Budget & Timeline Assessment',
                description: 'Qualification survey to understand budget readiness and implementation timeline.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'What is your budget range for a hospital management system?',
                        question_type: 'multiple_choice',
                        options: ['Under $10,000', '$10,000 - $25,000', '$25,000 - $50,000', '$50,000 - $100,000', 'Over $100,000'],
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'When are you looking to implement a new system?',
                        question_type: 'multiple_choice',
                        options: ['Immediately', 'Within 3 months', '3-6 months', '6-12 months', 'Just researching'],
                        required: true,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'Have you allocated budget for this project?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'Are you currently evaluating other vendors?',
                        question_type: 'yes_no',
                        required: false,
                        order_index: 3
                    }
                ]
            },
            {
                title: 'Decision Maker Identification',
                description: 'Identify key stakeholders and decision-making process.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'What is your role in the purchasing decision?',
                        question_type: 'multiple_choice',
                        options: ['Final Decision Maker', 'Influencer', 'Evaluator/Researcher', 'End User', 'Other'],
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'Who else is involved in the decision-making process?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'How many stakeholders need to approve this purchase?',
                        question_type: 'multiple_choice',
                        options: ['Just me', '2-3 people', '4-6 people', 'Board/Committee approval needed'],
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'What is your typical procurement process timeline?',
                        question_type: 'text',
                        required: false,
                        order_index: 3
                    }
                ]
            },
            {
                title: 'Competitive Analysis',
                description: 'Understand competitive landscape and evaluation criteria.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'Which other hospital management systems are you considering?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'What are your top 3 evaluation criteria?',
                        question_type: 'checkbox',
                        options: ['Price', 'Features', 'Ease of Use', 'Customer Support', 'Integration Capabilities', 'Security/Compliance', 'Vendor Reputation'],
                        required: true,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'Have you used a hospital management system before?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'If yes, what did you like or dislike about it?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 3
                    }
                ]
            }
        ];

        for (const survey of newSurveys) {
            // Check if already exists
            const existing = await pool.query('SELECT id FROM surveys WHERE title = $1', [survey.title]);
            if (existing.rows.length > 0) {
                console.log(`⏭️  Skipping "${survey.title}" - already exists`);
                continue;
            }

            await pool.query(
                `INSERT INTO surveys (title, description, is_template, questions, created_by)
                 VALUES ($1, $2, $3, $4, $5)`,
                [survey.title, survey.description, survey.is_template, JSON.stringify(survey.questions), salesPersonId]
            );
            console.log(`✅ Added: ${survey.title}`);
        }

        console.log('\n✅ Survey update complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

addNewSurveys();
