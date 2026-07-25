export const resourcesData = {
  en: {
    emergency_numbers: [
      { name: "National Emergency", number: "999" },
      { name: "Ambulance (Red Crescent)", number: "02-9330188" },
      { name: "Fire Service", number: "02-9555555" },
      { name: "Police Control Room", number: "02-9551188" }
    ],
    first_aid: [
      { title: "Cuts and Scrapes", steps: ["Wash hands", "Stop the bleeding", "Clean the wound", "Apply antibiotic", "Cover the wound"] },
      { title: "Burns", steps: ["Cool the burn with running water", "Remove jewelry or tight clothing", "Don't break blisters", "Apply lotion", "Bandage the burn"] },
      { title: "Choking", steps: ["Give 5 back blows", "Give 5 abdominal thrusts", "Alternate between 5 blows and 5 thrusts"] },
      { title: "Snake Bite", steps: ["Keep the patient calm", "Immobilize the bitten limb", "Remove jewelry/tight clothing", "Transport to hospital immediately", "Do NOT suck out venom"] },
      { title: "Drowning", steps: ["Get person to dry land", "Check for breathing", "Start CPR if not breathing", "Call for emergency help immediately"] },
      { title: "Electric Shock", steps: ["Turn off power source if safe", "Do not touch person if still in contact with source", "Call emergency services", "Start CPR if no pulse/breathing"] }
    ],
    immunization: [
      { age: "At Birth", vaccines: ["BCG", "OPV-0"] },
      { age: "6 Weeks", vaccines: ["Penta-1", "OPV-1", "PCV-1", "Rotavirus-1"] },
      { age: "10 Weeks", vaccines: ["Penta-2", "OPV-2", "PCV-2", "Rotavirus-2"] },
      { age: "14 Weeks", vaccines: ["Penta-3", "OPV-3", "PCV-3", "IPV"] },
      { age: "9 Months", vaccines: ["MR-1"] },
      { age: "15 Months", vaccines: ["MR-2"] }
    ],
    dengue_malaria: {
      title: "Dengue & Malaria Alert",
      symptoms: ["High fever", "Severe headache", "Pain behind eyes", "Joint and muscle pain", "Rash", "Nausea/Vomiting"],
      prevention: ["Use mosquito nets", "Remove stagnant water", "Wear long sleeves", "Use repellents"],
      management: ["Stay hydrated (ORS, Coconut water)", "Rest", "Take Paracetamol for fever", "Avoid Aspirin/Ibuprofen", "Get NS1 Antigen test immediately if fever persists > 2 days"]
    },
    nutrition: [
      { food: "Mola Fish", benefits: "Rich in Vitamin A, Calcium, and Iron. Essential for eye health and bone development." },
      { food: "Lal Shak (Red Amaranth)", benefits: "High in Iron, Vitamin C, and Calcium. Helps prevent anemia and boosts immunity." },
      { food: "Jackfruit (Seasonal)", benefits: "Good source of Potassium, Vitamin C, and fiber. Provides energy and supports digestion." },
      { food: "Lentils (Dal)", benefits: "Excellent source of plant-based protein and fiber. Staple for muscle repair and growth." }
    ]
  },
  bn: {
    emergency_numbers: [
      { name: "জাতীয় জরুরি সেবা", number: "৯৯৯" },
      { name: "অ্যাম্বুলেন্স (রেড ক্রিসেন্ট)", number: "০২-৯৩৩০১৮৮" },
      { name: "ফায়ার সার্ভিস", number: "০২-৯৫৫৫৫৫৫" },
      { name: "পুলিশ কন্ট্রোল রুম", number: "০২-৯৫৬১১৮৮" }
    ],
    first_aid: [
      { title: "কাটা এবং ছড়ে যাওয়া", steps: ["হাত ধুয়ে নিন", "রক্তপাত বন্ধ করুন", "ক্ষত পরিষ্কার করুন", "অ্যান্টিবায়োটিক লাগান", "ক্ষত ঢেকে রাখুন"] },
      { title: "পোড়া", steps: ["চলমান জল দিয়ে পোড়া অংশ ঠান্ডা করুন", "গহনা বা টাইট পোশাক খুলে ফেলুন", "ফোস্কা গালাবেন না", "লোশন লাগান", "ব্যান্ডেজ করুন"] },
      { title: "দম বন্ধ হওয়া (চোকিং)", steps: ["পিঠে ৫ বার চাপ দিন", "পেটে ৫ বার চাপ দিন", "৫ বার পিঠে এবং ৫ বার পেটে পর্যায়ক্রমে চাপ দিন"] },
      { title: "সাপের কামড়", steps: ["রোগীকে শান্ত রাখুন", "আক্রান্ত অঙ্গ নড়াচড়া করবেন না", "গহনা/টাইট পোশাক খুলে ফেলুন", "দ্রুত হাসপাতালে নিন", "বিষ চুষে বের করার চেষ্টা করবেন না"] },
      { title: "পানিতে ডোবা", steps: ["ব্যক্তিকে শুকনো জায়গায় আনুন", "শ্বাস-প্রশ্বাস পরীক্ষা করুন", "শ্বাস না থাকলে সিপিআর (CPR) শুরু করুন", "দ্রুত জরুরি সাহায্য ডাকুন"] },
      { title: "বৈদ্যুতিক শক", steps: ["নিরাপদ হলে বিদ্যুতের উৎস বন্ধ করুন", "বিদ্যুতের সংস্পর্শে থাকলে স্পর্শ করবেন না", "জরুরি সেবায় কল করুন", "পালস/শ্বাস না থাকলে সিপিআর শুরু করুন"] }
    ],
    immunization: [
      { age: "জন্মের সময়", vaccines: ["বিসিজি", "ওপিভি-০"] },
      { age: "৬ সপ্তাহ", vaccines: ["পেন্টা-১", "ওপিভি-১", "পিসিভি-১", "রোটাভাইরাস-১"] },
      { age: "১০ সপ্তাহ", vaccines: ["পেন্টা-২", "ওপিভি-২", "পিসিভি-২", "রোটাভাইরাস-২"] },
      { age: "১৪ সপ্তাহ", vaccines: ["পেন্টা-৩", "ওপিভি-৩", "পিসিভি-৩", "আইপিভি"] },
      { age: "৯ মাস", vaccines: ["এমআর-১"] },
      { age: "১৫ মাস", vaccines: ["এমআর-২"] }
    ],
    dengue_malaria: {
      title: "ডেঙ্গু ও ম্যালেরিয়া সতর্কতা",
      symptoms: ["উচ্চ জ্বর", "তীব্র মাথাব্যথা", "চোখের পেছনে ব্যথা", "গিঁটে ও মাংসপেশিতে ব্যথা", "শরীরে র‍্যাশ", "বমি বমি ভাব/বমি"],
      prevention: ["মশারি ব্যবহার করুন", "জমে থাকা পানি পরিষ্কার করুন", "লম্বা হাতা জামা পরুন", "মশা তাড়ানোর স্প্রে ব্যবহার করুন"],
      management: ["প্রচুর তরল পান করুন (স্যালাইন, ডাবের পানি)", "বিশ্রাম নিন", "জ্বরের জন্য প্যারাসিটামল নিন", "এসপিরিন/আইবুপ্রোফেন এড়িয়ে চলুন", "জ্বর ২ দিনের বেশি থাকলে দ্রুত NS1 অ্যান্টিজেন পরীক্ষা করুন"]
    },
    nutrition: [
      { food: "মলা মাছ", benefits: "ভিটামিন এ, ক্যালসিয়াম এবং আয়রন সমৃদ্ধ। চোখের স্বাস্থ্য এবং হাড়ের বিকাশের জন্য অপরিহার্য।" },
      { food: "লাল শাক", benefits: "আয়রন, ভিটামিন সি এবং ক্যালসিয়াম সমৃদ্ধ। রক্তাল্পতা প্রতিরোধ করে এবং রোগ প্রতিরোধ ক্ষমতা বাড়ায়।" },
      { food: "কাঁঠাল (মৌসুমি)", benefits: "পটাশিয়াম, ভিটামিন সি এবং ফাইবার এর ভালো উৎস। শক্তি যোগায় এবং হজমে সহায়তা করে।" },
      { food: "ডাল", benefits: "উদ্ভিদ-ভিত্তিক প্রোটিন এবং ফাইবার এর চমৎকার উৎস। পেশী গঠন ও মেরামতের জন্য অপরিহার্য।" }
    ]
  }
};
