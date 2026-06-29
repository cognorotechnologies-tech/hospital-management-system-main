import pool from '../config/database';

async function addClientInfoSurveys() {
    try {
        console.log('📝 Adding new client information surveys...\n');

        // Get the sales person ID (John Doe)
        const userRes = await pool.query(`SELECT id FROM users WHERE email = 'john.doe@hmsales.com'`);
        if (userRes.rows.length === 0) {
            console.log('❌ Sales person not found');
            process.exit(1);
        }
        const salesPersonId = userRes.rows[0].id;

        const newSurveys = [
            {
                title: 'Client Onboarding Information',
                description: 'Essential information required to start the onboarding process.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'Who will be the primary point of contact for implementation?',
                        question_type: 'text',
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'What is your preferred go-live date?',
                        question_type: 'text',
                        required: true,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'How many locations will be using the system?',
                        question_type: 'multiple_choice',
                        options: ['1', '2-5', '6-10', '10+'],
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'Do you require data migration from an existing system?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 3
                    }
                ]
            },
            {
                title: 'Technical Requirements Gathering',
                description: 'Detailed technical questions for system configuration.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'Do you have on-premise servers or will you use our cloud hosting?',
                        question_type: 'multiple_choice',
                        options: ['On-Premise', 'Cloud Hosting'],
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'List any third-party integrations you currently use (e.g., Billing, Lab, Pharmacy).',
                        question_type: 'textarea',
                        required: false,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'What is your average daily patient volume?',
                        question_type: 'multiple_choice',
                        options: ['0-50', '51-100', '101-500', '500+'],
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'Do you need specific compliance reports configured?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 3
                    }
                ]
            },
            {
                title: 'Post-Implementation Feedback',
                description: 'Gather feedback after the system has been deployed.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'How would you rate the overall implementation process?',
                        question_type: 'rating',
                        min_rating: 1,
                        max_rating: 5,
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'Was the training provided sufficient for your staff?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'What features do you find most valuable so far?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'Any areas where we can improve?',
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

        console.log('\n✅ Client info surveys added successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

addClientInfoSurveys();
