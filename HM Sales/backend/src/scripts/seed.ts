import pool from '../config/database';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

async function seed() {
    try {
        console.log('🌱 Seeding database...\n');

        // Create admin user
        console.log('👤 Creating admin user...');
        const adminPassword = await bcrypt.hash('Admin@123', SALT_ROUNDS);
        await pool.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
            ['admin@hmsales.com', adminPassword, 'Admin', 'User', 'admin']
        );

        // Create demo sales person
        console.log('👤 Creating demo sales person...');
        const salesPassword = await bcrypt.hash('Sales@123', SALT_ROUNDS);
        const salesUser = await pool.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
       RETURNING id`,
            ['john.doe@hmsales.com', salesPassword, 'John', 'Doe', 'sales_person']
        );

        const salesPersonId = salesUser.rows[0]?.id;

        // Insert pipeline stages
        console.log('📊 Creating pipeline stages...');
        const stages = [
            { name: 'New Lead', order: 1, probability: 10 },
            { name: 'Qualified', order: 2, probability: 25 },
            { name: 'Demo Scheduled', order: 3, probability: 40 },
            { name: 'Proposal Sent', order: 4, probability: 60 },
            { name: 'Negotiation', order: 5, probability: 75 },
            { name: 'Closed Won', order: 6, probability: 100 },
        ];

        for (const stage of stages) {
            await pool.query(
                `INSERT INTO pipeline_stages (name, "order", probability)
         VALUES ($1, $2, $3)
         ON CONFLICT ("order") DO UPDATE SET name = EXCLUDED.name`,
                [stage.name, stage.order, stage.probability]
            );
        }

        // Insert response library items
        console.log('💬 Creating response library...');
        const responses = [
            {
                category: 'objection',
                scenario: 'Too expensive',
                response: 'I understand budget is a concern. Let me show you the ROI calculation - our clients typically save 15-20 hours/week in administrative time, which translates to $2,500-3,000 monthly. We also offer flexible payment plans starting at $499/month. Would you like to see a detailed cost-benefit analysis for your practice size?'
            },
            {
                category: 'objection',
                scenario: 'Already have an EHR',
                response: 'Great! Our platform is designed to integrate seamlessly with major EHRs including Epic, Cerner, and Allscripts. We actually enhance your existing system by adding features like automated appointment reminders, telehealth, and advanced analytics. Can I show you how the integration works in a 15-minute demo?'
            },
            {
                category: 'objection',
                scenario: 'Not the right time',
                response: 'I completely understand timing is crucial. Would it help if we scheduled a 15-minute call in 3 months to check in? In the meantime, I\'ll send you our latest case study showing how a similar practice implemented during their slow season and saw 30% efficiency gains within the first month.'
            },
            {
                category: 'product_question',
                scenario: 'What specialties do you support?',
                response: 'We support 25+ medical specialties including Primary Care, Cardiology, Orthopedics, Pediatrics, OB/GYN, Dermatology, and more. Each specialty has customized templates, workflows, and billing codes. Which specialty are you focusing on? I can show you specialty-specific features in our next call.'
            },
            {
                category: 'product_question',
                scenario: 'How long is implementation?',
                response: 'Implementation typically takes 2-4 weeks depending on practice size. For a solo practitioner, we can have you up and running in 5-7 business days. For a group practice, expect 2-3 weeks. We provide: Week 1 - Data migration & setup, Week 2 - Staff training & customization, Week 3-4 - Go-live support. Does this timeline work for you?'
            },
            {
                category: 'product_question',
                scenario: 'Do you offer training?',
                response: 'Yes! We provide comprehensive training: 1) Live onboarding sessions for all staff, 2) Role-based video tutorials, 3) 24/7 knowledge base access, 4) Dedicated support during first 30 days, 5) Monthly webinars for advanced features. We also assign you a dedicated success manager for the first 90 days.'
            },
            {
                category: 'product_question',
                scenario: 'HIPAA compliance?',
                response: 'Absolutely. We are fully HIPAA compliant with: 1) 256-bit AES encryption for data at rest, 2) TLS 1.3 for data in transit, 3) Annual third-party security audits, 4) Business Associate Agreement (BAA) included, 5) Role-based access controls, 6) Complete audit trails. I can send you our latest SOC 2 Type II report and compliance documentation.'
            },
            {
                category: 'next_steps',
                scenario: 'After demo - positive feedback',
                response: 'Thank you for attending today\'s demo! Based on our conversation, I\'m sending you: 1) Case study from [similar practice], 2) ROI calculator customized for your practice size, 3) Implementation timeline. When would be a good time next week to discuss next steps? I have availability Tuesday at 2pm or Thursday at 10am.'
            },
            {
                category: 'next_steps',
                scenario: 'After proposal sent',
                response: 'Following up on the proposal sent on [date]. I wanted to address the questions you had about integration with your current billing system. I\'ve prepared a detailed breakdown showing the data flow and timeline. Do you have 20 minutes this week to review this together?'
            },
            {
                category: 'pricing',
                scenario: 'Pricing tiers explanation',
                response: 'We have three tiers: 1) Starter ($499/month) - Solo practitioner, up to 500 patients, basic features, 2) Professional ($899/month) - Group practice, up to 2,000 patients, advanced analytics, telehealth, 3) Enterprise (Custom) - Hospital system, unlimited patients, custom integrations, dedicated support. Which tier aligns best with your practice size?'
            },
            {
                category: 'feature_question',
                scenario: 'Telehealth capabilities',
                response: 'Yes, we offer built-in telehealth with: 1) HD video consultations, 2) Screen sharing for reviewing reports, 3) E-prescribing during video calls, 4) Automated session recording (with consent), 5) Integration with insurance verification, 6) Patient portal for easy access. It\'s included in Professional tier and above. Would you like to see a live demo?'
            },
            {
                category: 'feature_question',
                scenario: 'Mobile app availability',
                response: 'Yes! We have mobile apps for both iOS and Android for: 1) Doctors - View patient charts, e-prescribe, review lab results, telehealth, 2) Patients - Book appointments, view records, pay bills, message providers, 3) Staff - Check schedules, update patient info. All apps sync in real-time with the main system.'
            },
            {
                category: 'objection',
                scenario: 'Switching costs too high',
                response: 'I understand change can be disruptive. That\'s why we\'ve perfected our migration process: 1) We handle all data migration at no extra cost, 2) Parallel running for 2 weeks (old + new system), 3) Training included for all staff, 4) Dedicated migration specialist assigned, 5) 90-day money-back guarantee. Most practices report being fully migrated with minimal disruption in 3 weeks.'
            },
            {
                category: 'feature_question',
                scenario: 'Billing and claims management',
                response: 'Our billing module includes: 1) Auto medical coding (ICD-10, CPT), 2) Electronic claims submission to all major payers, 3) Real-time eligibility verification, 4) Denial management with auto-resubmission, 5) Patient payment portal, 6) Detailed revenue analytics. We integrate with clearing houses like Change Healthcare and Availity. Average claim approval rate for our clients is 94%.'
            },
            {
                category: 'product_question',
                scenario: 'Customer support availability',
                response: 'We provide: 1) 24/7 phone and email support, 2) Live chat during business hours (8am-8pm ET), 3) Average response time <15 minutes, 4) Dedicated account manager, 5) Quarterly business reviews, 6) Priority support for Enterprise tier. Our customer satisfaction score is 4.8/5 stars with 97% issue resolution within 24 hours.'
            },
            {
                category: 'next_steps',
                scenario: 'First follow-up after initial contact',
                response: 'Thank you for your interest in our hospital management system. I wanted to follow up on our conversation last week. I\'ve prepared a 5-minute overview video specifically tailored to your practice type that addresses the challenges you mentioned. When would be convenient for a quick 15-minute call this week to discuss how we can help?'
            },
            {
                category: 'objection',
                scenario: 'Need to discuss with partners',
                response: 'Absolutely, this is an important decision that should involve all stakeholders. To help your discussion, I can provide: 1) Executive summary with ROI analysis, 2) Comparison chart vs your current system, 3) References from similar practices, 4) Group demo for all partners (30 min). Would next Tuesday at 4pm work for a group call?'
            },
            {
                category: 'feature_question',
                scenario: 'Reporting and analytics',
                response: 'Our analytics dashboard provides: 1) Real-time patient volume tracking, 2) Revenue cycle analytics, 3) Provider productivity metrics, 4) Patient demographics and trends, 5) Custom report builder, 6) Automated monthly reports via email, 7) Export to Excel/PDF. Plus, our Business Intelligence add-on offers predictive analytics and benchmarking against similar practices.'
            },
            {
                category: 'pricing',
                scenario: 'Contract terms and flexibility',
                response: 'We offer flexible terms: 1) Month-to-month (no long-term commitment), 2) 12-month contract (15% discount), 3) 24-month contract (25% discount). All plans include: setup, training, support, and regular feature updates. No hidden fees. 30-day money-back guarantee if you\'re not satisfied. Which term structure would work best for your practice?'
            },
            {
                category: 'next_steps',
                scenario: 'Re-engagement after no response',
                response: 'I wanted to check in as I haven\'t heard back since our last conversation. I understand you\'re busy running your practice. Just to close the loop - are you still interested in exploring how our system can help, or should I check back at a later time? Also, I have a new case study from a practice very similar to yours that saw 40% reduction in no-shows - would you like me to send it over?'
            }
        ];

        if (salesPersonId) {
            for (const response of responses) {
                await pool.query(
                    `INSERT INTO response_library (category, scenario, response_text, created_by)
           VALUES ($1, $2, $3, $4)`,
                    [response.category, response.scenario, response.response, salesPersonId]
                );
            }
        }

        // Create sample surveys
        console.log('📝 Creating sample surveys...');
        const surveys = [
            {
                title: 'Client Discovery Questionnaire',
                description: 'Initial discovery questions for potential hospital clients regarding infrastructure and needs.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'Do you currently have a website?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'Are you satisfied with your current website performance?',
                        question_type: 'range',
                        options: ['1', '2', '3', '4', '5'],
                        required: false,
                        order_index: 1
                    },
                    {
                        id: 'q3',
                        question_text: 'What software do you currently use for hospital management?',
                        question_type: 'text',
                        required: true,
                        order_index: 2
                    },
                    {
                        id: 'q4',
                        question_text: 'Do you have an existing patient database?',
                        question_type: 'yes_no',
                        required: true,
                        order_index: 3
                    },
                    {
                        id: 'q5',
                        question_text: 'How do you currently manage day-to-day activities?',
                        question_type: 'multiple_choice',
                        options: ['Manual/Paper', 'Excel/Spreadsheets', 'Legacy Software', 'Cloud-based Solution'],
                        required: true,
                        order_index: 4
                    },
                    {
                        id: 'q6',
                        question_text: 'What are your biggest operational pain points?',
                        question_type: 'textarea',
                        required: false,
                        order_index: 5
                    }
                ]
            },
            {
                title: 'Post-Demo Feedback',
                description: 'Feedback collection after product demonstration.',
                is_template: true,
                questions: [
                    {
                        id: 'q1',
                        question_text: 'How would you rate the demo?',
                        question_type: 'range',
                        options: ['1', '2', '3', '4', '5'],
                        required: true,
                        order_index: 0
                    },
                    {
                        id: 'q2',
                        question_text: 'Which features interested you the most?',
                        question_type: 'checkbox',
                        options: ['Patient Management', 'Billing', 'Inventory', 'Telemedicine'],
                        required: false,
                        order_index: 1
                    }
                ]
            },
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

        if (salesPersonId) {
            for (const survey of surveys) {
                await pool.query(
                    `INSERT INTO surveys (title, description, is_template, questions, created_by)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [survey.title, survey.description, survey.is_template, JSON.stringify(survey.questions), salesPersonId]
                );
            }
        }

        // Create sample leads
        console.log('📋 Creating sample leads...');
        if (salesPersonId) {
            const sampleLeads = [
                {
                    name: 'City Medical Center',
                    contact: 'Dr. Sarah Johnson',
                    email: 'sarah.johnson@citymedical.com',
                    phone: '555-0101',
                    type: 'hospital',
                    stage: 'Demo Scheduled',
                    value: 50000
                },
                {
                    name: 'Downtown Family Practice',
                    contact: 'Dr. Michael Chen',
                    email: 'm.chen@downtownfamily.com',
                    phone: '555-0102',
                    type: 'group_practice',
                    stage: 'Qualified',
                    value: 12000
                },
                {
                    name: 'Wellness Clinic',
                    contact: 'Dr. Emily Rodriguez',
                    email: 'e.rodriguez@wellnessclinic.com',
                    phone: '555-0103',
                    type: 'small_clinic',
                    stage: 'New Lead',
                    value: 5000
                },
                {
                    name: 'Westside Pediatrics',
                    contact: 'Dr. James Wilson',
                    email: 'j.wilson@westsidepeds.com',
                    phone: '555-0104',
                    type: 'group_practice',
                    stage: 'Negotiation',
                    value: 25000
                },
                {
                    name: 'Oak Orthopedics',
                    contact: 'Dr. Linda Martinez',
                    email: 'l.martinez@oakortho.com',
                    phone: '555-0105',
                    type: 'private_practice',
                    stage: 'Proposal Sent',
                    value: 18000
                },
                {
                    name: 'Community Health Partners',
                    contact: 'Robert Taylor',
                    email: 'r.taylor@commhealth.org',
                    phone: '555-0106',
                    type: 'hospital',
                    stage: 'New Lead',
                    value: 75000
                },
                {
                    name: 'Sunshine Dermatoloty',
                    contact: 'Dr. Amanda Thomas',
                    email: 'a.thomas@sunshinederm.com',
                    phone: '555-0107',
                    type: 'private_practice',
                    stage: 'Qualified',
                    value: 8500
                }
            ];

            for (const lead of sampleLeads) {
                const existingLead = await pool.query('SELECT id FROM leads WHERE email = $1', [lead.email]);

                if (existingLead.rows.length === 0) {
                    await pool.query(
                        `INSERT INTO leads (assigned_to, practice_name, contact_person, email, phone, practice_type, stage)
                         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                        [salesPersonId, lead.name, lead.contact, lead.email, lead.phone, lead.type, lead.stage]
                    );
                }
            }
        }

        console.log('\n✅ Seeding completed successfully!');
        console.log('\n📧 Login credentials:');
        console.log('   Admin: admin@hmsales.com / Admin@123');
        console.log('   Sales: john.doe@hmsales.com / Sales@123\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
