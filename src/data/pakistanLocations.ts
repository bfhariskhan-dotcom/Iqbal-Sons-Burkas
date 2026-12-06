export interface LocationGroup {
  province: string;
  cities: string[];
}

export interface CityAreas {
  city: string;
  areas: string[];
}

export const PAKISTAN_MAJOR_CITY_AREAS: CityAreas[] = [
  {
    city: "Karachi",
    areas: [
      "DHA (Phase 1 - 8)", "Clifton (Block 1 - 9)", "Gulshan-e-Iqbal", "Gulistan-e-Johar", 
      "PECHS (Block 1 - 6)", "North Nazimabad", "Nazimabad", "Federal B Area", 
      "Bahria Town Karachi", "Tariq Road", "Bahadurabad", "Saddar", "Defence View", 
      "Korangi", "Malir Cantt", "Scheme 33", "Askari (IV, V)", "Buffer Zone", 
      "North Karachi", "Gulshan-e-Maymar", "Shah Faisal Town", "Civil Lines", "Zamzama"
    ]
  },
  {
    city: "Lahore",
    areas: [
      "Gulberg (I - III)", "DHA Lahore (Phase 1 - 9)", "Model Town", "Johar Town", 
      "Bahria Town Lahore", "Lahore Cantt", "Faisal Town", "Wapda Town", "Allama Iqbal Town", 
      "Garden Town", "Shadman", "Mall Road", "Cavalry Ground", "Askari (X, XI)", 
      "Lake City", "Valencia Town", "PCSIR", "Township", "Samanabad", "Dharampura"
    ]
  },
  {
    city: "Islamabad",
    areas: [
      "F-6", "F-7", "F-8", "F-10", "F-11", "E-7", "E-11", "G-6", "G-7", "G-8", 
      "G-9", "G-10", "G-11", "G-13", "I-8", "I-9", "I-10", "DHA Islamabad (Phase 1 - 5)", 
      "Bahria Enclave", "Bani Gala", "Chak Shahzad", "Diplomatic Enclave", "PWD", "Gulberg Greens"
    ]
  },
  {
    city: "Rawalpindi",
    areas: [
      "Bahria Town Rawalpindi (Phase 1 - 8)", "Saddar", "Satellite Town", "Westridge", 
      "Chaklala Scheme (I - III)", "Gulraiz Housing Scheme", "Askari (1 - 14)", 
      "Peshawar Road", "Shamsabad", "Commercial Market", "Chaklala Cantt", "Morgah"
    ]
  },
  {
    city: "Faisalabad",
    areas: [
      "D Ground / Peoples Colony", "Madina Town", "Kohinoor City", "Canal Road", 
      "Civil Lines", "Samanabad", "Susan Road", "Gulberg", "Satiana Road", "Eden Valley"
    ]
  },
  {
    city: "Multan",
    areas: [
      "Bosan Road", "Gulgasht Colony", "Multan Cantt", "Model Town", "DHA Multan", 
      "Wapda Town", "Officers Colony", "Shamsabad", "Shah Rukn-e-Alam Colony"
    ]
  },
  {
    city: "Peshawar",
    areas: [
      "Hayatabad (Phase 1 - 7)", "University Town", "Peshawar Cantt", "Warsak Road", 
      "Gulbahar", "Ring Road", "Regi Model Town", "DHA Peshawar"
    ]
  },
  {
    city: "Quetta",
    areas: [
      "Quetta Cantt", "Zarghoon Road", "Jinnah Town", "Model Town", "Samungli Road", 
      "Shahbaz Town", "Arbab Road", "Satellite Town"
    ]
  },
  {
    city: "Hyderabad",
    areas: [
      "Qasimabad", "Latifabad (Unit 1 - 12)", "Saddar", "Auto Bhan Road", 
      "Citizen Colony", "Gulshan-e-Hadeed", "Wadhu Wah Road"
    ]
  },
  {
    city: "Sialkot",
    areas: [
      "Sialkot Cantt", "Model Town", "Defence Road", "Kashmir Road", 
      "Khadim Ali Road", "Paris Road", "Shahabpura"
    ]
  }
];

export const PAKISTAN_ALL_CITIES: LocationGroup[] = [
  {
    province: "Punjab (110+ Cities)",
    cities: [
      "Lahore", "Faisalabad", "Rawalpindi", "Multan", "Gujranwala", "Sialkot", 
      "Bahawalpur", "Sargodha", "Sheikhupura", "Jhang", "Rahim Yar Khan", "Gujrat", 
      "Kasur", "Sahiwal", "Okara", "Wah Cantt", "Dera Ghazi Khan", "Chiniot", 
      "Kamoke", "Mandi Bahauddin", "Hafizabad", "Burewala", "Muzaffargarh", "Khanewal", 
      "Jhelum", "Khanpur", "Taxila", "Muridke", "Pakpattan", "Bhakkar", "Chishtian", 
      "Daska", "Vehari", "Kot Abdul Malik", "Kamalia", "Ahmedpur East", "Wazirabad", 
      "Layyah", "Chakwal", "Mianwali", "Kot Radha Kishan", "Hasilpur", "Bhalwal", 
      "Arifwala", "Pattoki", "Haroonabad", "Fateh Jang", "Dipalpur", "Lalamusa", 
      "Jaranwala", "Chichawatni", "Samundri", "Attock", "Jauharabad", "Dina", 
      "Gojra", "Shorkot", "Talagang", "Kharian", "Rajanpur", "Pind Dadan Khan", 
      "Kot Addu", "Jalalpur Jattan", "Mailsi", "Lodhran", "Alipur", "Renala Khurd", 
      "Fort Abbas", "Tandlianwala", "Bhawana", "Kabirwala", "Taunsa Sharif", "Yazman", 
      "Noorpur Thal", "Kallar Syedan", "Gujar Khan", "Hazro", "Hassan Abdal", "Kahuta", 
      "Murree", "Kotli Sattian", "Choa Saidan Shah", "Kallar Kahar", "Khushab", "Quaidabad", 
      "Darya Khan", "Mankera", "Choubara", "Karor Lal Esan", "Kot Chutta", "Jampur", 
      "Rojhan", "Jahanian", "Mian Channu", "Abdul Hakim", "Dunya Pur", "Kehror Pacca", 
      "Tibat", "Jatoi", "Chunian", "Kanganpur", "Kot Momin", "Sillanwali", "Shahpur"
    ]
  },
  {
    province: "Sindh (55+ Cities)",
    cities: [
      "Karachi", "Hyderabad", "Sukkur", "Larkana", "Nawabshah (Shaheed Benazirabad)", 
      "Mirpur Khas", "Jacobabad", "Shikarpur", "Khairpur", "Dadu", "Tando Adam", 
      "Tando Allahyar", "Umerkot", "Badin", "Ghotki", "Kashmore", "Kandhkot", 
      "Thatta", "Sujawal", "Mithi", "Islamkot", "Sanghar", "Shahdadkot", 
      "Kamber Ali Khan", "Moro", "Naushahro Feroze", "Sehwan Sharif", "Kotri", 
      "Jamshoro", "Matli", "Digri", "Mirpur Mathelo", "Daharki", "Pano Akil", 
      "Rohri", "Gambat", "Ranipur", "Thari Mirwah", "Sobhodero", "Kandiaro", 
      "Mehrabpur", "Hala", "Matiari", "Tando Muhammad Khan", "Bulri Shah Karim", 
      "Chachro", "Nagarparkar", "Diplo", "Jhudo", "Naukot", "Mehar", "Khairpur Nathan Shah", 
      "Johi", "Warah", "Nasirabad"
    ]
  },
  {
    province: "Khyber Pakhtunkhwa (45+ Cities)",
    cities: [
      "Peshawar", "Mardan", "Abbottabad", "Mingora (Swat)", "Kohat", "Dera Ismail Khan", 
      "Nowshera", "Charsadda", "Swabi", "Mansehra", "Haripur", "Bannu", "Timergara", 
      "Hangu", "Karak", "Batkhela", "Chitral", "Parachinar", "Tank", "Lakki Marwat", 
      "Risalpur", "Tangi", "Topi", "Daggar", "Buner", "Besham", "Shangla", "Alpuri", 
      "Dir Lower", "Dir Upper", "Drosh", "Ghazni Khel", "Paharpur", "Kulachi", "Tordher", 
      "Zaida", "Amangarh", "Akora Khattak", "Jehangira", "Pabbi", "Kabal", "Barikot", 
      "Matta", "Khwazakhela", "Kalam", "Naran", "Kaghan"
    ]
  },
  {
    province: "Balochistan (30+ Cities)",
    cities: [
      "Quetta", "Gwadar", "Turbat", "Khuzdar", "Hub", "Chaman", "Sibi", "Zhob", 
      "Loralai", "Dera Murad Jamali", "Usta Muhammad", "Nushki", "Kalat", "Mastung", 
      "Kharan", "Pishin", "Ziarat", "Dera Bugti", "Kohlu", "Barkhan", "Musakhel", 
      "Qila Saifullah", "Qila Abdullah", "Chagai", "Panjgur", "Pasni", "Ormara", 
      "Jiwani", "Sohbatpur", "Jafarabad", "Surab"
    ]
  },
  {
    province: "Islamabad Capital & Rawalpindi Territory",
    cities: [
      "Islamabad", "Rawalpindi", "Taxila Cantt", "Wah Cantt", "Kahuta", "Murree", 
      "Kotli Sattian", "Gujar Khan", "Chak Beli Khan", "Tret", "Bharakahu", "Tarlai Kalan"
    ]
  },
  {
    province: "Azad Jammu & Kashmir (15+ Cities)",
    cities: [
      "Muzaffarabad", "Mirpur", "Rawalakot", "Kotli", "Bhimber", "Bagh", "Palandri", 
      "Hattian Bala", "Haveli", "Athmuqam (Neelum Valley)", "Dadyal", "Chakswari", 
      "Islamgarh", "Barnala", "Samahni"
    ]
  },
  {
    province: "Gilgit-Baltistan (10+ Cities)",
    cities: [
      "Gilgit", "Skardu", "Hunza (Karimabad)", "Aliabad", "Ghanche (Khaplu)", 
      "Astore", "Diamer (Chilas)", "Ghizer (Gahkuch)", "Nagar", "Shigar"
    ]
  }
];

export const TOTAL_CITIES_COUNT = PAKISTAN_ALL_CITIES.reduce((acc, curr) => acc + curr.cities.length, 0);
