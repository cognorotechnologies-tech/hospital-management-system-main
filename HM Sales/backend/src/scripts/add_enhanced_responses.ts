import pool from '../config/database';

async function addEnhancedResponses() {
    try {
        console.log('📚 Adding enhanced markdown response library samples...\n');

        // Get the sales user ID
        const salesUserResult = await pool.query(
            `SELECT id FROM users WHERE email = 'john.doe@hmsales.com' LIMIT 1`
        );

        if (salesUserResult.rows.length === 0) {
            console.error('❌ Sales user not found. Please run the main seed script first.');
            process.exit(1);
        }

        const salesPersonId = salesUserResult.rows[0].id;

        // Delete existing responses to avoid duplicates
        await pool.query('DELETE FROM response_library');

        const enhancedResponses = [
            // ==================== OBJECTION HANDLING ====================
            {
                category: 'objection',
                scenario: 'Too expensive / Budget concerns',
                response: `I completely understand budget is a crucial factor in your decision.

**Let me share the ROI breakdown:**

- **Time Savings**: 15-20 hours/week in reduced administrative work
- **Revenue Impact**: Average practice sees $2,500-3,000 monthly savings
- **Long-term Value**: Reduced errors, faster billing cycles, improved patient retention

**Flexible Payment Options:**
1. Monthly plan: $499/month (no commitment)
2. Annual plan: 15% discount
3. Custom payment schedule available

Would you like me to prepare a **personalized cost-benefit analysis** for your practice size? I can show exactly how the investment pays for itself in 6-9 months.`
            },
            {
                category: 'objection',
                scenario: 'Already have an EHR system',
                response: `That's great! Having an EHR means you're already digitally forward.

**Here's how we complement your existing system:**

✅ **Seamless Integration** with Epic, Cerner, Allscripts, and 20+ other EHRs  
✅ **Enhanced Features** your current EHR may not offer:
   - Advanced analytics and reporting
   - Automated appointment reminders (reduces no-shows by 30%)
   - Built-in telehealth platform
   - Revenue cycle optimization

**Think of us as an enhancement, not a replacement.**

Can I show you a **15-minute integration demo** with your specific EHR? You'll see how we pull data seamlessly without disrupting your current workflow.`
            },
            {
                category: 'objection',
                scenario: 'Not the right time / Too busy',
                response: `I completely understand — timing is everything, especially in healthcare.

**Here's what I suggest:**

📅 **No pressure approach**: Let's schedule a 15-minute check-in call in **3 months**  
📊 **Meanwhile**: I'll send you our latest case study showing how a similar practice implemented during their "slow season"  
⚡ **Key insight**: They saw **30% efficiency gains within the first month**

**Quick question though**: What would make it the *right* time?  
Understanding your planning cycle helps me provide better timing suggestions.

Would a follow-up in Q2 work better for you?`
            },
            {
                category: 'objection',
                scenario: 'Need to discuss with partners/board',
                response: `Absolutely — this is definitely a team decision!

**To support your internal discussion, I can provide:**

📋 **Executive Summary** with ROI analysis  
📊 **Comparison Chart** vs. your current system  
🎯 **Reference Calls** from practices similar to yours  
👥 **Group Demo** for all decision-makers (30 minutes)

**Typical Questions Partners Ask:**
1. Implementation timeline and disruption?
2. Training requirements for staff?
3. Data migration process?
4. Contract terms and exit clauses?

I've prepared answers to all of these. Would **next Tuesday at 4pm** work for a group call with your partners?

*Pro tip: I can also join your internal meeting to answer questions directly — many practices find this helpful!*`
            },
            {
                category: 'objection',
                scenario: 'Switching costs and migration concerns',
                response: `Change can feel overwhelming — I hear this concern often, and it's completely valid.

**Here's our proven migration process:**

### Phase 1: Data Migration (Week 1)
- ✅ We handle all data export/import at **no extra cost**
- ✅ Automated data mapping and validation
- ✅ Zero data loss guarantee

### Phase 2: Parallel Running (Weeks 2-3)
- 🔄 Run old + new system simultaneously
- 🎓 Staff training during this period
- 🛡️ Safety net while team adapts

### Phase 3: Full Transition (Week 4)
- 🚀 Complete switch-over
- 👨‍💼 Dedicated migration specialist assigned
- 📞 24/7 support during transition

**Safety Net:**  
💯 **90-day money-back guarantee** if you're not satisfied

Average practice reports being fully migrated with **minimal disruption in 3 weeks**. Would you like to speak with a practice that recently switched from [their current system]?`
            },

            // ==================== PRODUCT QUESTIONS ====================
            {
                category: 'product_question',
                scenario: 'What medical specialties do you support?',
                response: `We support **25+ medical specialties** with customized workflows for each!

### Popular Specialties:
- 🫀 **Cardiology** - ECG integration, stress test tracking
- 🦴 **Orthopedics** - Imaging management, rehabilitation protocols
- 👶 **Pediatrics** - Growth charts, immunization schedules
- 🤰 **OB/GYN** - Prenatal tracking, patient portal for expectant mothers
- 💊 **Primary Care** - Preventive care reminders, chronic disease management
- 🩺 **Dermatology** - Photo documentation, cosmetic procedure tracking
- 🧠 **Neurology** - Specialized assessment tools

### Specialty-Specific Features:
✅ Customized templates and workflows  
✅ Specialty billing codes (ICD-10, CPT)  
✅ Procedure tracking and documentation  
✅ Insurance requirement templates

Which specialty are you focusing on? I can show you **specialty-specific features** in our next call and connect you with a reference from your specialty!`
            },
            {
                category: 'product_question',
                scenario: 'How long is the implementation process?',
                response: `Great question! Implementation varies by practice size:

## Timeline by Practice Type:

### Solo Practitioner (1-2 providers)
⏱️ **5-7 business days**
- Day 1-2: Data migration & setup
- Day 3-4: Training
- Day 5+: Go-live with support

### Small Group Practice (3-10 providers)
⏱️ **2-3 weeks**
- Week 1: Data migration & customization
- Week 2: Staff training & testing
- Week 3: Go-live & optimization

### Large Practice/Hospital (10+ providers)
⏱️ **3-4 weeks**
- Week 1-2: Complex data migration
- Week 3: Department-by-department training
- Week 4: Phased go-live

## What's Included:
✅ Dedicated implementation manager  
✅ All staff training (unlimited sessions)  
✅ Data migration assistance  
✅ Custom workflow configuration  
✅ 30-day hands-on support post-launch

**Does this timeline work for you?** We can also create a **custom implementation plan** based on your specific schedule and constraints.`
            },
            {
                category: 'product_question',
                scenario: 'Training and onboarding support',
                response: `Training is one of our **strongest differentiators**!

## Comprehensive Training Program:

### 1️⃣ Live Onboarding Sessions
- Role-based training for doctors, nurses, front desk, billing staff
- Hands-on practice with real scenarios
- Unlimited live sessions during first 30 days

### 2️⃣ Self-Paced Learning
- 📹 **200+ video tutorials** organized by role
- 📚 Searchable knowledge base (available 24/7)
- 🎓 Certification program for super-users

### 3️⃣ Ongoing Support
- 🧑‍💼 **Dedicated Success Manager** for first 90 days
- 📞 **24/7 phone & email support**
- 💬 Live chat during business hours (8am-8pm ET)
- 📆 **Monthly webinars** for advanced features

### 4️⃣ Documentation
- Quick reference guides
- Workflow checklists
- Troubleshooting guides

**Average time to proficiency:** Staff are comfortable within **3-5 days** of go-live!

Want to see a **sample training session**? I can give you access to our demo training portal.`
            },
            {
                category: 'product_question',
                scenario: 'HIPAA compliance and security',
                response: `Security and compliance are **non-negotiable** in healthcare.

## Our Security Framework:

### 🔒 Encryption & Data Protection
- **256-bit AES encryption** for data at rest
- **TLS 1.3** for data in transit
- Encrypted database backups (hourly)
- Multi-factor authentication (MFA)

### 📋 HIPAA Compliance
✅ **Fully HIPAA compliant** since inception  
✅ **Business Associate Agreement (BAA)** included with all plans  
✅ Regular third-party security audits  
✅ Complete audit trails for all data access

### 🛡️ Certifications & Audits
- **SOC 2 Type II certified** (annual audit)
- **HITRUST CSF certified**
- Quarterly penetration testing
- Annual vulnerability assessments

### 👥 Access Controls
- Role-based access controls (RBAC)
- Automatic session timeouts
- IP whitelisting available
- Detailed access logs

### 💾 Backup & Disaster Recovery
- **99.99% uptime SLA**
- Automated daily backups
- Geographic data redundancy
- Disaster recovery plan tested quarterly

**Documentation Available:**
📄 Latest SOC 2 Type II report  
📄 HIPAA compliance documentation  
📄 Security whitepaper

Would you like me to send you our **complete security documentation package**?`
            },
            {
                category: 'product_question',
                scenario: 'Customer support availability and response times',
                response: `We pride ourselves on **industry-leading support**!

## Support Channels:

### 📞 Phone Support
- **24/7 availability** (yes, even weekends!)
- Average answer time: **< 2 minutes**
- Direct line to technical experts (no tier-1 only support)

### 💬 Live Chat
- Business hours: 8am-8pm ET, Monday-Friday
- Average response: **< 3 minutes**
- Screen sharing for complex issues

### 📧 Email Support
- Guaranteed response within **4 hours**
- Most issues resolved within **24 hours**

### 🧑‍💼 Account Management
- Dedicated account manager (all plans)
- Monthly check-in calls
- Quarterly business reviews (Professional+ tiers)

## Performance Metrics:
⭐ **4.8/5 customer satisfaction score**  
⚡ **97% issue resolution within 24 hours**  
🎯 **Average response time: 15 minutes**

### Priority Support (Enterprise Tier):
- VIP phone line with < 1 minute answer time
- Named technical account manager
- Proactive system monitoring

**Real customer quote:**  
> *"I called support at 2am when our system had an issue before morning appointments. They answered immediately and fixed it within 20 minutes. Incredible!"* — Dr. Sarah M., Cardiology Practice

Want to test our support? Feel free to call our demo support line right now!`
            },

            // ==================== FEATURE QUESTIONS ====================
            {
                category: 'feature_question',
                scenario: 'Telehealth capabilities',
                response: `Yes! Our **built-in telehealth platform** is one of our most popular features.

## Telehealth Features:

### 📹 Video Consultations
- **HD 1080p video** quality
- No software downloads required (web-based)
- Works on desktop, tablet, and mobile
- Virtual waiting room

### 🖥️ Collaboration Tools
- Screen sharing for reviewing reports/imaging
- Annotation tools for patient education
- File sharing during consultation
- Session recording (with patient consent)

### 💊 Clinical Integration
- **E-prescribing during video calls**
- Access to full patient chart
- Real-time note-taking
- Automatic documentation in EHR

### 💳 Billing & Insurance
- Integrated insurance verification
- Telehealth-specific billing codes
- Patient payment collection
- Insurance claim submission

### 🔐 Security & Compliance
- HIPAA-compliant video platform
- End-to-end encryption
- Secure patient portal access
- Audit trails for all sessions

## Pricing:
✅ **Included** in Professional tier and above  
✅ Unlimited consultations  
✅ No per-session fees

**During COVID, our telehealth usage increased 800%** — the platform handled it flawlessly!

Would you like to see a **live telehealth demo**? I can connect with you via our platform right now!`
            },
            {
                category: 'feature_question',
                scenario: 'Mobile app features and availability',
                response: `Yes, we have **full-featured mobile apps** for both iOS and Android!

## 📱 Mobile Apps Available:

### For Doctors / Providers:
- 📋 View complete patient charts
- 💊 E-prescribing on the go
- 🔬 Review lab results and imaging
- 📹 Conduct telehealth visits
- 📝 Dictate clinical notes (voice-to-text)
- 📊 View schedules and appointments
- 🔔 Real-time notifications

### For Patients:
- 📅 Book and manage appointments
- 💳 Pay bills securely
- 📄 View medical records
- 💬 Message providers
- 🔔 Appointment reminders
- 📝 Complete intake forms
- 🩺 Upload photos/documents

### For Staff:
- 📆 Check and update schedules
- 👥 Patient check-in/check-out
- 💰 Process payments
- 📞 View contact information
- 📋 Task management

## Key Features:
✅ **Real-time sync** with main system  
✅ **Offline mode** for viewing data  
✅ **Biometric login** (Face ID, Fingerprint)  
✅ **Push notifications**  
✅ **4.7+ star rating** on both App Store and Google Play

**Download stats:** Over 100,000 active users!

Want to try the app? I can send you a **demo account** right now so you can explore it yourself!`
            },
            {
                category: 'feature_question',
                scenario: 'Billing, claims management, and revenue cycle',
                response: `Our billing module is a **complete revenue cycle solution**!

## 💰 Revenue Cycle Management:

### Automated Medical Coding
- **AI-powered ICD-10 and CPT coding**
- 95% coding accuracy rate
- Automatic code updates (no manual entry)
- Compliance checking

### Claims Processing
- ⚡ **Electronic claims submission** to all major payers
- 📊 Real-time eligibility verification
- 🔄 Automated claim scrubbing (reduces rejections by 40%)
- 📈 Average claim approval rate: **94%**

### Denial Management
- 🚨 Automated denial alerts
- 📋 Denial analytics and patterns
- 🔄 Auto-resubmission with corrections
- 💡 Root cause analysis

### Payment Collection
- 💳 Patient payment portal
- 🔁 Recurring payment plans
- 📧 Automated payment reminders
- 💰 Credit card, ACH, and mobile payments

### Integration & Reporting
- 🔗 Integration with **Change Healthcare, Availity**, and other clearing houses
- 📊 **Detailed revenue analytics** dashboard
- 📈 A/R aging reports
- 💵 Payment trend analysis

## Performance Results:
✅ **Average Days in A/R:** 28 days (industry average: 45)  
✅ **Collection Rate:** 96%  
✅ **Clean Claim Rate:** 94%

**ROI Example:**  
A 5-provider practice increased revenue by **$15,000/month** just from improved billing efficiency!

Want to see a **billing demo** specific to your specialty?`
            },
            {
                category: 'feature_question',
                scenario: 'Reporting, analytics, and business intelligence',
                response: `Our analytics platform gives you **actionable insights**, not just data!

## 📊 Analytics Dashboard:

### Real-Time Metrics
- 👥 Patient volume trends
- 💰 Revenue tracking
- ⏱️ Provider productivity
- 📅 Appointment utilization
- ❌ No-show rates

### Financial Analytics
- 💵 Revenue cycle performance
- 📈 Collections tracking
- 💳 Payment method breakdown
- 🏥 Service line profitability
- 📊 Payer mix analysis

### Operational Insights
- ⏰ Average wait times
- 📞 Call center metrics
- 🚪 Patient throughput
- 👨‍⚕️ Provider efficiency
- 📋 Inventory management

### Patient Demographics
- 👤 Age and gender distribution
- 🗺️ Geographic analysis
- 📊 Health condition trends
- 🔄 Patient retention rates

## 🎯 Custom Report Builder:
- Drag-and-drop interface
- 50+ pre-built report templates
- Schedule automated email reports
- Export to Excel, PDF, or CSV

## 🚀 Business Intelligence Add-On:
- **Predictive analytics** (forecast revenue, patient demand)
- **Benchmarking** against similar practices
- **AI-powered recommendations**
- **Advanced data visualization**

**Example Insight:**  
> *"Wednesday mornings have 30% fewer appointments than Wednesday afternoons. Suggestion: Offer discounted rates or special services during this time."*

Would you like to see the **BI dashboard demo**? I can show you insights we generate for practices your size!`
            },

            // ==================== PRICING ====================
            {
                category: 'pricing',
                scenario: 'Pricing tiers and plan comparison',
                response: `We offer **three transparent pricing tiers** — no hidden fees!

## 💎 Pricing Plans:

### 🚀 Starter Plan: **$499/month**
**Best for:** Solo practitioners, small clinics

**Includes:**
- Up to 500 active patients
- Basic scheduling and charting
- Patient portal
- Email support (business hours)
- Mobile app access
- Appointment reminders

---

### 💼 Professional Plan: **$899/month**
**Best for:** Group practices (2-10 providers)

**Everything in Starter, plus:**
- Up to 2,000 active patients
- **Telehealth platform** ✨
- Advanced analytics and reporting
- Automated billing and claims
- 24/7 phone support
- Staff training webinars
- API access

---

### 🏢 Enterprise Plan: **Custom Pricing**
**Best for:** Hospital systems, large practices (10+ providers)

**Everything in Professional, plus:**
- Unlimited patients
- **Custom integrations**
- **Dedicated account manager**
- **White-label options**
- Priority support (< 15-min response)
- Quarterly business reviews
- Advanced BI and predictive analytics
- Custom SLA agreements

## 📝 Contract Terms:
- Month-to-month (standard)
- 12-month contract: **15% discount**
- 24-month contract: **25% discount**

## ✨ All Plans Include:
✅ Setup and implementation  
✅ Data migration  
✅ Unlimited training  
✅ Regular feature updates  
✅ HIPAA-compliant infrastructure  
✅ **30-day money-back guarantee**

**Which tier aligns best with your practice size and needs?**`
            },
            {
                category: 'pricing',
                scenario: 'Contract terms, flexibility, and cancellation',
                response: `We believe in **earning your business every month** — no lock-in required!

## 📋 Contract Options:

### 1️⃣ Month-to-Month (No Commitment)
- ✅ Cancel anytime with 30 days notice
- ✅ No penalties
- ✅ Full price

### 2️⃣ 12-Month Contract
- 💰 **15% discount** on monthly rate
- 💚 More value for committed partnerships
- ⚠️ Early termination: 3-month buyout

### 3️⃣ 24-Month Contract
- 💰 **25% discount** on monthly rate
- 🎁 Bonus: Free advanced training package
- ⚠️ Early termination: 6-month buyout

## 🛡️ What's Included (All Terms):
✅ Setup, training, and onboarding  
✅ 24/7 support (varies by tier)  
✅ Regular feature updates  
✅ Data backups and security  
✅ **30-day money-back guarantee**

## 💰 No Hidden Fees:
❌ No setup fees  
❌ No per-user fees  
❌ No data migration fees  
❌ No cancellation fees (month-to-month)

## 📊 What Happens If You Cancel?
1. **Data Export:** We provide all your data in standard format (HL7,CSV)
2. **Transition Support:** 30 days to export and migrate
3. **Final Billing:** Prorated to your last day of use

**Popular Choice:** Most practices start month-to-month, then switch to annual after 6-9 months when they see the value!

**Which term structure would work best for your planning process?**`
            },

            // ==================== NEXT STEPS ====================
            {
                category: 'next_steps',
                scenario: 'After positive demo feedback',
                response: `Thank you for attending today's demo! I'm glad it resonated with your needs.

## 📦 I'm Sending You:

1. **📊 Case Study** from [similar practice in your specialty]
   - Their challenges, implementation, and results
   - ROI achieved in first 6 months

2. **💰 Customized ROI Calculator**
   - Based on your practice size and volume
   - Shows monthly/annual savings projection

3. **📅 Implementation Timeline**
   - Week-by-week breakdown
   - Minimal disruption plan for your workflow

## 🎯 Suggested Next Steps:

### Option A: Technical Deep-Dive
- 45-minute session with our solutions architect
- Integration discussion specific to your current systems
- Security and compliance Q&A with our CISO

### Option B: Reference Call
- 20-minute call with [Dr. X at Similar Practice]
- They can share their real-world experience
- Answer questions I might not be able to

### Option C: Trial Run
- 2-week pilot program with 1-2 providers
- Test drive the system with real patients
- No commitment required

**When would be a good time next week to discuss next steps?**

📅 I have availability:
- Tuesday at 2:00 PM
- Thursday at 10:00 AM  
- Friday at 1:30 PM

Which works best for you?`
            },
            {
                category: 'next_steps',
                scenario: 'After proposal sent - Follow up',
                response: `Following up on the proposal I sent on **[date]**.

## 📋 Quick Recap:

I wanted to circle back on the **three questions you had** about integration with your current billing system.

### 🔗 Integration Details I've Prepared:

1. **Data Flow Diagram**  
   Shows exactly how data moves between systems

2. **Timeline Breakdown**  
   Week-by-week integration milestones

3. **Technical Specifications**  
   API documentation and HL7 interface details

## ❓ Questions I'm Ready to Answer:

- **Migration complexity:** How smooth will the transition be?
- **Downtime:** Will we need to pause operations?
- **Staff training:** What's the learning curve?
- **Ongoing costs:** Any surprises after year 1?

**Do you have 20 minutes this week to review these together?**

### Available Times:
- **Monday** 3:00 PM - 4:30 PM
- **Wednesday** 10:00 AM - 12:00 PM
- **Friday** 2:00 PM - 5:00 PM

### Alternatively:
If you'd prefer, I can record a **10-minute video walkthrough** of the integration details and send it over for you to review at your convenience.

**What works better for you?** 🎯`
            },
            {
                category: 'next_steps',
                scenario: 'First follow-up after initial contact',
                response: `Thank you for your interest in our hospital management system!

I wanted to follow up on our conversation **last week** about [specific pain point they mentioned].

## 🎥 I've Prepared Something for You:

A **5-minute overview video** specifically tailored to your practice type that addresses:
- ✅ [Challenge #1 they mentioned]
- ✅ [Challenge #2 they mentioned]
- ✅ How practices like yours solved these issues

**No obligation, no high-pressure sales pitch** — just helpful information!

## 🤝 Next Step:

When would be convenient for a **quick 15-minute call** this week to discuss how we can help?

### My Availability:
- **Tuesday** 11:00 AM or 3:00 PM
- **Wednesday** 10:00 AM or 2:30 PM
- **Thursday** 9:00 AM or 4:00 PM

### Can't Take a Call Right Now?
No problem! I can also send you:
- 📄 One-page overview PDF
- 🎯 ROI calculator tool
- 📊 Case study from similar practice

Just let me know what would be most helpful!

**Looking forward to helping you streamline your practice operations.** 😊`
            },
            {
                category: 'next_steps',
                scenario: 'Re-engagement after no response',
                response: `Hi [Name],

I wanted to check in as I haven't heard back since our last conversation on **[date]**.

**I completely understand** — running a practice leaves little time for anything else!

## 🔄 Just Closing the Loop:

**Are you still interested in exploring how our system can help, or should I check back at a later time?**

Either answer is totally fine — I just want to respect your time! ⏰

## 📊 Meanwhile, Something You Might Find Interesting:

I have a **new case study** from a practice very similar to yours:
- 🎯 **40% reduction in patient no-shows**
- ⚡ **3 hours/day** saved on administrative tasks
- 💰 **$4,200/month** increase in collections

They achieved this in just 60 days!

**Would you like me to send it over?** No strings attached.

### Or, If Timing Is Better Later:

Let me know when makes sense:
- ☑️ Check back in 3 months
- ☑️ Check back in 6 months
- ☑️ Check back in 1 year
- ☑️ Not interested right now

**Thanks for your time, and I hope your practice is thriving!** 🌟`
            }
        ];

        // Insert all enhanced responses
        for (const response of enhancedResponses) {
            await pool.query(
                `INSERT INTO response_library (category, scenario, response_text, created_by)
                 VALUES ($1, $2, $3, $4)`,
                [response.category, response.scenario, response.response, salesPersonId]
            );
        }

        console.log(`✅ Successfully added ${enhancedResponses.length} enhanced markdown responses!`);
        console.log('\n📚 Response categories breakdown:');
        console.log(`   - Objection Handling: ${enhancedResponses.filter(r => r.category === 'objection').length}`);
        console.log(`   - Product Questions: ${enhancedResponses.filter(r => r.category === 'product_question').length}`);
        console.log(`   - Feature Questions: ${enhancedResponses.filter(r => r.category === 'feature_question').length}`);
        console.log(`   - Pricing: ${enhancedResponses.filter(r => r.category === 'pricing').length}`);
        console.log(`   - Next Steps: ${enhancedResponses.filter(r => r.category === 'next_steps').length}\n`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error adding enhanced responses:', error);
        process.exit(1);
    }
}

addEnhancedResponses();
