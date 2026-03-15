"""
GTU Demo Data Seeder
====================
Run this script to populate MongoDB with real GTU data.
Usage: python -m backend.seed_gtu_data
"""

import asyncio
import os
import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGODB_URI)
db = client["talk2campus"]


# ────────────────────────────────────────────────────────────────
# GTU FAQs — sourced from gtu.ac.in content
# ────────────────────────────────────────────────────────────────
GTU_FAQS = [
    # Admissions
    {
        "question": "GTU mein admission kaise hota hai? / How to take admission in GTU?",
        "answer": (
            "GTU mein admission process step-by-step hai:\n\n"
            "**B.Tech / Diploma ke liye:**\n"
            "1. GUJCET ya JEE Main exam dena hoga\n"
            "2. ACPC (Admission Committee for Professional Courses) ke portal par register karo: acpc.gujarat.gov.in\n"
            "3. Merit list ke hisaab se college aur branch choose karo\n"
            "4. Documents verify karo aur fees bhar do\n\n"
            "**MBA ke liye:**\n"
            "1. CMAT / GMAT / ATMA score required hai\n"
            "2. GTU MBA entrance exam bhi accept hota hai\n"
            "3. ACPC portal se application fill karo\n\n"
            "**MCA ke liye:**\n"
            "1. Graduation mein Mathematics subject hona zaroori hai\n"
            "2. ACPC MCA entrance exam qualify karo\n\n"
            "Admission helpline: 1800-233-5023 (toll-free)"
        ),
        "category": "Admissions"
    },
    {
        "question": "GTU admission ke liye GUJCET passing marks kya hain?",
        "answer": (
            "GUJCET exam Gujarat nagar yojana ke anusaar conduct hota hai:\n\n"
            "- **General Category:** Minimum 40% marks in GUJCET\n"
            "- **SC/ST/OBC Category:** Minimum 30% marks\n"
            "- **EWS Category:** 40% with income certificate\n\n"
            "Lekin practical mein **cutoff zyada hoti hai** — popular branches jaise CS/IT ke liye "
            "90+ percentile bhi lag sakta hai top colleges mein.\n\n"
            "GUJCET exam mein Physics, Chemistry, Mathematics ke 120 questions hote hain (40 + 40 + 40). "
            "Har sahi jawab pe 1 mark milta hai, negative marking nahi hoti."
        ),
        "category": "Admissions"
    },
    {
        "question": "GTU mein lateral entry admission kya hota hai?",
        "answer": (
            "**Lateral Entry (LE)** se aap directly 2nd year / 3rd semester mein admission le sakte ho.\n\n"
            "**Eligibility:**\n"
            "- Diploma holders (any engineering branch): B.Tech 2nd year mein\n"
            "- B.Sc. graduates (PCM subjects): B.Tech 2nd year mein\n"
            "- Seats: Har college mein approximately 10-15% seats LE ke liye reserved hain\n\n"
            "**Process:**\n"
            "1. ACPC Lateral Entry portal par apply karo\n"
            "2. Merit list based on diploma/B.Sc. marks banti hai\n"
            "3. No entrance exam required — directly marks basis pe admission\n\n"
            "Yeh ek bahut achha option hai agar aapne pehle 3-year diploma kiya hai!"
        ),
        "category": "Admissions"
    },
    # Fees
    {
        "question": "GTU B.Tech ki fees kitni hoti hai?",
        "answer": (
            "GTU affiliated colleges mein fees alag-alag hoti hai college type ke hisaab se:\n\n"
            "| College Type | Annual Fees (Approx.) |\n"
            "|---|---|\n"
            "| Government Colleges (like LDCE, BVM) | ₹25,000 – ₹35,000/yr |\n"
            "| Grant-in-Aid Colleges | ₹40,000 – ₹65,000/yr |\n"
            "| Self-Financed Colleges | ₹80,000 – ₹1.5 lakh/yr |\n"
            "| Autonomous (like Nirma, DAIICT) | ₹1.5 lakh – ₹3 lakh/yr |\n\n"
            "**Scholarship Options:**\n"
            "- SC/ST/OBC students: Full fee waiver (State Government)\n"
            "- EWS students: Up to ₹2 lakh/yr scholarship\n"
            "- Merit scholarship: Top 10 rank holders ko ₹10,000-25,000/yr\n\n"
            "Fees ACPC website par officially listed hoti hain. Total 4 years ki fees ₹1 – ₹6 lakh tak ho sakti hai."
        ),
        "category": "Fees"
    },
    {
        "question": "GTU mein MBA ki fees kya hai?",
        "answer": (
            "GTU affiliated MBA colleges mein fees structure:\n\n"
            "| College | Approx. Total Fees (2 Years) |\n"
            "|---|---|\n"
            "| Government MBA Colleges | ₹30,000 – ₹50,000 |\n"
            "| Grant-in-Aid MBA Colleges | ₹60,000 – ₹80,000 |\n"
            "| Self-Financed MBA Colleges | ₹1.5 lakh – ₹4 lakh |\n\n"
            "**Specializations available:**\n"
            "Finance, Marketing, HR, IT, Operations, International Business\n\n"
            "**MBA Scholarships:**\n"
            "- SC/ST candidates: State government ki full scholarship\n"
            "- Private college scholarships bhi milti hain merit basis pe\n\n"
            "GTU MBA 4 semesters (2 years) ka hota hai."
        ),
        "category": "Fees"
    },
    {
        "question": "Kya GTU fees online pay ho sakti hai?",
        "answer": (
            "Haan! GTU aur affiliated colleges mein online payment available hai. 💳\n\n"
            "**Online Payment Methods:**\n"
            "- GTU Student Portal: students.gtu.ac.in\n"
            "- ACPC Portal: acpc.gujarat.gov.in (admission fees)\n"
            "- Payment methods: Net banking, UPI, Debit/Credit card, IMPS\n\n"
            "**Step-by-step:**\n"
            "1. students.gtu.ac.in par apni enrollment number se login karo\n"
            "2. 'Fee Payment' section dhundo\n"
            "3. Semester select karo aur payment karo\n"
            "4. Receipt download kar lo\n\n"
            "Late fees se bachne ke liye deadline se pehle pay karo!"
        ),
        "category": "Fees"
    },
    # Courses
    {
        "question": "GTU mein kaunse courses available hain?",
        "answer": (
            "Gujarat Technological University mein bahut saare programs available hain:\n\n"
            "**Undergraduate Programs (UG):**\n"
            "- B.Tech (Bachelor of Technology) — 4 years\n"
            "- B.Pharm (Bachelor of Pharmacy) — 4 years\n"
            "- B.Arch (Bachelor of Architecture) — 5 years\n"
            "- BCA (Bachelor of Computer Applications) — 3 years\n"
            "- B.Design — 4 years\n\n"
            "**Postgraduate Programs (PG):**\n"
            "- M.Tech (Master of Technology) — 2 years\n"
            "- MBA (Master of Business Administration) — 2 years\n"
            "- MCA (Master of Computer Applications) — 2 years\n"
            "- M.Pharm — 2 years\n"
            "- M.Arch — 2 years\n\n"
            "**Diploma Programs:**\n"
            "- Engineering Diploma — 3 years (many branches)\n\n"
            "**PhD Programs:**\n"
            "- Research programs in all engineering disciplines\n\n"
            "GTU ke paas **400+ affiliated colleges** hain Gujarat mein!"
        ),
        "category": "Courses"
    },
    {
        "question": "GTU B.Tech mein kaunsi branches available hain?",
        "answer": (
            "GTU B.Tech mein ye popular engineering branches available hain:\n\n"
            "**Core Engineering:**\n"
            "- Computer Engineering (CE) / Computer Science (CS)\n"
            "- Information Technology (IT)\n"
            "- Electronics & Communication Engineering (EC)\n"
            "- Electrical Engineering (EE)\n"
            "- Mechanical Engineering (ME)\n"
            "- Civil Engineering (CE)\n"
            "- Chemical Engineering\n\n"
            "**Emerging / Specialized Branches:**\n"
            "- Artificial Intelligence & Machine Learning (AI/ML)\n"
            "- Data Science\n"
            "- Cyber Security\n"
            "- Robotics & Automation\n"
            "- Biomedical Engineering\n"
            "- Environmental Engineering\n"
            "- Automobile Engineering\n\n"
            "**Most demanded branches:** Computer Engineering aur AI/ML ko sabse zyada preference milti hai placements ke liye. 🚀"
        ),
        "category": "Courses"
    },
    # Hostel
    {
        "question": "GTU affiliated colleges mein hostel facility hai?",
        "answer": (
            "Haan, GTU ke most colleges mein hostel facility available hai! 🏠\n\n"
            "**Hostel Types:**\n"
            "- Boys Hostel (separate block)\n"
            "- Girls Hostel (separate block with extra security)\n\n"
            "**Hostel Facilities (common in most GTU colleges):**\n"
            "- Furnished rooms (single/double/triple sharing)\n"
            "- 24/7 Wi-Fi internet\n"
            "- Mess/Canteen with vegetarian food (Gujarati thali + North Indian options)\n"
            "- Laundry facility\n"
            "- Indoor games room\n"
            "- CCTV security\n"
            "- Generator backup\n"
            "- Warden & medical facility\n\n"
            "**Hostel Fees (average):**\n"
            "- Government colleges: ₹15,000 – ₹25,000/yr\n"
            "- Private colleges: ₹40,000 – ₹80,000/yr\n\n"
            "Hostel allotment first-come-first-serve basis pe hoti hai, isliye early apply karo!"
        ),
        "category": "Hostel"
    },
    # Placements
    {
        "question": "GTU ke colleges mein placements kaisi hain?",
        "answer": (
            "GTU affiliated colleges ka placement record overall kaafi achha hai!\n\n"
            "**Top Recruiting Companies (GTU Colleges mein aane wali):**\n"
            "- TCS, Infosys, Wipro, HCL, Cognizant\n"
            "- L&T Technology Services, ISRO, DRDO\n"
            "- Amazon, Google (top autonomous colleges jaise Nirma, DAIICT)\n"
            "- Torrent Group, Adani Group, Reliance Industries\n"
            "- Zydus, Sun Pharma (Pharmacy colleges)\n\n"
            "**Average Placement Stats (GTU affiliated top colleges):**\n"
            "| Program | Average Package | Highest Package |\n"
            "|---|---|---|\n"
            "| B.Tech (CS/IT) | ₹5-8 LPA | ₹20-40 LPA |\n"
            "| B.Tech (Core branches) | ₹3.5-6 LPA | ₹12-18 LPA |\n"
            "| MBA | ₹4-7 LPA | ₹15 LPA |\n"
            "| MCA | ₹4-7 LPA | ₹18 LPA |\n\n"
            "*LPA = Lakhs Per Annum*\n\n"
            "**Top performing GTU colleges for placements:**\n"
            "DAIICT, Nirma University, LDCE, BVM Engineering, GCET Vallabh Vidyanagar"
        ),
        "category": "Placements"
    },
    {
        "question": "GTU mein internship kaise milti hai?",
        "answer": (
            "GTU internship ke baare mein important information:\n\n"
            "**GTU Mandatory Internship Policy:**\n"
            "- B.Tech 3rd year (5th-6th semester) ke baad summer internship compulsory hai\n"
            "- Duration: Minimum 4-6 weeks\n"
            "- Industrial Training Certificate submit karni hoti hai\n\n"
            "**Internship kahan milegi?**\n"
            "- College Training & Placement Cell (T&P) notifications check karo\n"
            "- GTU Innovation Council (GTUIC) ke through startups/companies\n"
            "- Internshala, LinkedIn, Naukri portal par apply karo\n"
            "- Local industries: GIDC (Gujarat Industrial Development Corporation) zones\n\n"
            "**GTU Innovation Council:**\n"
            "GTU ka ek special innovation wing hai jo students ko startups, hackathons, "
            "aur research internships connect karta hai. Website: gtuinnovationcouncil.ac.in\n\n"
            "**Tip:** 2nd year se hi networking shuru karo aur LinkedIn profile banao! 💼"
        ),
        "category": "Placements"
    },
    # Exams
    {
        "question": "GTU exam pattern kya hai? Semester system kaise kaam karta hai?",
        "answer": (
            "GTU Choice Based Credit System (CBCS) follow karta hai:\n\n"
            "**Semester System:**\n"
            "- B.Tech: 8 semesters (4 years × 2 semesters)\n"
            "- MBA: 4 semesters (2 years)\n"
            "- MCA: 4 semesters\n\n"
            "**Exam Pattern (B.Tech):**\n"
            "- Internal Assessment (Theory): 40 marks (internal exams, assignments, attendance)\n"
            "- External Exam (University): 60 marks (end semester exam)\n"
            "- Total: 100 marks per subject\n\n"
            "**Practical/Lab:**\n"
            "- Internal: 30 marks\n"
            "- External/Viva: 20 marks\n\n"
            "**Grading System:**\n"
            "| Marks | Grade | Grade Point |\n"
            "|---|---|---|\n"
            "| 91-100 | O (Outstanding) | 10 |\n"
            "| 81-90 | A+ (Excellent) | 9 |\n"
            "| 71-80 | A (Very Good) | 8 |\n"
            "| 61-70 | B+ (Good) | 7 |\n"
            "| 51-60 | B (Above Average) | 6 |\n"
            "| 41-50 | C (Average) | 5 |\n"
            "| <40 | F (Fail) | 0 |\n\n"
            "CGPA 8 se upar rakhne ki koshish karo placements ke liye! 📚"
        ),
        "category": "Exams"
    },
    {
        "question": "GTU backlogs clear karne ka process kya hai?",
        "answer": (
            "GTU mein backlog (ATKT) clear karne ka process:\n\n"
            "**ATKT Rules:**\n"
            "- Ek semester mein maximum 4 subjects mein fail hone pe next semester mein promote hota hai\n"
            "- 5 ya zyada subjects mein fail hone pe same semester repeat karna pad sakta hai\n\n"
            "**Backlog Exams:**\n"
            "- Regular semester exams ke saath hi backlog exams bhi hote hain\n"
            "- GTU remedial exams bhi conduct karta hai\n"
            "- Online form fill karna hota hai GTU portal par\n\n"
            "**Important:**\n"
            "- Backlog graduation ke time tak clear hona chahiye\n"
            "- Zyada backlogs se placement eligibility affect hoti hai (most companies 60%+ marks maangti hain)\n\n"
            "**Help ke liye:**\n"
            "- GTU Student Grievance Portal: grievance.gtu.ac.in\n"
            "- College exam department se contact karo"
        ),
        "category": "Exams"
    },
    # Scholarship
    {
        "question": "GTU students ke liye kaunsi scholarships available hain?",
        "answer": (
            "GTU students ke liye kaafi saari scholarships available hain! 🎓💰\n\n"
            "**Government Scholarships:**\n"
            "1. **Digital Gujarat Scholarship** — SC/ST/OBC/EWS students ke liye, full/partial fee waiver\n"
            "   Website: digitalgujarat.gov.in/Scholar\n"
            "2. **National Scholarship Portal (NSP)** — Central government ki scholarships\n"
            "   Website: scholarships.gov.in\n"
            "3. **Post Matric Scholarship** — SC/ST students ke liye state government scheme\n\n"
            "**GTU Internal Scholarships:**\n"
            "- Merit Scholarship: University topper students ke liye\n"
            "- Innovation Award: Research/startup achievements ke liye\n\n"
            "**Corporate Scholarships:**\n"
            "- HDFC Scholarship, Tata Scholarship, Reliance Foundation Scholarship\n"
            "- Various company CSR scholarships (check each company's website)\n\n"
            "**Eligibility (General):**\n"
            "- Family income: Generally < ₹2.5 lakh/yr\n"
            "- Academic performance: 60-70%+ marks\n\n"
            "Deadline se pehle apply karo — scholarships limited hoti hain!"
        ),
        "category": "Scholarship"
    },
    # Contact
    {
        "question": "GTU ka contact number aur address kya hai?",
        "answer": (
            "**Gujarat Technological University — Official Contact Details:**\n\n"
            "📍 **Address:**\n"
            "Nr. Vishwakarma Government Engineering College,\n"
            "Nr. Visat Three Roads, Visat - Gandhinagar Highway,\n"
            "Chandkheda, Ahmedabad – 382 424, Gujarat, India\n\n"
            "📞 **Phone:**\n"
            "- Main Office: +91-79-23267500\n"
            "- Admission Helpline: 1800-233-5023 (Toll-Free)\n\n"
            "📧 **Email:**\n"
            "- General: registrar@gtu.ac.in\n"
            "- Admissions: admission@gtu.ac.in\n"
            "- Exams: exam@gtu.ac.in\n\n"
            "🌐 **Website:** www.gtu.ac.in\n\n"
            "⏰ **Office Hours:** Monday – Saturday, 10:30 AM – 6:00 PM\n\n"
            "**Student Portal:** students.gtu.ac.in — result, enrollment, fee payment sab yahan hota hai"
        ),
        "category": "Contact"
    },
]

# ────────────────────────────────────────────────────────────────
# GTU Admissions Data
# ────────────────────────────────────────────────────────────────
GTU_ADMISSIONS = [
    {
        "course_name": "B.Tech — Computer Engineering / CS / AI-ML",
        "description": (
            "4-year undergraduate engineering program. Covers data structures, "
            "algorithms, operating systems, databases, machine learning, web development, "
            "cloud computing & cybersecurity. Most popular and highest-placed branch at GTU."
        ),
        "fees": "Government colleges: ₹25,000-35,000/yr | Private: ₹80,000-1.5L/yr",
        "deadline": "ACPC Round 1: June-July | Round 2: July-August (dates vary by year)",
        "available_seats": 60,
    },
    {
        "course_name": "B.Tech — Electronics & Communication Engineering (EC)",
        "description": (
            "4-year program covering analog/digital electronics, signal processing, "
            "embedded systems, VLSI design, IoT & wireless communication. "
            "Great placement in telecom, semiconductor, and defense sectors."
        ),
        "fees": "Government colleges: ₹25,000-35,000/yr | Private: ₹70,000-1.2L/yr",
        "deadline": "ACPC Counseling: June-August (depends on GUJCET/JEE results)",
        "available_seats": 60,
    },
    {
        "course_name": "B.Tech — Mechanical Engineering",
        "description": (
            "4-year core engineering program in thermodynamics, fluid mechanics, "
            "manufacturing processes, CAD/CAM, robotics & automation. "
            "Good placements in L&T, Adani, automotive & manufacturing industries."
        ),
        "fees": "Government colleges: ₹25,000-35,000/yr | Private: ₹65,000-1.1L/yr",
        "deadline": "ACPC Round 1: June-July | Spot Round: August",
        "available_seats": 60,
    },
    {
        "course_name": "B.Tech — Civil Engineering",
        "description": (
            "4-year program in structural engineering, construction management, "
            "geotechnical engineering, transportation, and environmental engineering. "
            "High demand in government (PWD, GIPCL) and private construction sector."
        ),
        "fees": "Government colleges: ₹25,000-35,000/yr | Private: ₹60,000-1L/yr",
        "deadline": "ACPC Counseling: June-August",
        "available_seats": 60,
    },
    {
        "course_name": "MBA — Master of Business Administration",
        "description": (
            "2-year full-time program with specializations in Finance, Marketing, HR, "
            "IT Management, Operations & International Business. GTU MBA is recognized "
            "across Gujarat industries. Admission via CMAT/GMAT/ATMA scores."
        ),
        "fees": "Government Colleges: ₹15,000-25,000/yr | Private: ₹75,000-2L/yr",
        "deadline": "ACPC MBA Counseling: July-August (post CMAT results)",
        "available_seats": 60,
    },
    {
        "course_name": "MCA — Master of Computer Applications",
        "description": (
            "2-year PG program (after 2023 semester revision). Covers advanced programming, "
            "data science, cloud computing, software engineering & cybersecurity. "
            "Strong placements in IT companies. Requires graduation with Mathematics."
        ),
        "fees": "Government Colleges: ₹15,000-20,000/yr | Private: ₹50,000-1L/yr",
        "deadline": "ACPC MCA Counseling: July-August",
        "available_seats": 30,
    },
    {
        "course_name": "M.Tech — Masters in Technology (Various Specializations)",
        "description": (
            "2-year PG engineering program with specializations like Computer Systems, "
            "VLSI, Structural Engineering, Thermal Engineering, Power Systems etc. "
            "For GATE qualified candidates — scholarship of ₹12,400/month available!"
        ),
        "fees": "₹10,000-25,000/yr (GATE scholars get stipend) | Private: ₹50,000-80,000/yr",
        "deadline": "GTU M.Tech admission form: April-June | CCMT/ACPC: July",
        "available_seats": 18,
    },
    {
        "course_name": "Diploma in Engineering (Polytechnic)",
        "description": (
            "3-year diploma program available in 15+ engineering branches. "
            "Offered through GTU affiliated Polytechnic Institutes. "
            "After diploma, direct 2nd year B.Tech lateral entry possible!"
        ),
        "fees": "Government Polytechnics: ₹5,000-15,000/yr | Private: ₹30,000-60,000/yr",
        "deadline": "ACPC Diploma Counseling: June-July",
        "available_seats": 60,
    },
    {
        "course_name": "B.Pharm — Bachelor of Pharmacy",
        "description": (
            "4-year pharmacy program covering pharmaceutical chemistry, "
            "pharmacology, clinical pharmacy & drug regulatory affairs. "
            "Great career in pharma companies like Sun Pharma, Cipla, Zydus (all in Gujarat)."
        ),
        "fees": "₹30,000-80,000/yr depending on college",
        "deadline": "ACPC B.Pharm Counseling: July-August",
        "available_seats": 60,
    },
]

# ────────────────────────────────────────────────────────────────
# GTU Knowledge Base — Institutional Info
# ────────────────────────────────────────────────────────────────
GTU_KNOWLEDGE = [
    {
        "title": "GTU Overview — Gujarat Technological University",
        "content": (
            "Gujarat Technological University (GTU) ek public state university hai jo "
            "Ahmedabad, Gujarat mein established hui 2007 mein. GTU Gujarat ki sabse badi "
            "technical university hai 400+ affiliated colleges ke saath, "
            "jinmein engineering, pharmacy, MBA, MCA, architecture aur design programs offer hote hain.\n\n"
            "Key Facts:\n"
            "- Established: 2007 by Gujarat State Government\n"
            "- Location: Chandkheda, Ahmedabad (Head Office)\n"
            "- Type: State Public University (deemed at par with NIT level in Gujarat)\n"
            "- Affiliated Colleges: 400+ across Gujarat\n"
            "- Total Students: 5+ lakh enrolled annually\n"
            "- NAAC Grade: A (Accredited)\n"
            "- Programs: B.Tech, M.Tech, MBA, MCA, B.Pharm, M.Pharm, Diploma, B.Arch, PhD\n"
            "- Vice Chancellor: Prof. (Dr.) Rajul Gajjar (as of 2024)\n"
            "- Website: www.gtu.ac.in | Student Portal: students.gtu.ac.in\n\n"
            "GTU GUJCET entrance exam ke basis par B.Tech admission karta hai. "
            "JEE Main scores bhi accept kiye jaate hain. "
            "Admissions ACPC (Admission Committee for Professional Courses) ke through hoti hain."
        )
    },
    {
        "title": "GTU Top Affiliated Colleges in Gujarat",
        "content": (
            "GTU ke kuch best affiliated colleges, placement aur reputation ke hisaab se:\n\n"
            "**Tier 1 — Autonomous/Top Government:**\n"
            "1. DAIICT (Dhirubhai Ambani Institute) — Gandhinagar (Autonomous)\n"
            "2. LDCE (L.D. College of Engineering) — Ahmedabad (Government)\n"
            "3. BVM Engineering College — Vallabh Vidyanagar (Grant-in-Aid)\n"
            "4. GCET — Vallabh Vidyanagar\n"
            "5. Nirma University — Ahmedabad (Private, very reputed)\n\n"
            "**Tier 2 — Good Private Colleges:**\n"
            "6. Charotar University (CHARUSAT) — Changa\n"
            "7. Silver Oak College of Engineering — Ahmedabad\n"
            "8. VGEC (Vishwakarma Govt. Engineering College) — Ahmedabad\n"
            "9. Parul University — Vadodara\n"
            "10. Indus University — Ahmedabad\n\n"
            "Har college ki individual ranking aur placement data NIRF ranking website par "
            "check kar sakte ho: nirfindia.org"
        )
    },
    {
        "title": "GTU Student Portal aur Online Services",
        "content": (
            "GTU ke students ke liye important online portals:\n\n"
            "1. **GTU Student Portal:** students.gtu.ac.in\n"
            "   - Semester results check\n"
            "   - Enrollment certificate download\n"
            "   - Exam form fill\n"
            "   - Fee payment\n"
            "   - Marksheet download\n\n"
            "2. **GTU Main Website:** www.gtu.ac.in\n"
            "   - Syllabus & question papers\n"
            "   - Notifications & circulars\n"
            "   - Exam schedule\n\n"
            "3. **ACPC Portal:** acpc.gujarat.gov.in\n"
            "   - Admission process\n"
            "   - College & branch preference\n"
            "   - Merit list\n\n"
            "4. **GTU Innovation Council:** gtuinnovationcouncil.ac.in\n"
            "   - Startups, hackathons, internships\n\n"
            "5. **Digital Gujarat:** digitalgujarat.gov.in\n"
            "   - Scholarships online apply\n"
            "   - Government services"
        )
    },
    {
        "title": "GTU Campus Facilities aur Infrastructure",
        "content": (
            "GTU Head Campus (Chandkheda, Ahmedabad) facilities:\n\n"
            "**Academic Facilities:**\n"
            "- State-of-the-art labs (Computer, Electronics, Mechanical)\n"
            "- Central Library with 50,000+ books, e-journal access\n"
            "- Seminar halls and conference rooms\n"
            "- Research centers\n\n"
            "**Student Life:**\n"
            "- Sports complex (cricket ground, basketball, football, badminton)\n"
            "- NCC, NSS activities available\n"
            "- Cultural events: Technothon (GTU's technical fest)\n"
            "- Students Union & technical clubs\n\n"
            "**GTU Innovation Council (GTUIC):**\n"
            "- Startup incubation center\n"
            "- Hackathon space\n"
            "- Maker's Lab / Fablab\n"
            "- IPR (patent) assistance for student innovations\n\n"
            "Most affiliated colleges bhi apni facilities maintain karti hain — "
            "individual college websites check karo detailed info ke liye."
        )
    },
    {
        "title": "GTU Exam Schedule aur Academic Calendar",
        "content": (
            "GTU academic calendar generally:\n\n"
            "**Semester Schedule:**\n"
            "- Odd Semester (1st/3rd/5th/7th): July – November\n"
            "- Even Semester (2nd/4th/6th/8th): January – May\n\n"
            "**Exam Dates (Approximate):**\n"
            "- Odd Semester Exams: November – December\n"
            "- Even Semester Exams: May – June\n"
            "- Remedial/Backlog Exams: February & July\n\n"
            "**Results:**\n"
            "- Results usually 4-6 weeks after last exam\n"
            "- Available on: students.gtu.ac.in\n\n"
            "**Important Dates (Annual):**\n"
            "- GUJCET Exam: Typically April\n"
            "- ACPC Counseling starts: June-July\n"
            "- College starts new academic year: August 1st (approx)\n\n"
            "Exact dates ke liye always gtu.ac.in par latest notification check karo "
            "kyunki dates year-to-year change hoti hain."
        )
    },
    {
        "title": "GTU PhD Program aur Research Opportunities",
        "content": (
            "GTU research aur PhD programs ke baare mein:\n\n"
            "**PhD Program:**\n"
            "- Engineering, Technology, Pharmacy, Management, Architecture — "
            "sab fields mein PhD offer hoti hai\n"
            "- Duration: Minimum 3 years (full-time) / 4 years (part-time)\n"
            "- Eligibility: Relevant M.Tech/M.Sc/MBA with 55% marks\n"
            "- Entrance: GTU PhD entrance test (every year January)\n\n"
            "**Scholarship for PhD:**\n"
            "- GATE/NET qualified: ₹31,000/month (JRF) + HRA\n"
            "- Non-GATE: ₹8,000-15,000/month (varies by institution)\n\n"
            "**Research Centers at GTU:**\n"
            "- Center for Advanced Research in Engineering (CARE)\n"
            "- GTU-IIT collaboration research programs\n"
            "- Industry-sponsored research projects\n\n"
            "PhD ke baad IIT faculty, research labs (ISRO, DRDO), "
            "ya industry research jobs milti hain. 🔬"
        )
    },
    {
        "title": "GUJCET Exam — Complete Information",
        "content": (
            "GUJCET (Gujarat Common Entrance Test) B.Tech admission ka main gateway hai Gujarat mein.\n\n"
            "**About GUJCET:**\n"
            "- Conducted by: GSEB (Gujarat Secondary and Higher Secondary Education Board)\n"
            "- For: B.Tech, B.Pharm, Pharm.D admissions in Gujarat\n"
            "- Language: Gujarati / English\n\n"
            "**Exam Pattern:**\n"
            "- Physics: 40 questions (40 marks)\n"
            "- Chemistry: 40 questions (40 marks)\n"
            "- Mathematics / Biology: 40 questions (40 marks)\n"
            "- Total: 120 marks, 3 hours\n"
            "- No negative marking!\n\n"
            "**Eligibility:**\n"
            "- 12th standard passed with PCM (for Engineering) or PCB (for Pharmacy)\n"
            "- Minimum 45% in 12th (40% for reserved categories)\n\n"
            "**Important:**\n"
            "- JEE Main score bhi accepted hai (B.Tech ke liye)\n"
            "- 60% weightage GUJCET + 40% weightage 12th marks (for merit)\n"
            "- Exam typically held in April-May\n"
            "- Apply at: gujcet.gseb.org"
        )
    },
    {
        "title": "GTU Placement Statistics aur Career Services",
        "content": (
            "GTU aur affiliated colleges ka career ecosystem:\n\n"
            "**GTU Placement Cell:**\n"
            "- Dedicated Training & Placement (T&P) cell har affiliated college mein hota hai\n"
            "- Companies directly college campus par aati hain recruitment ke liye\n"
            "- Pre-placement training: Communication skills, aptitude, technical interviews\n\n"
            "**Overall Placement Rate (Top GTU Colleges):**\n"
            "- Computer/IT branches: 85-95% placement\n"
            "- Core Engineering: 60-80% placement\n"
            "- MBA: 75-90% placement\n\n"
            "**Top Recruiting Sectors:**\n"
            "- IT/Software: TCS, Infosys, Wipro, Persistent, Mphasis\n"
            "- Core Engineering: L&T, Adani, Torrent Power, GETCO\n"
            "- Pharma: Sun Pharma, Cipla, Zydus, Intas Bio\n"
            "- Government: ONGC, GPCB, PWD, GPSC\n"
            "- Startups: Many GTU students join/start Gujarat tech startups\n\n"
            "**Average Packages (2023-24):**\n"
            "- CS/IT (top colleges): ₹6-12 LPA average, ₹40+ LPA highest\n"
            "- Mechanical/Civil: ₹3.5-6 LPA average\n"
            "- MBA: ₹5-8 LPA average\n\n"
            "Placement data college-specific hota hai. Individual college T&P cell se contact karo!"
        )
    },
]


# ────────────────────────────────────────────────────────────────
# SEEDER FUNCTION
# ────────────────────────────────────────────────────────────────
async def seed_data():
    print("=" * 60)
    print("GTU Demo Data Seeder - Talk2Campus")
    print("=" * 60)

    now = datetime.datetime.now()

    # FAQs
    print(f"\n[FAQs] Seeding {len(GTU_FAQS)} FAQs...")
    faq_inserted = 0
    for faq in GTU_FAQS:
        existing = await db.faqs.find_one({"question": faq["question"]})
        if not existing:
            await db.faqs.insert_one({**faq, "updated_at": now})
            faq_inserted += 1
    print(f"   OK: Inserted {faq_inserted} new FAQs (skipped {len(GTU_FAQS) - faq_inserted} duplicates)")

    # Admissions
    print(f"\n[Admissions] Seeding {len(GTU_ADMISSIONS)} Admission entries...")
    adm_inserted = 0
    for adm in GTU_ADMISSIONS:
        existing = await db.admissions.find_one({"course_name": adm["course_name"]})
        if not existing:
            await db.admissions.insert_one({**adm, "updated_at": now})
            adm_inserted += 1
    print(f"   OK: Inserted {adm_inserted} new Admission entries (skipped {len(GTU_ADMISSIONS) - adm_inserted} duplicates)")

    # Knowledge Base
    print(f"\n[Knowledge] Seeding {len(GTU_KNOWLEDGE)} Knowledge Base entries...")
    kb_inserted = 0
    for kb in GTU_KNOWLEDGE:
        existing = await db.knowledge_base.find_one({"title": kb["title"]})
        if not existing:
            await db.knowledge_base.insert_one({**kb, "updated_at": now})
            kb_inserted += 1
    print(f"   OK: Inserted {kb_inserted} new KB entries (skipped {len(GTU_KNOWLEDGE) - kb_inserted} duplicates)")

    print("\n" + "=" * 60)
    print("DONE! GTU Demo Data Seeding Complete!")
    print(f"   Total FAQs in DB      : {await db.faqs.count_documents({})}")
    print(f"   Total Admissions in DB: {await db.admissions.count_documents({})}")
    print(f"   Total Knowledge in DB : {await db.knowledge_base.count_documents({})}")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(seed_data())
