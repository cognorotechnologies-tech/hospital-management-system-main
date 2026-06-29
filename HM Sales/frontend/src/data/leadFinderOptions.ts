// Comprehensive Healthcare Professions
export const HEALTHCARE_PROFESSIONS = [
    // Institutions
    "Multi-Specialty Hospital",
    "General Hospital",
    "Nursing Home",
    "Polyclinic",
    "Diagnostic Centre",
    "Pathology Lab",
    "Radiology Centre",
    "Dental Clinic",
    "Eye Hospital",
    "IVF / Fertility Centre",
    "Rehabilitation Centre",
    "Blood Bank",
    "Pharmacy / Chemist",
    "Medical College",

    // Specialists (Doctors)
    "General Physician",
    "Cardiologist",
    "Dentist",
    "Dermatologist",
    "ENT Specialist",
    "Gastroenterologist",
    "Gynecologist / Obstetrician",
    "Neurologist",
    "Neurosurgeon",
    "Oncologist",
    "Ophthalmologist",
    "Orthopedic Surgeon",
    "Pediatrician",
    "Physiotherapist",
    "Psychiatrist",
    "Pulmonologist",
    "Radiologist",
    "Urologist",
    "Nephrologist",
    "Endocrinologist",
    "Ayurvedic Doctor (BAMS)",
    "Homeopathic Doctor (BHMS)",
    "Veterinarian"
];

// Structured State -> City/District Mapping
export const LOCATIONS_DATA: Record<string, string[]> = {
    "Maharashtra": [
        "Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur", "Amravati",
        "Navi Mumbai", "Kolhapur", "Akola", "Jalgaon", "Latur", "Dhule", "Ahmednagar", "Chandrapur",
        "Parbhani", "Jalna", "Bhiwandi", "Panvel", "Satara", "Sangli", "Nanded", "Ratnagiri", "Sindhudurg"
    ],
    "Delhi": [
        "New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Central Delhi",
        "Dwarka", "Rohini", "Connaught Place", "Lajpat Nagar", "Saket", "Vasant Kunj"
    ],
    "Karnataka": [
        "Bangalore (Bengaluru)", "Mysore", "Hubballi-Dharwad", "Mangalore", "Belgaum", "Gulbarga",
        "Davangere", "Bellary", "Bijapur", "Shimoga", "Tumkur", "Raichur", "Bidar", "Hospet", "Udupi"
    ],
    "Tamil Nadu": [
        "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Tiruppur",
        "Ranipet", "Nagercoil", "Thanjavur", "Vellore", "Kancheepuram", "Erode", "Tuticorin"
    ],
    "Uttar Pradesh": [
        "Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Allahabad (Prayagraj)",
        "Bareilly", "Aligarh", "Moradabad", "Saharanpur", "Gorakhpur", "Noida", "Firozabad",
        "Jhansi", "Muzaffarnagar", "Mathura", "Ayodhya"
    ],
    "Gujarat": [
        "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh",
        "Gandhinagar", "Anand", "Navsari", "Morbi", "Nadiad", "Surendranagar", "Bharuch"
    ],
    "Telangana": [
        "Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Ramagundam", "Khammam",
        "Mahbubnagar", "Nalgonda", "Adilabad", "Suryapet"
    ],
    "West Bengal": [
        "Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Bardhaman", "Malda",
        "Baharampur", "Habra", "Kharagpur", "Shantipur", "Dankuni"
    ],
    "Rajasthan": [
        "Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar",
        "Bharatpur", "Sikar", "Pali", "Sri Ganganagar"
    ],
    "Madhya Pradesh": [
        "Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna",
        "Ratlam", "Rewa", "Murwara (Katni)", "Singrauli", "Burhanpur"
    ],
    "Andhra Pradesh": [
        "Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Rajahmundry",
        "Tirupati", "Kakinada", "Kadapa", "Anantapur", "Vizianagaram"
    ],
    "Bihar": [
        "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif",
        "Arrah", "Begusarai", "Katihar"
    ],
    "Punjab": [
        "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Hoshiarpur",
        "Mohali", "Batala", "Pathankot", "Moga"
    ],
    "Haryana": [
        "Faridabad", "Gurgaon (Gurugram)", "Panipat", "Ambala", "Yamunanagar", "Rohtak",
        "Hisar", "Karnal", "Sonipat", "Panchkula"
    ],
    "Kerala": [
        "Thiruvananthapuram", "Kochi (Cochin)", "Kozhikode", "Kollam", "Thrissur",
        "Kannur", "Alappuzha", "Palakkad", "Kottayam"
    ],
    "Assam": [
        "Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur"
    ],
    "Odisha": [
        "Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore"
    ],
    "Jharkhand": [
        "Jamshedpur", "Dhanbad", "Ranchi", "Bokaro Steel City", "Deoghar", "Phusro", "Hazaribagh"
    ],
    "Chhattisgarh": [
        "Raipur", "Bhilai", "Korba", "Bilaspur", "Durg", "Rajnandgaon", "Raigarh"
    ],
    "Uttarakhand": [
        "Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur", "Kashipur", "Rishikesh"
    ],
    "Himachal Pradesh": [
        "Shimla", "Manali", "Dharamshala", "Solan", "Mandi", "Baddi"
    ],
    "Goa": [
        "Panaji", "Vasco da Gama", "Margao", "Mapusa", "Ponda"
    ],
    "Jammu and Kashmir": [
        "Srinagar", "Jammu", "Anantnag", "Baramulla"
    ],
    "Chandigarh": ["Chandigarh"],
    "Puducherry": ["Puducherry", "Karaikal"],
    "Tripura": ["Agartala", "Udaipur"],
    "Manipur": ["Imphal"],
    "Meghalaya": ["Shillong"],
    "Mizoram": ["Aizawl"],
    "Nagaland": ["Dimapur", "Kohima"],
    "Sikkim": ["Gangtok"],
    "Arunachal Pradesh": ["Itanagar"],
    "Andaman and Nicobar Islands": ["Port Blair"],
    "Ladakh": ["Leh", "Kargil"]
};

// Flattened list of all cities for global search if needed
export const ALL_CITIES = Object.values(LOCATIONS_DATA).flat().sort();

export const INDIAN_STATES = Object.keys(LOCATIONS_DATA).sort();
