import pool from '../config/database';

async function addConversionResponses() {
    try {
        console.log('🎯 Adding high-conversion responses for initial phase...\n');

        const salesUserResult = await pool.query(
            `SELECT id FROM users WHERE email = 'john.doe@hmsales.com' LIMIT 1`
        );

        if (salesUserResult.rows.length === 0) {
            console.error('❌ Sales user not found.');
            process.exit(1);
        }

        const salesPersonId = salesUserResult.rows[0].id;

        const conversionResponses = [
            // ==================== INITIAL CONTACT ====================
            {
                category: 'next_steps',
                scenario: 'Cold call / Initial outreach - Voicemail script',
                response: `Hi [Name], this is [Your Name] from HM Sales CRM.

**Quick reason for my call:**  
I noticed your practice [specific observation - e.g., recently expanded, high Google reviews, specialty focus].

We've helped **15+ healthcare practices in [area]** reduce administrative burden by 40% and increase revenue by $10K-15K monthly.

**I have 3 quick questions** that take 2 minutes — if there's a fit, great! If not, no hard feelings.

📞 **Call me back:** [Your Number]  
📧 **Or email:** [Your Email]

**P.S.** Our clients save an average of **20 hours/week**. Curious if you're experiencing similar challenges?

Looking forward to connecting!`
            },
            {
                category: 'next_steps',
                scenario: 'Opening line for live initial call',
                response: `Hi [Name], this is [Your Name] with HM Sales CRM — do you have **2 minutes**?

**The reason I'm calling:**

We specialize in helping [practice type] like yours tackle the **3 biggest operational headaches**:

1. 📋 **Administrative overload** (staff spending hours on scheduling/billing)
2. 💰 **Revenue leakage** (missed bills, denied claims, no-shows)
3. 📊 **No visibility** into practice performance

**Quick question to see if this is relevant:**

Are any of these pain points on your radar right now?

---

### If YES → Great! Can I ask you 3 quick questions?
### If NO → No problem! Mind if I ask what *is* your biggest challenge right now?

**Either way, this will be valuable for you!**`
            },
            {
                category: 'product_question',
                scenario: 'Discovery questions - Initial qualification',
                response: `Perfect! Let me ask you **3 quick questions** to understand your situation:

## Discovery Questions:

### 1️⃣ **Current Setup**
*"What system are you currently using for patient management and billing?"*
- Paper/manual → *Opportunity: Full digital transformation*
- Legacy software → *Opportunity: Modern upgrade*
- Cloud system → *Opportunity: Integration partner*

### 2️⃣ **Pain Points**
*"What's the #1 thing that frustrates you most about your current process?"*

**Listen for:**
- No-shows
- Billing delays
- Staff turnover/training issues
- Can't access data remotely
- Poor patient communication

### 3️⃣ **Decision Timeline**
*"If you found a solution that clearly solved this problem, when would you want it in place?"*
- Immediately → **Hot lead!** 🔥
- 1-3 months → Qualified prospect
- 6+ months → Nurture

---

## Next Step Script:

*"Based on what you've told me, I think we can help with [specific pain point]. Would it make sense to show you a **15-minute demo** specific to [their specialty]? We can do it this week — no obligation, just to see if it's a fit."*

**Available times:**
- Tomorrow at [time]
- Thursday at [time]
- Friday morning

**Which works better for you?**`
            },
            {
                category: 'next_steps',
                scenario: 'Creating urgency - Limited time offer',
                response: `I want to be upfront with you about **timing** because it could save you money:

## 🎁 Q1 2026 Promotion (Ends [Date]):

We're running a **New Practice Incentive** for the first **20 practices** that sign up this quarter:

### What You Get:
✅ **First 3 months: 40% off** ($299/month instead of $499)  
✅ **Free implementation** (normally $1,500 setup fee)  
✅ **Extended training package** (5 extra live sessions)  
✅ **Priority support** for first 90 days

### The Math:
- **Month 1-3:** Save $600 ($200/month discount)  
- **Setup fee waived:** Save $1,500  
- **Total Q1 savings:** **$2,100**

**We have 7 spots left.**

---

## Why We're Doing This:

We're launching in [Region] and want to build case studies with **early adopter practices**. In exchange for:
- Your testimonial (if you love it)
- Feedback on features
- Be a reference for similar practices

You get these incentives.

**Fair trade?**

---

## Next Step:

If you're interested, let's schedule a **demo this week** so you can qualify for this pricing before spots run out.

**Does Tuesday or Thursday work better?** ⏰`
            },
            {
                category: 'objection',
                scenario: 'Just shopping around / Not ready to buy',
                response: `I completely get it — this is a big decision, and you should absolutely **shop around** and compare!

**Here's what I suggest** to make your evaluation easier:

## 🎯 Free Shopping Guide:

I can send you our **"Healthcare CRM Buyer's Checklist"** that covers:

1. ✅ **20 must-have features** to ask every vendor about
2. ✅ **Hidden cost checklist** (what to watch out for in contracts)
3. ✅ **5 questions to ask during demos** (the ones vendors hate!)
4. ✅ **Implementation red flags** to avoid

**No strings attached** — even if you don't choose us, this will help you make a smarter decision.

---

## While You're Evaluating:

### Can I Plant One Seed? 🌱

Most practices tell us they wish they'd asked these **3 questions** before choosing:

1. **"Can I talk to 3 current customers who've been using this for 1+ year?"**  
   *(Not just cherry-picked success stories)*

2. **"What's your average support response time, and can I see proof?"**  
   *(Anyone can claim great support)*

3. **"What happens to my data if I cancel? How do I export it?"**  
   *(Avoid vendor lock-in!)*

---

## My Offer:

**No pressure demo** — I'll show you what makes us different, answer your questions honestly (including our weaknesses!), and you can use it to compare against others.

**Sound fair?**

📅 **15 minutes this week?** You choose the time!`
            },

            // ==================== VALUE PROPOSITION ====================
            {
                category: 'product_question',
                scenario: 'Why choose us? - Unique value proposition',
                response: `Great question! Here's **exactly why** practices choose us over competitors:

## 🏆 Our Unique Advantages:

### 1️⃣ **Built FOR Healthcare, not adapted**
- Most CRMs are generic tools with "healthcare features" bolted on
- **We're 100% healthcare-focused** from day one
- HIPAA-first architecture, not an afterthought

### 2️⃣ **All-in-One  → No Franken-stack**
**Competitors make you use:**
- CRM + separate billing software
- + separate telehealth tool
- + separate patient portal
- + separate analytics platform

**We include everything:**  
✅ One login, one bill, one support number

### 3️⃣ **Speed to Value**
- **Them:** 6-12 weeks to go live  
- **Us:** 5-14 days fully operational

### 4️⃣ **Real Support** (not outsourced tier-1)
- 24/7 phone support answered by real techs in **< 2 minutes**
- We've literally answered support calls at 3am Christmas morning
- **97% first-call resolution rate**

### 5️⃣ **Pricing Transparency**
- No hidden fees
- No per-user charges
- No surprise price increases
- Month-to-month option (no forced contracts)

---

## The Bottom Line:

**We're not the cheapest** (there's always someone cheaper).  
**We're not the biggest** (Salesforce is bigger).

**We're the best at making healthcare practices successful.** Period.

---

## Proof:

- 📈 **Average practice sees ROI in 4-6 months**
- ⭐ **4.8/5 star rating** (400+ reviews)
- 🏆 **94% customer retention** (industry avg: 70%)

**Want to talk to a practice like yours?** I can set up a reference call today.`
            },
            {
                category: 'product_question',
                scenario: 'Success stories - Social proof / Case studies',
                response: `Let me share **3 real customer stories** from practices similar to yours:

---

## 📊 Case Study #1: Downtown Family Practice
**Practice Profile:** 5-provider primary care, 3,500 patients

### Before Us:
- ❌ 25% no-show rate
- ❌ $8,000/month in missed billing
- ❌ Staff working 10+ hours overtime weekly

### After 90 Days:
- ✅ **No-shows dropped to 8%** (automated reminders)
- ✅ **$12,000 increase in monthly collections** (billing accuracy)
- ✅ **Zero overtime** (workflow automation)

**ROI:** $4,200/month net gain (after our fees)

---

## 📊 Case Study #2: Westside Pediatrics
**Practice Profile:** Solo pediatrician, 1,200 patients

### Challenge:
Front desk spent 15 hours/week on appointment scheduling and confirmations

### Solution:
Online booking + automated reminders + patient portal

### Results (60 days):
- 🎯 **12 hours/week saved** on admin tasks
- 👨‍👩‍👧‍👦 **40% of appointments now self-booked** by parents
- 💰 **Added evening telehealth hours** (previous no capacity)
- 📈 **$3,500/month revenue increase** from new telehealth

---

## 📊 Case Study #3: Oak Orthopedics
**Practice Profile:** 3 orthopedic surgeons, 5,000 patients

### Problem:
Can't track surgical outcomes or patient recovery progress

### Our Impact:
- 📊 Custom outcome tracking dashboards
- 📱 Patient mobile app for recovery check-ins
- 🔬 Analytics on procedure success rates

### Business Impact:
- 💼 **Won 2 major insurance contracts** (data-driven outcomes proof)
- ⭐ **Increased referrals 30%** (outcomes transparency)
- 🏆 **Featured in medical journal** for data-driven care

---

## Want to Speak with Them?

I can connect you with:
- Dr. Chen (Family Practice) — Tue/Thu afternoons
- Dr. Williams (Pediatrics) — Friday mornings
- Dr. Martinez (Orthopedics) — Wednesday afternoons

**Which one would be most relevant to you?**`
            },

            // ==================== TRUST BUILDING ====================
            {
                category: 'objection',
                scenario: 'How do I know you\'ll still be around in 5 years?',
                response: `That's a **smart question** — you're investing in a long-term partnership, not just software.

## 🏢 Our Stability & Track Record:

### Financial Health:
✅ **Profitable since Year 2** (not burning VC money)  
✅ **Zero debt** — we're bootstrapped and sustainable  
✅ **120% year-over-year growth** (not shrinking!)  
✅ **$4.2M ARR** and growing

### Customer Proof:
✅ **250+ active healthcare practices**  
✅ **94% annual retention** (if we were bad, they'd leave!)  
✅ **Average customer tenure: 3.4 years** (and growing)

### Team:
✅ **35 full-time employees** (not contractors)  
✅ **Founders are ex-healthcare IT** (been in the trenches)  
✅ **Never laid off anyone** (we weather storms)

---

## 🛡️ Your Protection:

Even if something unexpected happened (which it won't!):

### 1️⃣ **Your Data is YOURS**
- Export anytime in **standard formats** (HL7, CSV, PDF)
- 30-day transition window guaranteed
- No hostage situations

### 2️⃣ **No Long-Term Lock-In**
- Month-to-month option available
- Even on annual contracts: reasonable exit terms

### 3️⃣ **Escrow Agreement** (Enterprise customers)
- Source code in escrow
- You can access it if we go dark

---

## Honest Answer:

**Will we be here in 50 years like Epic?** Maybe, maybe not.

**Will we be here supporting you in 5 years?** Absolutely. Here's why I'm confident:

1. We're **profitable and growing**
2. Our **customers love us** (high retention = sustainable)
3. We're **solving a real problem** (not a fad)

**The bigger risk?**  
Sticking with outdated systems that can't keep up with healthcare changes.

---

**Want to talk to our CFO directly?** Happy to arrange a call for enterprise deals where you want full financial transparency.`
            },
            {
                category: 'next_steps',
                scenario: 'Free trial / Pilot program offer',
                response: `I have a **no-risk proposition** for you:

## 🎯 2-Week Pilot Program (Zero Cost)

### Here's How It Works:

**Week 1: Setup & Training**
- We migrate a **sample of your data** (50-100 patients)
- Set up your workflows
- Train 1-2 key staff members
- Configure reports you actually need

**Week 2: Real-World Testing**
- Use it with **real patients**
- Book appointments
- Process billing
- Test telehealth (if applicable)
- Generate reports

---

## 📋 What You Get (FREE):

✅ Full system access (no feature restrictions)  
✅ Dedicated implementation specialist  
✅ Unlimited training sessions  
✅ 24/7 support access  
✅ No credit card required  
✅ **Zero obligation** to continue

### At End of 2 Weeks:

**Option A:** Love it → Sign up (with pilot discount)  
**Option B:** Not for you → Part as friends, keep the insights

---

## 🎁 Pilot Participant Bonus:

If you decide to move forward after the pilot:

- 💰 **First month free** (on top of regular pricing)
- 🎓 **Extended training package** (3 bonus sessions)
- 🚀 **Priority go-live support** (white-glove treatment)

---

## Why We Offer This:

We're **confident** you'll love it once you see it in action.

> *"I was skeptical until I saw our front desk actually using it with patients. Sold me in the first week!"* — Dr. James Wilson

---

## Next Step:

Let's schedule a **15-minute kickoff call** to start your pilot:

**Available This Week:**
- Tuesday 2-4pm
- Wednesday 10am-12pm
- Thursday 3-5pm
- Friday morning

**Which time slot works for you?** Let's get you set up! 🚀`
            },

            // ==================== COMPETITIVE POSITIONING ====================
            {
                category: 'product_question',
                scenario: 'How do you compare to [Competitor]?',
                response: `Great question! I respect [Competitor] — they're a solid company.

Let me give you an **honest comparison:**

## ⚖️ Us vs. [Competitor]:

### Where They're Strong:
- ✅ Larger brand recognition
- ✅ More enterprise customers
- ✅ Been around longer

### Where We're Strong:
- ✅ **Better support** (24/7 vs. their business hours)
- ✅ **Faster implementation** (2 weeks vs. their 8-12 weeks)
- ✅ **More affordable** ($499 vs. their $899/month starting)
- ✅ **All-in-one** (they charge extra for telehealth, analytics)
- ✅ **100% healthcare focus** (they serve multiple industries)

---

## 📊 Side-by-Side Feature Comparison:

| Feature | Us | [Competitor] |
|---------|----|--------------||
| **Price** | $499/mo | $899/mo |
| **Setup Time** | 5-14 days | 8-12 weeks |
| **Support** | 24/7 | Business hours |
| **Telehealth** | ✅ Included | ❌ $199/mo extra |
| **Mobile Apps** | ✅ Included | ✅ Included |
| **API Access** | Professional tier+ | Enterprise only |
| **Contract** | Month-to-month option | 12-month minimum |

---

## 🎯 The Real Difference:

**They're built for hospitals and large systems, then scaled down for practices.**  
**We're built for independent practices first.**

### What This Means for You:
- You're not an afterthought
- Features designed for your workflow
- Pricing that makes sense for your budget
- Support that understands practice challenges

---

## My Recommendation:

**Demo both!** Seriously.

Here's what previous customers who compared us say:

> *"[Competitor] felt like overkill for our 3-provider practice. HM Sales was a perfect fit."* — Dr. Amanda Thomas

> *"[Competitor] wanted a 2-year contract and 12-week implementation. We were live with HM Sales in 10 days."* — Robert Taylor, Practice Manager

---

## Let's Do This:

I'll send you our **detailed comparison sheet** (covers 5 major competitors).

Then let's schedule a **demo where you can ask me anything** — I'll be honest about where we shine and where we don't.

**Sound fair?** 🤝`
            },

            // ==================== CLOSING TECHNIQUES ====================
            {
                category: 'next_steps',
                scenario: 'Soft close - Assumptive next steps',
                response: `Based on everything we've discussed, it sounds like we're a **great fit** for what you need!

## 🎯 Here's What Happens Next:

### This Week:
✅ **I'll send you:**
   - Formal proposal with pricing
   - Implementation timeline
   - Contract (month-to-month option available)
   - Customer references you can call

### Next Week:
✅ **You decide:**
   - Review everything
   - Talk to references
   - Discuss with partners (if needed)

### Week 3 (If you're ready):
✅ **We kick off:**
   - Sign agreement
   - Schedule implementation
   - Assign your dedicated specialist

---

## ⏱️ Timeline Question:

**If everything looks good and references check out, when would you ideally want to be up and running?**

- Option A: **Start next month**
- Option B: **Start within 60 days**
- Option C: **Start in Q2**

*This helps me block the right implementation dates for you.*

---

## 💡 Insider Tip:

The practices that get the fastest ROI are the ones who:
1. ✅ Start at the **beginning of a month** (clean transition)
2. ✅ **Brief their team early** (reduces resistance)
3. ✅ **Pick a champion** on staff (makes training smoother)

Have you thought about who would be your internal champion for this?

---

## 🤝 My Commitment:

Whether you sign this month or need a few months to decide, I'm here to support you.

I'd rather have you be **100% confident** than rush into something.

**Questions I can answer right now?**`
            },
            {
                category: 'next_steps',
                scenario: 'Direct Ask - Hard close for hot leads',
                response: `[Name], I'm going to be direct with you because I respect your time:

## 🎯 Based on Our Conversation:

**You need:** [Specific solution to their pain point]  
**We have:** Exactly that, proven with [similar practice type]  
**Timeline:** You said you want this solved by [their deadline]

### The Math Makes Sense:
- You're losing **$[X]** monthly on [specific problem]
- Our cost: **$[Y]** monthly
- **Net benefit: $[X-Y]** monthly you're leaving on the table

---

## 📋 Here's What I'm Proposing:

**Let's move forward today.** Here's why:

### 1️⃣ **You're Ready**
You've done your homework:
- ✅ Talked to references
- ✅ Seen the demo
- ✅ Reviewed pricing
- ✅ Got partner/board buy-in

### 2️⃣ **Timing**
Starting now gets you live by **[specific date]**  
Every week you wait = $[X] more lost revenue

### 3️⃣ **Q1 Pricing** (Ends [Date])
If we start the paperwork this week:
- 40% off first 3 months
- Free setup ($1,500 value)
- Extended training

**Next week:** Back to regular pricing

---

## ✅ The Ask:

**Can I send you the contract today?**

It's our **standard agreement** — month-to-month, 30-day money-back guarantee.

**If you love it:** Keep using it, transform your practice  
**If you don't:** Cancel in 30 days, no questions asked

### What do you say — ready to get started? 🚀

---

## 🤔 If You're Hesitating:

**What's the one thing holding you back?**

Is it:
- A) Budget/pricing?
- B) Implementation timing?
- C) Need more internal buy-in?
- D) Something else?

Let's tackle it right now so you can make the best decision for your practice.`
            },
            {
                category: 'objection',
                scenario: 'I need to think about it / Let me get back to you',
                response: `Absolutely — this is a big decision, and you should take the time you need!

**Quick question though:**

## 🤔 When you say "think about it," does that mean:

**A)** You need more information from us?  
→ *Let's tackle that right now — what questions do you have?*

**B)** You need to discuss with partners/team?  
→ *I can join that meeting or send you an executive summary to share*

**C)** Budget/timing isn't right this month?  
→ *Let's talk about flexible payment terms or future timing*

**D)** You're comparing us to other vendors?  
→ *Smart! Here's our comparison guide to make that easier*

**E)** Something just doesn't feel right yet?  
→ *I'd rather know now so I can address it honestly*

---

## 💡 Here's Why I'm Asking:

In my experience, **"I need to think about it"** usually means one of three things:

### 1️⃣ **Missing Information**
There's a question we didn't answer or a concern we didn't address

### 2️⃣ **Not the Right Time**
Budget, politics, or timing just isn't right (totally fair!)

### 3️⃣ **Polite "No"**
You don't see the value, but you're being nice 😊

**Which one is it?** I promise I can handle honest feedback!

---

## 🎯 Can I Suggest This?

Instead of "I'll think about it," let's **schedule a follow-up call for next week**.

That way:
- ✅ You have time to process everything
- ✅ I can answer any new questions that come up
- ✅ We don't lose touch and momentum

**Does next Tuesday or Wednesday work for a 15-minute check-in?**

---

## 📊 Final Thought:

The **average practice waits 6-8 months** between "I need to think about it" and actually making a decision.

In that time, they lose an average of **$24,000** in preventable revenue leakage.

I'm not saying rush — but I am saying **don't let perfect be the enemy of good**.

**What would need to happen for you to feel confident moving forward?**`
            },

            // ==================== QUALIFICATION ====================
            {
                category: 'product_question',
                scenario: 'Budget qualification - Are they serious?',
                response: `Before we go too deep, I want to make sure we're in the **right ballpark budget-wise** so I don't waste your time.

## 💰 Pricing Context:

**Our solutions range from $499 to $1,500/month** depending on:
- Practice size (# of providers)
- Features needed
- Support level

### For context:
- **Solo practitioner:** Typically $499-699/month
- **Small group (2-10):** Typically $899-1,200/month
- **Large practice/hospital:** Custom (usually $1,500+/month)

---

## 🎯 The Question:

**Is that general range something you've budgeted for, or is that higher than what you were thinking?**

---

## 📊 ROI Perspective:

Most practices see this as an **investment**, not an expense:

### Typical Monthly Returns:
- 💰 **$2,000-5,000** in recovered revenue (better billing)
- ⏱️ **15-20 hours** staff time saved
- 📉 **20-30% reduction** in no-shows

**Net result:** Usually **pays for itself in 60-90 days**.

---

## 🤝 If Budget Is Tight:

### We Have Options:
1. **Start smaller** (Starter plan, upgrade later)
2. **Flexible payment terms** (quarterly vs monthly billing)
3. **Financing** (for larger implementations)
4. **Phase implementation** (spread cost over time)

---

## ❓ The Important Part:

I need to know honestly:

**A)** Budget isn't an issue → *Great! Let's focus on fit*  
**B)** Budget is tight but we can make it work → *Let's get creative*  
**C)** Way outside budget → *Let's reconnect when timing is better*

**Which bucket are you in?** 

*I promise I won't judge — I'd rather know now than waste both our time!*`
            }
        ];

        // Insert all conversion-focused responses
        for (const response of conversionResponses) {
            await pool.query(
                `INSERT INTO response_library (category, scenario, response_text, created_by)
                 VALUES ($1, $2, $3, $4)`,
                [response.category, response.scenario, response.response, salesPersonId]
            );
        }

        console.log(`✅ Successfully added ${conversionResponses.length} conversion-focused responses!`);
        console.log('\n🎯 Breakdown:');
        console.log(`   - Initial Contact/Next Steps: ${conversionResponses.filter(r => r.category === 'next_steps').length}`);
        console.log(`   - Objection Handling: ${conversionResponses.filter(r => r.category === 'objection').length}`);
        console.log(`   - Product Questions: ${conversionResponses.filter(r => r.category === 'product_question').length}\n`);

        console.log('🔥 These responses focus on:');
        console.log('   ✅ Cold calling and initial outreach');
        console.log('   ✅ Discovery and qualification');
        console.log('   ✅ Creating urgency and FOMO');
        console.log('   ✅ Social proof and credibility');
        console.log('   ✅ Trial/pilot offers');
        console.log('   ✅ Competitive positioning');
        console.log('   ✅ Closing techniques\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error adding conversion responses:', error);
        process.exit(1);
    }
}

addConversionResponses();
