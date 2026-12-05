"""Marathi text for check results. Keys are the exact English the engines write.

Same keys as hi.py. When an engine sentence changes, update every language file;
tests/test_i18n.py fails if an evaluation input leaves English behind.
"""

from app.modules.risk.schemas import Assessment

JOIN = " आणि "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "वेब पत्त्याची तपासणी",
    "Uses a bare number address instead of a website name": "वेबसाइटच्या नावाऐवजी फक्त नंबरचा पत्ता वापरतो",
    "Real banks, shops and government sites use names, not raw IP addresses.": "खऱ्या बँका, दुकाने आणि सरकारी साइट्स नावे वापरतात, फक्त नंबरचे IP पत्ते नाहीत.",
    "Hides the real website behind an '@'": "'@' च्या मागे खरी वेबसाइट लपवतो",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@' च्या आधीचे सर्व काही तुमचा ब्राउझर दुर्लक्षित करतो. फसवणूक करणारे याचा वापर करून विश्वासू नाव दाखवतात आणि तुम्हाला दुसरीकडे पाठवतात.",
    "Shortened link hides the real destination": "छोटा केलेला लिंक खरे ठिकाण लपवतो",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "लिंक छोटे करणाऱ्या सेवा योग्य कामांसाठीही वापरल्या जातात, पण तुम्ही खरोखर कुठे पोहोचाल ते त्या लपवतात. फक्त छोट्या लिंकवरून आम्ही शेवटची वेबसाइट पाहू शकत नाही.",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "अनेक खऱ्या साइट्सही हे वापरतात, त्यामुळे एकट्याने हे फक्त एक सौम्य धोक्याचे चिन्ह आहे.",
    "Unusually long chain of names before the real website": "खऱ्या वेबसाइटच्या आधी नावांची असामान्यपणे लांब साखळी",
    "Long chains are sometimes used to push the real website name out of view on phones.": "लांब साखळ्या कधी कधी फोनवर खऱ्या वेबसाइटचे नाव दृष्टीआड ढकलण्यासाठी वापरल्या जातात.",
    "Uses words that pressure you to log in or verify": "लॉगिन किंवा व्हेरिफाय करण्याचा दबाव आणणारे शब्द वापरतो",
    "Not a secure (https) address": "सुरक्षित (https) पत्ता नाही",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http पेजवर तुम्ही जे काही टाइप करता ते वाटेत वाचले जाऊ शकते. त्यावर कधीही पासवर्ड, OTP किंवा कार्डची माहिती टाकू नका.",
    "Uses an unusual network port": "असामान्य नेटवर्क पोर्ट वापरतो",
    "Normal websites rarely need a port number in the address.": "सामान्य वेबसाइट्सच्या पत्त्यात पोर्ट नंबरची क्वचितच गरज असते.",
    "Very long, hard-to-read address": "खूप लांब, वाचायला कठीण पत्ता",
    "Long addresses can hide where a link really goes.": "लांब पत्ते लिंक खरोखर कुठे नेतो ते लपवू शकतात.",
    "Mixes letters from different alphabets": "वेगवेगळ्या लिपींची अक्षरे मिसळतो",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "काही अक्षरे अगदी सारखी दिसतात पण दुसऱ्या लिपीची असतात, खऱ्या वेबसाइटच्या नावाची नक्कल करण्याची जुनी पद्धत.",
    "Uses non-English characters in the website name": "वेबसाइटच्या नावात इंग्रजीव्यतिरिक्त अक्षरे वापरतो",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "अनेक साइट्ससाठी हे योग्य आहे, पण याने ओळखीच्या नावांची नक्कलही करता येते.",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "आम्ही वेबसाइट स्वतः उघडत नाही, त्यामुळे पेजवर काय आहे किंवा ते कुठे पाठवते ते आम्ही पाहू शकत नाही.",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "हा लिंक उघडू नका, आणि त्यावर पासवर्ड, OTP, PIN किंवा कार्डची माहिती टाकू नका.",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "तुम्ही आधीच माहिती टाकली असेल किंवा पैसे दिले असतील, तर कार्ड किंवा अधिकृत ॲपवरील नंबरवरून बँकेला कॉल करा, मग 1930 वर कॉल करा.",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "ज्या मेसेजमध्ये हा आला त्याची तक्रार करा आणि तो हटवा. ओळखीच्या व्यक्तीकडून आला असेल तर त्यांना सावध करा.",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "तुम्हाला या लिंकची अपेक्षा नसेल, तर तो वापरण्यापूर्वी पाठवणाऱ्याकडून दुसऱ्या मार्गाने (कॉल करून) खात्री करा.",
    "Type well-known website addresses yourself instead of following links.": "प्रसिद्ध वेबसाइट्सचे पत्ते लिंकवरून जाण्याऐवजी स्वतः टाइप करा.",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "फक्त तुमच्या बँक किंवा UPI ॲपमध्येच पैसे द्या. पैसे मिळवण्यासाठी कधीच UPI PIN टाकावा लागत नाही.",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "एखाद्या दुकानाबद्दल खात्री नसेल, तर कॅश ऑन डिलिव्हरी किंवा प्रसिद्ध मार्केटप्लेस निवडा.",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "पैसे मिळवण्यासाठी QR कोड स्कॅन करायला लावणे हा नेहमीच स्कॅम असतो. QR कोड फक्त पैसे देण्यासाठी असतात.",
    "Not on this threat list": "या धोक्याच्या यादीत नाही",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN किंवा कार्डचा कोड मागतो",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "कोणतीही खरी बँक, ॲप किंवा अधिकारी तुमच्याकडे कधीच OTP, UPI PIN, MPIN किंवा CVV मागणार नाही.",
    "Says you must enter your PIN to receive money": "पैसे मिळवण्यासाठी PIN टाकावा लागेल असे सांगतो",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "पैसे मिळवण्यासाठी कधीच UPI PIN किंवा QR कोड स्कॅनची गरज नसते. PIN टाकल्याने पैसे बाहेर जातात.",
    "Threatens to block your account, card, SIM or KYC": "तुमचे खाते, कार्ड, SIM किंवा KYC बंद करण्याची धमकी देतो",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "फसवणूक करणारे 'KYC संपले' किंवा 'खाते बंद' अशा मेसेजने घबराट निर्माण करतात, म्हणजे तुम्ही विचार न करता पाऊल उचलावे.",
    "Pushes you to act immediately": "लगेच पाऊल उचलण्याचा दबाव आणतो",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'आत्ता' किंवा 'काही तासांत' करण्याचा दबाव यासाठी आणला जातो की तुम्ही तपासू नये.",
    "Asks you to install a screen-sharing or remote-control app": "स्क्रीन शेअर करणारे किंवा रिमोट कंट्रोलचे ॲप टाकायला सांगतो",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk किंवा TeamViewer सारख्या ॲप्समुळे दुसरे कोणी तुमचा फोन पाहू आणि चालवू शकते, तुमची बँक ॲप्ससुद्धा.",
    "Asks you to install an app from a link (APK file)": "लिंकवरून (APK फाइल) ॲप टाकायला सांगतो",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "फाइल किंवा लिंकवरून पाठवलेली ॲप्स (Play Store वरून नाही) हा भारतात फोनचा ताबा घेऊन OTP वाचण्याचा फसवणूक करणाऱ्यांचा सर्वात मोठा मार्ग आहे.",
    "Claims police, CBI, customs or a court is after you": "पोलीस, CBI, कस्टम्स किंवा न्यायालय तुमच्या मागे आहे असे सांगतो",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'डिजिटल अरेस्ट' आणि बनावट पोलीस/CBI/कस्टम्स कॉल स्कॅम आहेत. खऱ्या एजन्सी केस मिटवण्यासाठी कधीच पैसे किंवा व्हिडिओ कॉल मागत नाहीत.",
    "Claims a parcel is held, seized or undeliverable": "पार्सल अडवले, जप्त केले किंवा पोहोचवता येत नाही असे सांगतो",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "बनावट कुरिअर आणि इंडिया पोस्टचे मेसेज लिंकवरून 'पत्ता अपडेट करा' किंवा छोटी फी भरा असे सांगतात.",
    "Says you've won a prize, lottery or lucky draw": "तुम्ही बक्षीस, लॉटरी किंवा लकी ड्रॉ जिंकलात असे सांगतो",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "ज्या स्पर्धेत तुम्ही भाग घेतला नाही ती तुम्ही जिंकू शकत नाही. 'विजेत्यांकडे' फी किंवा माहिती मागितली जाते.",
    "Asks for a fee before you get a job, loan or prize": "नोकरी, कर्ज किंवा बक्षीस मिळण्यापूर्वी फी मागतो",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "खरे नोकरी देणारे आणि कर्ज देणारे आधी रजिस्ट्रेशन, प्रोसेसिंग किंवा सिक्युरिटी फी मागत नाहीत.",
    "Promises guaranteed or very high returns": "खात्रीशीर किंवा खूप जास्त नफ्याचे वचन देतो",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "कोणतीही कायदेशीर गुंतवणूक ठरावीक जास्त नफ्याची हमी देत नाही. 'पैसे दुप्पट' ऑफर स्कॅम आहेत.",
    "Offers easy money for simple online tasks": "सोप्या ऑनलाइन कामांसाठी सोप्या कमाईची ऑफर देतो",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'व्हिडिओ लाइक करा / हॉटेलला रेटिंग द्या आणि कमवा' अशा पार्ट-टाइम नोकऱ्या छोट्या पेमेंटने सुरू होतात, मग पैसे जमा करायला सांगतात.",
    "Asks for payment by gift card or crypto": "गिफ्ट कार्ड किंवा क्रिप्टोने पैसे मागतो",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "गिफ्ट कार्ड आणि क्रिप्टोचे पेमेंट परत होत नाही. खरे व्यवसाय ते मागत नाहीत.",
    "Threatens to cut your electricity, gas or phone tonight": "आज रात्री तुमची वीज, गॅस किंवा फोन कापण्याची धमकी देतो",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'आज रात्री वीज कापली जाईल, या अधिकाऱ्याला कॉल करा' असे बनावट मेसेज रिमोट कंट्रोल आणि पेमेंट स्कॅमकडे नेतात.",
    "Offers a refund or cashback through a link": "लिंकवरून रिफंड किंवा कॅशबॅकची ऑफर देतो",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "बनावट रिफंड आणि कॅशबॅक ऑफर अशा पेजवर नेतात जे कार्डची माहिती चोरतात किंवा उलट पेमेंट सुरू करतात.",
    "Asks you to keep it secret": "हे गुप्त ठेवायला सांगतो",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "कुटुंब, बँक किंवा पोलिसांना न सांगायला सांगणे हे स्कॅमचे पक्के चिन्ह आहे.",
    "Offers an instant or pre-approved loan out of the blue": "अचानक झटपट किंवा आधीच मंजूर कर्जाची ऑफर देतो",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "बेकायदेशीर लोन ॲप्स झटपट कर्जाचे आमिष दाखवतात, मग लोकांना त्रास देतात आणि त्यांच्या कॉन्टॅक्ट्स आणि फोटोंचा गैरवापर करतात.",
    "Asks for Aadhaar, PAN or bank details": "आधार, PAN किंवा बँकेची माहिती मागतो",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "अनोळखी लोकांना ओळखीची कागदपत्रे किंवा बँकेची माहिती दिल्याने तुमच्या नावावर कर्ज आणि खाती उघडता येतात.",
    # --- calls
    "The caller asked for an OTP": "कॉल करणाऱ्याने OTP मागितला",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "कोणत्याही बँकेला, कंपनीला किंवा अधिकाऱ्याला कधीच तुमचा OTP लागत नाही. तो सांगितल्याने ते पैसे किंवा तुमचे अकाउंट घेऊ शकतात.",
    "The caller asked for a PIN or password": "कॉल करणाऱ्याने PIN किंवा पासवर्ड मागितला",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "कोणतीही खरी व्यक्ती फोनवर तुमचा UPI PIN, ATM PIN किंवा पासवर्ड मागत नाही.",
    "The caller asked for card details": "कॉल करणाऱ्याने कार्डची माहिती मागितली",
    "Card number, expiry and CVV together let anyone make payments.": "कार्ड नंबर, एक्सपायरी आणि CVV एकत्र असतील तर कोणीही पेमेंट करू शकते.",
    "The caller asked you to install an app": "कॉल करणाऱ्याने ॲप टाकायला सांगितले",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "स्क्रीन शेअर करणारी ॲप्स कॉल करणाऱ्याला तुमच्या फोनचा आणि बँक ॲप्सचा ताबा देतात.",
    "The caller asked you to pay or transfer money": "कॉल करणाऱ्याने पैसे पाठवायला किंवा ट्रान्सफर करायला सांगितले",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "कॉलवर अचानक पैसे मागणे ही फसवणुकीची ओळख आहे.",
    "The caller asked for Aadhaar, PAN or bank details": "कॉल करणाऱ्याने आधार, PAN किंवा बँकेची माहिती मागितली",
    "These can be misused to open loans or accounts in your name.": "यांचा गैरवापर करून तुमच्या नावावर कर्ज किंवा खाती उघडता येतात.",
    "The caller told you not to hang up": "कॉल करणाऱ्याने फोन न ठेवायला सांगितले",
    "Keeping you on the line stops you from checking with anyone else.": "तुम्हाला लाइनवर ठेवल्याने तुम्ही इतर कोणाकडे खात्री करू शकत नाही.",
    "The caller demanded a video call": "कॉल करणाऱ्याने व्हिडिओ कॉलवर यायला सांगितले",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'डिजिटल अरेस्ट' स्कॅममध्ये बनावट गणवेश आणि कार्यालयांसह व्हिडिओ कॉल वापरले जातात.",
    "The caller rushed you": "कॉल करणाऱ्याने घाई करायला लावली",
    "Rushing you is meant to stop you from thinking or checking.": "घाई यासाठी करायला लावली जाते की तुम्ही विचार किंवा तपासणी करू नये.",
    "The caller threatened arrest or legal action": "कॉल करणाऱ्याने अटकेची किंवा कायदेशीर कारवाईची धमकी दिली",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "पोलीस आणि एजन्सी फोनवर अटकेची धमकी देत नाहीत, ना केस बंद करण्यासाठी पैसे मागतात.",
    "The caller threatened to block your account or SIM": "कॉल करणाऱ्याने खाते किंवा SIM बंद करण्याची धमकी दिली",
    "Threats of blocking are used to create panic.": "बंद करण्याच्या धमक्या घबराट निर्माण करण्यासाठी दिल्या जातात.",
    "The caller told you to keep it secret": "कॉल करणाऱ्याने गोष्ट गुप्त ठेवायला सांगितली",
    "Being told not to tell anyone is a strong sign of a scam.": "कोणालाही न सांगायला सांगणे हे स्कॅमचे पक्के चिन्ह आहे.",
    "The caller said you won something": "कॉल करणाऱ्याने तुम्ही काहीतरी जिंकलात असे सांगितले",
    "Prize calls end with a fee or a request for details.": "बक्षिसाचे कॉल शेवटी फी किंवा माहिती मागतात.",
    "Matches a common impersonation scam": "दुसऱ्याच्या नावाने होणाऱ्या सामान्य स्कॅमशी जुळतो",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "कोणी स्वतःला बँक, पोलीस किंवा टेलिकॉम कंपनी सांगून OTP, पैसे, ॲप किंवा व्हिडिओ कॉल मागत असेल, तर ही दुसऱ्याच्या नावाने होणाऱ्या फसवणुकीची नेहमीची पद्धत आहे.",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "तुम्ही आधीच पैसे दिले असतील किंवा OTP सांगितला असेल, तर लगेच बँकेला कॉल करा, मग 1930 वर कॉल करा.",
    "Block the sender and report the message as spam in your messaging app.": "पाठवणाऱ्याला ब्लॉक करा आणि तुमच्या मेसेजिंग ॲपमध्ये मेसेज स्पॅम म्हणून रिपोर्ट करा.",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "त्यांच्या सांगण्यावरून तुम्ही एखादे ॲप टाकले असेल, तर ते आत्ताच काढून टाका, मग दुसऱ्या डिव्हाइसवरून तुमचे बँकिंग पासवर्ड बदला.",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "कॉल संपवा. कोणीही स्वतःला पोलीस किंवा बँक सांगितले तरी तुम्ही फोन ठेवू शकता.",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "त्या संस्थेला तिच्या अधिकृत वेबसाइट, तुमच्या कार्ड किंवा पासबुकवरील नंबरवर स्वतः कॉल करा.",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "काहीही गडबड वाटल्यास, कॉल करणाऱ्याचे ऐकण्यापूर्वी त्या संस्थेच्या अधिकृत नंबरवर स्वतः कॉल करा.",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "उत्तर देऊ नका, लिंकवर क्लिक करू नका, मेसेजमधील नंबरवर कॉल करू नका, आणि OTP, PIN किंवा कागदपत्रे देऊ नका.",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "हे एखाद्या कंपनी किंवा बँकेच्या नावाने असेल, तर त्यांच्या अधिकृत ॲप किंवा वेबसाइटवरून स्वतः संपर्क करा.",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "तुम्हाला याची अपेक्षा नसेल, तर काहीही करण्यापूर्वी पाठवणाऱ्याकडून दुसऱ्या मार्गाने खात्री करा.",
    "Your description": "तुम्ही सांगितलेले",
    "Scam pattern rules": "स्कॅम पद्धतींचे नियम",
    "Contains a link": "यात एक लिंक आहे",
    "Links in unexpected messages deserve extra care.": "अनपेक्षित मेसेजमधील लिंकबाबत जास्त सावधगिरी आवश्यक आहे.",
    "Payment details found": "पेमेंटची माहिती आढळली",
    "Mentions a UPI ID": "यात एक UPI ID आहे",
    "Contact details found": "संपर्काची माहिती आढळली",
    "Asks you to contact a phone number": "एखाद्या फोन नंबरवर संपर्क करायला सांगतो",
    "Asks you to pay a personal UPI ID": "एखाद्या खाजगी UPI ID वर पैसे द्यायला सांगतो",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "एखाद्या व्यक्तीच्या UPI ID वर पाठवलेले पैसे सहज परत होत नाहीत. खऱ्या कंपन्या अधिकृत, तपासता येणाऱ्या मार्गांनी पैसे घेतात.",
    "The link in this message has warning signs.": "या मेसेजमधील लिंकमध्ये धोक्याची चिन्हे आहेत.",
    # --- risk engine
    "Some sources were unavailable.": "काही स्रोत उपलब्ध नव्हते.",
    "A threat-intelligence source reported this as harmful.": "धोक्यांची माहिती देणाऱ्या एका स्रोताने हे हानिकारक असल्याचे सांगितले.",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "हे फक्त ChakraView च्या स्वतःच्या स्कॅम-पद्धतींच्या नियमांनी तपासले आहे, आणि ते नवीन युक्त्या चुकवू शकतात.",
    "Only the first part of a long input was checked.": "लांब मजकुराचा फक्त पहिला भाग तपासला गेला.",
    "The input was longer than our limit, so only the first part was checked.": "मजकूर आमच्या मर्यादेपेक्षा लांब होता, त्यामुळे फक्त पहिला भाग तपासला गेला.",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "ओळखीचा धोका न सापडणे म्हणजे काहीतरी सुरक्षित आहे असे नाही. दररोज नवीन स्कॅम येतात.",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "आपोआप होणाऱ्या तपासण्या चुकू शकतात. शंका असल्यास अधिकृत मार्गाने खात्री करा.",
    "No reputation source could check this.": "कोणताही विश्वासार्हता स्रोत हे तपासू शकला नाही.",
    "Built-in rules can miss new or unusual scams.": "आमचे नियम नवीन किंवा वेगळे स्कॅम चुकवू शकतात.",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "राष्ट्रीय सायबर गुन्हे हेल्पलाइन (फसवणुकीत पैसे गेल्यास: शक्य तितक्या लवकर कॉल करा)",
    "National Cyber Crime Reporting Portal": "राष्ट्रीय सायबर गुन्हे तक्रार पोर्टल",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "विनंती समजली नाही.",
        "Please sign in to continue.": "पुढे जाण्यासाठी साइन इन करा.",
        "You don't have permission to do that.": "तुम्हाला हे करण्याची परवानगी नाही.",
        "We couldn't find what you were looking for.": "तुम्ही जे शोधत होता ते आम्हाला सापडले नाही.",
        "That action isn't supported here.": "इथे हे काम करता येत नाही.",
        "That conflicts with the current state. Please refresh and try again.": "हे सध्याच्या स्थितीशी जुळत नाही. पेज रिफ्रेश करून पुन्हा प्रयत्न करा.",
        "That's too large to process.": "हे तपासण्यासाठी खूप मोठे आहे.",
        "That file or content type isn't supported.": "हा फाइल किंवा मजकुराचा प्रकार चालत नाही.",
        "Some of the details need fixing.": "काही माहिती दुरुस्त करावी लागेल.",
        "Too many requests. Please wait a little and try again.": "खूप जास्त विनंत्या. थोडे थांबून पुन्हा प्रयत्न करा.",
        "We couldn't run any checks right now. Please try again later.": "आम्ही आत्ता कोणतीही तपासणी करू शकलो नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.",
        "Something went wrong on our side. Please try again.": "आमच्या बाजूने काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
        "Please paste a web address.": "कृपया एखादा वेब पत्ता पेस्ट करा.",
        "That web address is too long to check.": "हा वेब पत्ता तपासण्यासाठी खूप लांब आहे.",
        "A web address can't contain spaces.": "वेब पत्त्यात रिकामी जागा असू शकत नाही.",
        "That isn't a web address. It's a type of link we never open.": "हा वेब पत्ता नाही. हा असा लिंक आहे जो आम्ही कधीच उघडत नाही.",
        "Added https:// because no scheme was given.": "सुरुवातीला https:// जोडले, कारण ते दिलेले नव्हते.",
        "Only http and https web addresses can be checked.": "फक्त http आणि https वेब पत्ते तपासता येतात.",
        "That web address is missing a website name.": "या वेब पत्त्यात वेबसाइटचे नाव नाही.",
        "Ignored the part after '#', which never reaches the website.": "'#' नंतरचा भाग सोडून दिला, जो कधीच वेबसाइटपर्यंत पोहोचत नाही.",
        "That doesn't look like a valid web address.": "हा योग्य वेब पत्ता वाटत नाही.",
        "That website name isn't valid.": "वेबसाइटचे हे नाव योग्य नाही.",
        "An account with this email already exists. Try signing in instead.": "या ईमेलचे अकाउंट आधीच आहे. त्याऐवजी साइन इन करून पाहा.",
        "Don't include your email name in your password.": "पासवर्डमध्ये तुमच्या ईमेलचे नाव ठेवू नका.",
        "If an account exists for that email, we've sent a link to reset the password.": "त्या ईमेलचे अकाउंट असल्यास, आम्ही पासवर्ड रीसेट करण्याचा लिंक पाठवला आहे.",
        "That email and password don't match. Please try again.": "ईमेल आणि पासवर्ड जुळत नाहीत. कृपया पुन्हा प्रयत्न करा.",
        "That password is too easy to guess. Try a few random words together.": "या पासवर्डचा अंदाज लावणे खूप सोपे आहे. काही असंबंधित शब्द एकत्र वापरून पाहा.",
        "That password isn't right.": "हा पासवर्ड बरोबर नाही.",
        "This request came from another website.": "ही विनंती दुसऱ्या वेबसाइटवरून आली.",
        "This reset link has expired or was already used. Request a new one.": "हा रीसेट लिंक जुना झाला आहे किंवा आधीच वापरला गेला आहे. नवीन लिंक मागवा.",
        "This reset link isn't valid. Request a new one.": "हा रीसेट लिंक योग्य नाही. नवीन लिंक मागवा.",
        "This result is too old to save. Run the check again, then save it.": "हा निकाल सेव्ह करण्यासाठी खूप जुना आहे. पुन्हा तपासणी करा, मग सेव्ह करा.",
        "Your current password isn't right.": "तुमचा सध्याचा पासवर्ड बरोबर नाही.",
        "Your session security check failed. Please refresh the page.": "तुमच्या सेशनची सुरक्षा तपासणी होऊ शकली नाही. कृपया पेज रिफ्रेश करा.",
        "This confirmation link isn't valid. Request a new one.": "हा पुष्टी लिंक योग्य नाही. नवीन लिंक मागवा.",
        "This confirmation link has expired or was already used. Request a new one.": "हा पुष्टी लिंक जुना झाला आहे किंवा आधीच वापरला गेला आहे. नवीन लिंक मागवा.",
        "Your email is already confirmed.": "तुमचा ईमेल आधीच पुष्ट झाला आहे.",
        "We've sent a confirmation link to your email.": "आम्ही तुमच्या ईमेलवर पुष्टी लिंक पाठवला आहे.",
    }
)

# English with {placeholders} -> Marathi. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "खूप जास्त विनंत्या. {n} सेकंदांनी पुन्हा प्रयत्न करा.",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "खूप जास्त विनंत्या. {n} मिनिटांनी पुन्हा प्रयत्न करा.",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "खूप जास्त विनंत्या. {n} तासांनी पुन्हा प्रयत्न करा.",
    ),
    ("Use at least {n} characters.", "किमान {n} अक्षरे वापरा."),
    ("Use at most {n} characters.", "जास्तीत जास्त {n} अक्षरे वापरा."),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "“.{suffix}” असा शेवट वापरतो, जो फसवणूक करणारे अनेकदा रजिस्टर करतात",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}” चे नाव घेतो, पण त्याची अधिकृत वेबसाइट नाही",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "पत्त्यात “{brand}” लिहिले आहे, पण खरी वेबसाइट {reg} आहे. {brand2} च्या अधिकृत साइट्समध्ये {sites} यांचा समावेश आहे.",
    ),
    ("Looks like {d} but isn't", "{d} सारखा दिसतो, पण तो नाही"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}” ची स्पेलिंग {brand} च्या खऱ्या वेबसाइटसारखी ({d}) बनवली आहे. मिळतीजुळती नावे ही फिशिंगची सामान्य युक्ती आहे.",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words} सारखे शब्द तुमची माहिती मागणाऱ्या फिशिंग लिंकमध्ये सामान्य असतात.",
    ),
    ("Listed by {name}", "{name} च्या यादीत आहे"),
    ("{name} reports this address as {category}.", "{name} नुसार हा पत्ता {category} आहे."),
    ("Reported as {category}", "{category} म्हणून नोंदवले"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name} पर्यंत पोहोचता आले नाही, त्यामुळे त्याचे निकाल समाविष्ट नाहीत.",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name} ने वेळेत उत्तर दिले नाही, त्यामुळे त्याचे निकाल समाविष्ट नाहीत.",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} अजून या सर्व्हरवर सुरू नाही, त्यामुळे त्याचे निकाल समाविष्ट नाहीत.",
    ),
    ("Contains a risky link ({site})", "यात एक धोकादायक लिंक आहे ({site})"),
    ("Link to {site}: {cls}", "{site} चा लिंक: {cls}"),
    ("Caller claimed to be: {who}", "कॉल करणाऱ्याने स्वतःला सांगितले: {who}"),
    ("Phone call · caller claimed {who}", "फोन कॉल · कॉल करणाऱ्याने स्वतःला सांगितले {who}"),
    ("{label} · {n} characters", "{label} · {n} अक्षरे"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "फिशिंग",
    "malware": "मालवेअर",
    "harmful": "हानिकारक",
    "unwanted software": "नको असलेले सॉफ्टवेअर",
    "harmful app": "हानिकारक ॲप",
    "previously malware": "पूर्वी मालवेअर असलेला",
    "critical": "अत्यंत धोका",
    "high": "जास्त धोका",
    "medium": "मध्यम धोका",
    "low": "कमी धोका",
    "no known threat": "कोणताही ज्ञात धोका नाही",
    "unable to verify": "तपासता आले नाही",
    "bank": "बँक",
    "police or government": "पोलीस किंवा सरकार",
    "courier": "कुरिअर",
    "telecom": "फोन कंपनी",
    "customer support": "कस्टमर सपोर्ट",
    "investment": "गुंतवणूक सल्लागार",
    "employer": "नोकरी देणारी कंपनी",
    "family or friend": "कुटुंब किंवा मित्र",
    "other": "दुसरे कोणी",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp मेसेज",
    "Email": "ईमेल",
    "Job offer": "नोकरीची ऑफर",
    "Loan offer": "कर्जाची ऑफर",
    "Investment offer": "गुंतवणुकीची ऑफर",
    "Prize or lottery message": "बक्षीस किंवा लॉटरीचा मेसेज",
    "Shopping offer": "शॉपिंग ऑफर",
    "Donation request": "देणगीची मागणी",
    "Payment request": "पेमेंटची मागणी",
    "Phone call": "फोन कॉल",
    "Message": "मेसेज",
}

_KIND = {
    "sms": "हा SMS",
    "whatsapp": "हा WhatsApp मेसेज",
    "email": "हा ईमेल",
    "job": "नोकरीची ही ऑफर",
    "loan": "कर्जाची ही ऑफर",
    "investment": "गुंतवणुकीची ही ऑफर",
    "lottery": "बक्षीस किंवा लॉटरीचा हा मेसेज",
    "shopping": "ही शॉपिंग ऑफर",
    "donation": "देणगीची ही मागणी",
    "payment": "पेमेंटची ही मागणी",
    "call": "हा फोन कॉल",
    "other": "हा मेसेज",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Marathi from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"या लिंकमध्ये स्कॅमची पक्की चिन्हे आहेत ({top_one or 'खाली पाहा'}). तो उघडू नका आणि कोणतीही माहिती टाकू नका."
            case "high":
                return (
                    f"या लिंकमध्ये धोक्याची गंभीर चिन्हे आहेत: {top_one or 'खाली पाहा'}. तो स्कॅम आहे असे समजा."
                )
            case "medium":
                return "या लिंकमध्ये धोक्याची काही चिन्हे आहेत. सावध राहा, आणि वापरण्यापूर्वी पाठवणाऱ्याकडून दुसऱ्या मार्गाने खात्री करा."
            case "low":
                return (
                    f"{site} मध्ये आम्हाला सौम्य धोक्याची चिन्हे आढळली, पण आमची तपासणी अपूर्ण आहे. सावध राहा."
                )
            case "unable_to_verify":
                return f"आम्ही आत्ता {site} कोणत्याही धोक्याच्या यादीशी जुळवू शकलो नाही, आणि त्याच्या पत्त्यात कोणतीही स्पष्ट युक्ती दिसली नाही. याचा अर्थ तो सुरक्षित आहे असा नाही."
            case _:
                return f"आमच्या तपासणीत {site} मध्ये कोणतीही ओळखीची समस्या आढळली नाही. ही सुरक्षित असल्याची हमी नाही."
    kind = _KIND.get(a.context, "हा मेसेज")
    match cls:
        case "critical":
            action = (
                "फोन ठेवा, आणि काहीही देऊ नका, सांगू नका."
                if a.context == "call"
                else "उत्तर देऊ नका, पैसे पाठवू नका, काहीही सांगू नका."
            )
            return f"{kind} ओळखीच्या स्कॅम पद्धतींशी जुळतो: {top_two}. {action}"
        case "high":
            return f"{kind} मध्ये स्कॅमची गंभीर चिन्हे आहेत: {top_two}."
        case "medium":
            return f"{kind} मध्ये धोक्याची काही चिन्हे आहेत ({top_two}). काहीही करण्यापूर्वी अधिकृत मार्गाने खात्री करा."
        case "low":
            return f"{kind} मध्ये एक सौम्य धोक्याचे चिन्ह आढळले. सावध राहा आणि खात्री नसल्यास तपासा."
        case "unable_to_verify":
            return f"आम्ही {kind} पूर्णपणे तपासू शकलो नाही."
        case _:
            return f"आमच्या नियमांना {kind} मध्ये स्कॅमच्या सामान्य पद्धती आढळल्या नाहीत. हा खरा असल्याची हमी नाही."
