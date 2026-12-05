"""Hindi text for check results. Keys are the exact English the engines write.

When an engine sentence changes, update it here too; tests/test_i18n.py fails if an evaluation
input leaves English behind on a Hindi result.
"""

from app.modules.risk.schemas import Assessment

JOIN = " और "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "वेब पते की जाँच",
    "Uses a bare number address instead of a website name": "वेबसाइट के नाम की जगह सिर्फ़ नंबर वाला पता इस्तेमाल करता है",
    "Real banks, shops and government sites use names, not raw IP addresses.": "असली बैंक, दुकानें और सरकारी साइटें नाम इस्तेमाल करती हैं, सिर्फ़ नंबर वाले IP पते नहीं।",
    "Hides the real website behind an '@'": "'@' के पीछे असली वेबसाइट छिपाता है",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@' से पहले का सब कुछ आपका ब्राउज़र नज़रअंदाज़ कर देता है। ठग इससे भरोसेमंद नाम दिखाकर आपको कहीं और भेज देते हैं।",
    "Shortened link hides the real destination": "छोटा किया गया लिंक असली जगह छिपाता है",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "लिंक छोटे करने वाली सेवाएँ सही कामों में भी इस्तेमाल होती हैं, पर ये छिपा देती हैं कि आप असल में कहाँ पहुँचेंगे। सिर्फ़ छोटे लिंक से हम आख़िरी वेबसाइट नहीं देख सकते।",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "कई असली साइटें भी इसे इस्तेमाल करती हैं, इसलिए अकेले यह सिर्फ़ एक हल्का चेतावनी संकेत है।",
    "Unusually long chain of names before the real website": "असली वेबसाइट से पहले नामों की असामान्य रूप से लंबी कड़ी",
    "Long chains are sometimes used to push the real website name out of view on phones.": "लंबी कड़ियाँ कभी-कभी फ़ोन पर असली वेबसाइट का नाम नज़र से बाहर धकेलने के लिए इस्तेमाल होती हैं।",
    "Uses words that pressure you to log in or verify": "ऐसे शब्द इस्तेमाल करता है जो लॉगिन या वेरिफ़ाई करने का दबाव डालते हैं",
    "Not a secure (https) address": "सुरक्षित (https) पता नहीं है",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http पेज पर आप जो भी टाइप करते हैं, उसे रास्ते में पढ़ा जा सकता है। उस पर कभी पासवर्ड, OTP या कार्ड की जानकारी न डालें।",
    "Uses an unusual network port": "असामान्य नेटवर्क पोर्ट इस्तेमाल करता है",
    "Normal websites rarely need a port number in the address.": "आम वेबसाइटों के पते में पोर्ट नंबर की ज़रूरत शायद ही पड़ती है।",
    "Very long, hard-to-read address": "बहुत लंबा, पढ़ने में मुश्किल पता",
    "Long addresses can hide where a link really goes.": "लंबे पते छिपा सकते हैं कि लिंक असल में कहाँ ले जाता है।",
    "Mixes letters from different alphabets": "अलग-अलग लिपियों के अक्षर मिलाता है",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "कुछ अक्षर बिल्कुल एक जैसे दिखते हैं पर दूसरी लिपि के होते हैं, असली वेबसाइट के नाम की नकल करने का पुराना तरीका।",
    "Uses non-English characters in the website name": "वेबसाइट के नाम में अंग्रेज़ी से अलग अक्षर इस्तेमाल करता है",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "कई साइटों के लिए यह ठीक है, पर इससे जाने-पहचाने नामों की नकल भी की जा सकती है।",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "हम वेबसाइट खुद नहीं खोलते, इसलिए नहीं देख सकते कि पेज पर क्या है या वह कहाँ भेजता है।",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "यह लिंक न खोलें, और इस पर पासवर्ड, OTP, PIN या कार्ड की जानकारी न डालें।",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "अगर आपने जानकारी डाल दी या पैसे दे दिए, तो कार्ड या आधिकारिक ऐप पर लिखे नंबर से बैंक को कॉल करें, फिर 1930 पर कॉल करें।",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "जिस मैसेज में यह आया, उसकी शिकायत करें और उसे मिटा दें। अगर किसी जानने वाले से आया हो, तो उन्हें सावधान करें।",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "अगर आपको इस लिंक की उम्मीद नहीं थी, तो इसे इस्तेमाल करने से पहले भेजने वाले से किसी और तरीके से (कॉल करके) पुष्टि करें।",
    "Type well-known website addresses yourself instead of following links.": "जानी-मानी वेबसाइटों के पते लिंक से जाने की बजाय खुद टाइप करें।",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "सिर्फ़ अपने बैंक या UPI ऐप के अंदर ही भुगतान करें। पैसे पाने के लिए कभी UPI PIN नहीं डालना पड़ता।",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "अगर किसी दुकान पर पक्का भरोसा न हो, तो कैश ऑन डिलीवरी या जानी-मानी मार्केटप्लेस चुनें।",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "पैसे पाने के लिए QR कोड स्कैन करवाना हमेशा स्कैम होता है। QR कोड सिर्फ़ भुगतान के लिए होते हैं।",
    "Not on this threat list": "इस खतरे की सूची में नहीं है",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN या कार्ड का कोड माँगता है",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "कोई भी असली बैंक, ऐप या अधिकारी आपसे कभी OTP, UPI PIN, MPIN या CVV नहीं माँगेगा।",
    "Says you must enter your PIN to receive money": "कहता है कि पैसे पाने के लिए आपको PIN डालना होगा",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "पैसे पाने के लिए कभी UPI PIN या QR कोड स्कैन की ज़रूरत नहीं होती। PIN डालने से पैसे बाहर जाते हैं।",
    "Threatens to block your account, card, SIM or KYC": "आपका खाता, कार्ड, SIM या KYC बंद करने की धमकी देता है",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "ठग 'KYC खत्म' या 'खाता बंद' वाले मैसेज से घबराहट पैदा करते हैं ताकि आप बिना सोचे कदम उठाएँ।",
    "Pushes you to act immediately": "तुरंत कदम उठाने का दबाव डालता है",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'अभी' या 'कुछ घंटों में' करने का दबाव इसलिए डाला जाता है ताकि आप जाँच न कर पाएँ।",
    "Asks you to install a screen-sharing or remote-control app": "स्क्रीन शेयर करने या रिमोट कंट्रोल वाला ऐप डालने को कहता है",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk या TeamViewer जैसे ऐप से कोई और आपका फ़ोन देख और चला सकता है, आपके बैंक ऐप भी।",
    "Asks you to install an app from a link (APK file)": "लिंक (APK फ़ाइल) से ऐप डालने को कहता है",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "फ़ाइल या लिंक से भेजे गए ऐप (Play Store से नहीं) भारत में फ़ोन पर कब्ज़ा करने और OTP पढ़ने का ठगों का सबसे बड़ा तरीका हैं।",
    "Claims police, CBI, customs or a court is after you": "कहता है कि पुलिस, CBI, कस्टम या अदालत आपके पीछे है",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'डिजिटल अरेस्ट' और नकली पुलिस/CBI/कस्टम कॉल स्कैम हैं। असली एजेंसियाँ केस निपटाने के लिए कभी पैसे या वीडियो कॉल नहीं माँगतीं।",
    "Claims a parcel is held, seized or undeliverable": "कहता है कि पार्सल रोका गया, ज़ब्त हुआ या पहुँचाया नहीं जा सकता",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "नकली कूरियर और इंडिया पोस्ट मैसेज लिंक से 'पता अपडेट करने' या छोटी फ़ीस भरने को कहते हैं।",
    "Says you've won a prize, lottery or lucky draw": "कहता है कि आपने इनाम, लॉटरी या लकी ड्रॉ जीता है",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "जिस प्रतियोगिता में आपने हिस्सा ही नहीं लिया, उसे आप जीत नहीं सकते। 'विजेताओं' से फ़ीस या जानकारी माँगी जाती है।",
    "Asks for a fee before you get a job, loan or prize": "नौकरी, लोन या इनाम से पहले फ़ीस माँगता है",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "असली नौकरी देने वाले और लोन देने वाले पहले रजिस्ट्रेशन, प्रोसेसिंग या सिक्योरिटी फ़ीस नहीं माँगते।",
    "Promises guaranteed or very high returns": "पक्के या बहुत ज़्यादा मुनाफ़े का वादा करता है",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "कोई भी कानूनी निवेश तय ऊँचे मुनाफ़े की गारंटी नहीं देता। 'पैसा डबल' वाले ऑफ़र स्कैम हैं।",
    "Offers easy money for simple online tasks": "आसान ऑनलाइन कामों के बदले आसान कमाई का ऑफ़र देता है",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'वीडियो लाइक करो / होटल को रेटिंग दो और कमाओ' वाली पार्ट-टाइम नौकरियाँ छोटे भुगतान से शुरू होती हैं, फिर पैसे जमा करवाती हैं।",
    "Asks for payment by gift card or crypto": "गिफ़्ट कार्ड या क्रिप्टो से भुगतान माँगता है",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "गिफ़्ट कार्ड और क्रिप्टो के भुगतान वापस नहीं होते। असली कारोबार इन्हें नहीं माँगते।",
    "Threatens to cut your electricity, gas or phone tonight": "आज रात आपकी बिजली, गैस या फ़ोन काटने की धमकी देता है",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'आज रात बिजली कट जाएगी, इस अधिकारी को कॉल करें' वाले नकली मैसेज रिमोट कंट्रोल और पेमेंट स्कैम तक ले जाते हैं।",
    "Offers a refund or cashback through a link": "लिंक से रिफ़ंड या कैशबैक का ऑफ़र देता है",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "नकली रिफ़ंड और कैशबैक ऑफ़र ऐसे पेज पर ले जाते हैं जो कार्ड की जानकारी चुराते हैं या उल्टा भुगतान शुरू कर देते हैं।",
    "Asks you to keep it secret": "इसे गुप्त रखने को कहता है",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "परिवार, बैंक या पुलिस को न बताने को कहना स्कैम का पक्का संकेत है।",
    "Offers an instant or pre-approved loan out of the blue": "अचानक तुरंत या पहले से मंज़ूर लोन का ऑफ़र देता है",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "गैरकानूनी लोन ऐप तुरंत लोन का लालच देते हैं, फिर लोगों को परेशान करते हैं और उनके कॉन्टैक्ट्स और फ़ोटो का गलत इस्तेमाल करते हैं।",
    "Asks for Aadhaar, PAN or bank details": "आधार, PAN या बैंक की जानकारी माँगता है",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "अनजान लोगों को पहचान के दस्तावेज़ या बैंक की जानकारी देने से आपके नाम पर लोन और खाते खुल सकते हैं।",
    # --- calls
    "The caller asked for an OTP": "कॉल करने वाले ने OTP माँगा",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "किसी बैंक, कंपनी या अधिकारी को कभी आपका OTP नहीं चाहिए। इसे बताने से वे पैसे या आपका अकाउंट ले सकते हैं।",
    "The caller asked for a PIN or password": "कॉल करने वाले ने PIN या पासवर्ड माँगा",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "कोई भी सच्चा व्यक्ति फ़ोन पर आपका UPI PIN, ATM PIN या पासवर्ड नहीं माँगता।",
    "The caller asked for card details": "कॉल करने वाले ने कार्ड की जानकारी माँगी",
    "Card number, expiry and CVV together let anyone make payments.": "कार्ड नंबर, एक्सपायरी और CVV साथ हों, तो कोई भी भुगतान कर सकता है।",
    "The caller asked you to install an app": "कॉल करने वाले ने ऐप डालने को कहा",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "स्क्रीन शेयर करने वाले ऐप कॉल करने वाले को आपके फ़ोन और बैंक ऐप का कंट्रोल दे देते हैं।",
    "The caller asked you to pay or transfer money": "कॉल करने वाले ने पैसे भेजने या ट्रांसफ़र करने को कहा",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "कॉल पर अचानक पैसे माँगना धोखाधड़ी की पहचान है।",
    "The caller asked for Aadhaar, PAN or bank details": "कॉल करने वाले ने आधार, PAN या बैंक की जानकारी माँगी",
    "These can be misused to open loans or accounts in your name.": "इनसे आपके नाम पर लोन या खाते खोलने का गलत इस्तेमाल हो सकता है।",
    "The caller told you not to hang up": "कॉल करने वाले ने फ़ोन न काटने को कहा",
    "Keeping you on the line stops you from checking with anyone else.": "आपको लाइन पर बनाए रखने से आप किसी और से पूछ नहीं पाते।",
    "The caller demanded a video call": "कॉल करने वाले ने वीडियो कॉल पर आने को कहा",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'डिजिटल अरेस्ट' स्कैम में नकली वर्दी और दफ़्तर के साथ वीडियो कॉल होते हैं।",
    "The caller rushed you": "कॉल करने वाले ने जल्दबाज़ी करवाई",
    "Rushing you is meant to stop you from thinking or checking.": "जल्दबाज़ी इसलिए करवाई जाती है ताकि आप सोच या जाँच न सकें।",
    "The caller threatened arrest or legal action": "कॉल करने वाले ने गिरफ़्तारी या कानूनी कार्रवाई की धमकी दी",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "पुलिस और एजेंसियाँ फ़ोन पर गिरफ़्तारी की धमकी नहीं देतीं, न केस बंद करने के लिए पैसे माँगती हैं।",
    "The caller threatened to block your account or SIM": "कॉल करने वाले ने खाता या SIM बंद करने की धमकी दी",
    "Threats of blocking are used to create panic.": "बंद करने की धमकी घबराहट पैदा करने के लिए दी जाती है।",
    "The caller told you to keep it secret": "कॉल करने वाले ने बात गुप्त रखने को कहा",
    "Being told not to tell anyone is a strong sign of a scam.": "किसी को न बताने को कहना स्कैम का पक्का संकेत है।",
    "The caller said you won something": "कॉल करने वाले ने कहा कि आपने कुछ जीता है",
    "Prize calls end with a fee or a request for details.": "इनाम वाले कॉल आख़िर में फ़ीस या जानकारी माँगते हैं।",
    "Matches a common impersonation scam": "किसी और के नाम से होने वाले आम स्कैम से मेल खाता है",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "कोई खुद को बैंक, पुलिस या टेलीकॉम कंपनी बताकर OTP, पैसे, ऐप या वीडियो कॉल माँगे, तो यह किसी और के नाम से होने वाली धोखाधड़ी का आम तरीका है।",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "अगर आपने पैसे दे दिए या OTP बता दिया, तो तुरंत बैंक को कॉल करें, फिर 1930 पर कॉल करें।",
    "Block the sender and report the message as spam in your messaging app.": "भेजने वाले को ब्लॉक करें और अपने मैसेजिंग ऐप में मैसेज को स्पैम के रूप में रिपोर्ट करें।",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "अगर आपने उनके कहने पर कोई ऐप डाला, तो उसे अभी हटाएँ, फिर किसी दूसरे डिवाइस से अपने बैंकिंग पासवर्ड बदलें।",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "कॉल खत्म करें। आप किसी का भी फ़ोन काट सकते हैं, चाहे वे खुद को पुलिस या बैंक बताएँ।",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "उस संस्था को उसकी आधिकारिक वेबसाइट, अपने कार्ड या पासबुक पर लिखे नंबर पर खुद कॉल करें।",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "अगर कुछ भी गड़बड़ लगा, तो कॉल करने वाले की बात मानने से पहले उस संस्था के आधिकारिक नंबर पर खुद कॉल करें।",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "जवाब न दें, लिंक पर क्लिक न करें, मैसेज में दिए नंबर पर कॉल न करें, और OTP, PIN या दस्तावेज़ न बताएँ।",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "अगर यह किसी कंपनी या बैंक के नाम से है, तो उनके आधिकारिक ऐप या वेबसाइट से खुद संपर्क करें।",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "अगर आपको इसकी उम्मीद नहीं थी, तो कुछ करने से पहले भेजने वाले से किसी और तरीके से पुष्टि करें।",
    "Your description": "आपका बताया हुआ",
    "Scam pattern rules": "स्कैम के तरीकों के नियम",
    "Contains a link": "इसमें एक लिंक है",
    "Links in unexpected messages deserve extra care.": "अनचाहे मैसेज में आए लिंक के साथ ज़्यादा सावधानी ज़रूरी है।",
    "Payment details found": "भुगतान की जानकारी मिली",
    "Mentions a UPI ID": "इसमें एक UPI ID है",
    "Contact details found": "संपर्क की जानकारी मिली",
    "Asks you to contact a phone number": "किसी फ़ोन नंबर पर संपर्क करने को कहता है",
    "Asks you to pay a personal UPI ID": "किसी निजी UPI ID पर भुगतान करने को कहता है",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "किसी व्यक्ति की UPI ID पर भेजा गया पैसा आसानी से वापस नहीं होता। असली कंपनियाँ आधिकारिक, जाँचे जा सकने वाले तरीकों से पैसे लेती हैं।",
    "The link in this message has warning signs.": "इस मैसेज के लिंक में चेतावनी के संकेत हैं।",
    # --- risk engine
    "Some sources were unavailable.": "कुछ स्रोत उपलब्ध नहीं थे।",
    "A threat-intelligence source reported this as harmful.": "खतरों की जानकारी देने वाले एक स्रोत ने इसे हानिकारक बताया।",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "इसे सिर्फ़ ChakraView के अपने स्कैम-तरीकों वाले नियमों ने जाँचा है, और वे नई चालें चूक सकते हैं।",
    "Only the first part of a long input was checked.": "लंबे टेक्स्ट का सिर्फ़ पहला हिस्सा जाँचा गया।",
    "The input was longer than our limit, so only the first part was checked.": "टेक्स्ट हमारी सीमा से लंबा था, इसलिए सिर्फ़ पहला हिस्सा जाँचा गया।",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "कोई जाना-पहचाना खतरा न मिलने का मतलब यह नहीं कि कुछ सुरक्षित है। हर दिन नए स्कैम आते हैं।",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "अपने-आप होने वाली जाँच गलत हो सकती है। शक हो तो किसी आधिकारिक माध्यम से पुष्टि करें।",
    "No reputation source could check this.": "कोई भी साख वाला स्रोत इसे जाँच नहीं सका।",
    "Built-in rules can miss new or unusual scams.": "हमारे नियम नए या अनोखे स्कैम चूक सकते हैं।",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "राष्ट्रीय साइबर अपराध हेल्पलाइन (धोखाधड़ी में पैसे जाने पर: जितनी जल्दी हो सके कॉल करें)",
    "National Cyber Crime Reporting Portal": "राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "अनुरोध समझ नहीं आया।",
        "Please sign in to continue.": "आगे बढ़ने के लिए साइन इन करें।",
        "You don't have permission to do that.": "आपको यह करने की अनुमति नहीं है।",
        "We couldn't find what you were looking for.": "आप जो ढूँढ रहे थे, वह हमें नहीं मिला।",
        "That action isn't supported here.": "यहाँ यह काम नहीं हो सकता।",
        "That conflicts with the current state. Please refresh and try again.": "यह मौजूदा स्थिति से मेल नहीं खाता। पेज रीफ़्रेश करके फिर से कोशिश करें।",
        "That's too large to process.": "यह इतना बड़ा है कि जाँचा नहीं जा सकता।",
        "That file or content type isn't supported.": "यह फ़ाइल या सामग्री का प्रकार नहीं चलता।",
        "Some of the details need fixing.": "कुछ जानकारी ठीक करनी होगी।",
        "Too many requests. Please wait a little and try again.": "बहुत ज़्यादा अनुरोध। थोड़ा रुककर फिर से कोशिश करें।",
        "We couldn't run any checks right now. Please try again later.": "हम अभी कोई जाँच नहीं कर पाए। थोड़ी देर बाद फिर से कोशिश करें।",
        "Something went wrong on our side. Please try again.": "हमारी तरफ़ से कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।",
        "Please paste a web address.": "कृपया कोई वेब पता चिपकाएँ।",
        "That web address is too long to check.": "यह वेब पता जाँचने के लिए बहुत लंबा है।",
        "A web address can't contain spaces.": "वेब पते में खाली जगह नहीं हो सकती।",
        "That isn't a web address. It's a type of link we never open.": "यह वेब पता नहीं है। यह ऐसा लिंक है जिसे हम कभी नहीं खोलते।",
        "Added https:// because no scheme was given.": "शुरुआत में https:// जोड़ा गया, क्योंकि वह नहीं दिया गया था।",
        "Only http and https web addresses can be checked.": "सिर्फ़ http और https वाले वेब पते जाँचे जा सकते हैं।",
        "That web address is missing a website name.": "इस वेब पते में वेबसाइट का नाम नहीं है।",
        "Ignored the part after '#', which never reaches the website.": "'#' के बाद वाला हिस्सा छोड़ दिया गया, जो कभी वेबसाइट तक पहुँचता ही नहीं।",
        "That doesn't look like a valid web address.": "यह सही वेब पता नहीं लग रहा।",
        "That website name isn't valid.": "वेबसाइट का यह नाम सही नहीं है।",
        "An account with this email already exists. Try signing in instead.": "इस ईमेल से अकाउंट पहले से है। इसकी जगह साइन इन करके देखें।",
        "Don't include your email name in your password.": "पासवर्ड में अपने ईमेल का नाम न रखें।",
        "If an account exists for that email, we've sent a link to reset the password.": "अगर उस ईमेल का अकाउंट है, तो हमने पासवर्ड रीसेट करने का लिंक भेज दिया है।",
        "That email and password don't match. Please try again.": "ईमेल और पासवर्ड मेल नहीं खाते। कृपया फिर से कोशिश करें।",
        "That password is too easy to guess. Try a few random words together.": "इस पासवर्ड का अंदाज़ा लगाना बहुत आसान है। कुछ बेमेल शब्द एक साथ आज़माएँ।",
        "That password isn't right.": "यह पासवर्ड सही नहीं है।",
        "This request came from another website.": "यह अनुरोध किसी दूसरी वेबसाइट से आया।",
        "This reset link has expired or was already used. Request a new one.": "यह रीसेट लिंक पुराना हो गया है या पहले इस्तेमाल हो चुका है। नया लिंक मँगवाएँ।",
        "This reset link isn't valid. Request a new one.": "यह रीसेट लिंक सही नहीं है। नया लिंक मँगवाएँ।",
        "This result is too old to save. Run the check again, then save it.": "यह नतीजा सेव करने के लिए बहुत पुराना है। जाँच फिर से करें, फिर सेव करें।",
        "Your current password isn't right.": "आपका मौजूदा पासवर्ड सही नहीं है।",
        "Your session security check failed. Please refresh the page.": "आपके सेशन की सुरक्षा जाँच नहीं हो सकी। कृपया पेज रीफ़्रेश करें।",
        "This confirmation link isn't valid. Request a new one.": "यह पुष्टि लिंक सही नहीं है। नया लिंक मँगवाएँ।",
        "This confirmation link has expired or was already used. Request a new one.": "यह पुष्टि लिंक पुराना हो गया है या पहले इस्तेमाल हो चुका है। नया लिंक मँगवाएँ।",
        "Your email is already confirmed.": "आपका ईमेल पहले ही पुष्ट हो चुका है।",
        "We've sent a confirmation link to your email.": "हमने आपके ईमेल पर पुष्टि लिंक भेज दिया है।",
    }
)

# English with {placeholders} -> Hindi. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "बहुत ज़्यादा अनुरोध। {n} सेकंड बाद फिर से कोशिश करें।",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "बहुत ज़्यादा अनुरोध। {n} मिनट बाद फिर से कोशिश करें।",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "बहुत ज़्यादा अनुरोध। {n} घंटे बाद फिर से कोशिश करें।",
    ),
    ("Use at least {n} characters.", "कम से कम {n} अक्षर रखें।"),
    ("Use at most {n} characters.", "ज़्यादा से ज़्यादा {n} अक्षर रखें।"),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "“.{suffix}” वाला अंत इस्तेमाल करता है, जिसे ठग अक्सर रजिस्टर करते हैं",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}” का नाम लेता है, पर उसकी आधिकारिक वेबसाइट नहीं है",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "पते में “{brand}” लिखा है, पर असली वेबसाइट {reg} है। {brand2} की आधिकारिक साइटों में {sites} शामिल हैं।",
    ),
    ("Looks like {d} but isn't", "{d} जैसा दिखता है, पर है नहीं"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}” की स्पेलिंग {brand} की असली वेबसाइट ({d}) जैसी बनाई गई है। मिलते-जुलते नाम फ़िशिंग की आम चाल हैं।",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words} जैसे शब्द उन फ़िशिंग लिंक में आम हैं जो आपकी जानकारी माँगते हैं।",
    ),
    ("Listed by {name}", "{name} की सूची में है"),
    ("{name} reports this address as {category}.", "{name} इस पते को {category} बताता है।"),
    ("Reported as {category}", "{category} बताया गया"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name} तक पहुँच नहीं हो सकी, इसलिए उसके नतीजे शामिल नहीं हैं।",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name} ने समय पर जवाब नहीं दिया, इसलिए उसके नतीजे शामिल नहीं हैं।",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} अभी इस सर्वर पर चालू नहीं है, इसलिए उसके नतीजे शामिल नहीं हैं।",
    ),
    ("Contains a risky link ({site})", "इसमें एक जोखिम वाला लिंक है ({site})"),
    ("Link to {site}: {cls}", "{site} का लिंक: {cls}"),
    ("Caller claimed to be: {who}", "कॉल करने वाले ने खुद को बताया: {who}"),
    ("Phone call · caller claimed {who}", "फ़ोन कॉल · कॉल करने वाले ने खुद को बताया {who}"),
    ("{label} · {n} characters", "{label} · {n} अक्षर"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "फ़िशिंग",
    "malware": "मालवेयर",
    "harmful": "हानिकारक",
    "unwanted software": "अनचाहा सॉफ़्टवेयर",
    "harmful app": "हानिकारक ऐप",
    "previously malware": "पहले मालवेयर वाला",
    "critical": "बहुत ज़्यादा खतरा",
    "high": "ज़्यादा खतरा",
    "medium": "मध्यम खतरा",
    "low": "कम खतरा",
    "no known threat": "कोई जाना-पहचाना खतरा नहीं",
    "unable to verify": "जाँच नहीं हो सकी",
    "bank": "बैंक",
    "police or government": "पुलिस या सरकार",
    "courier": "कूरियर",
    "telecom": "फ़ोन कंपनी",
    "customer support": "कस्टमर सपोर्ट",
    "investment": "निवेश सलाहकार",
    "employer": "नौकरी देने वाली कंपनी",
    "family or friend": "परिवार या दोस्त",
    "other": "कोई और",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp मैसेज",
    "Email": "ईमेल",
    "Job offer": "नौकरी का ऑफ़र",
    "Loan offer": "लोन का ऑफ़र",
    "Investment offer": "निवेश का ऑफ़र",
    "Prize or lottery message": "इनाम या लॉटरी वाला मैसेज",
    "Shopping offer": "शॉपिंग ऑफ़र",
    "Donation request": "दान की माँग",
    "Payment request": "पेमेंट की माँग",
    "Phone call": "फ़ोन कॉल",
    "Message": "मैसेज",
}

_KIND = {
    "sms": "यह SMS",
    "whatsapp": "यह WhatsApp मैसेज",
    "email": "यह ईमेल",
    "job": "नौकरी का यह ऑफ़र",
    "loan": "लोन का यह ऑफ़र",
    "investment": "निवेश का यह ऑफ़र",
    "lottery": "इनाम या लॉटरी वाला यह मैसेज",
    "shopping": "यह शॉपिंग ऑफ़र",
    "donation": "दान की यह माँग",
    "payment": "पेमेंट की यह माँग",
    "call": "यह फ़ोन कॉल",
    "other": "यह मैसेज",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Hindi from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"इस लिंक में स्कैम के पक्के संकेत हैं ({top_one or 'नीचे देखें'})। इसे न खोलें और कोई जानकारी न डालें।"
            case "high":
                return f"इस लिंक में गंभीर चेतावनी के संकेत हैं: {top_one or 'नीचे देखें'}। इसे स्कैम मानकर चलें।"
            case "medium":
                return "इस लिंक में कुछ चेतावनी के संकेत हैं। सावधान रहें, और इस्तेमाल से पहले भेजने वाले से किसी और तरीके से पुष्टि करें।"
            case "low":
                return f"{site} में हमें हल्के चेतावनी संकेत मिले, पर हमारी जाँच अधूरी है। सावधान रहें।"
            case "unable_to_verify":
                return f"हम अभी {site} को किसी खतरे की सूची से नहीं मिला पाए, और इसके पते में कोई साफ़ चाल नहीं दिखी। इसका मतलब यह नहीं कि यह सुरक्षित है।"
            case _:
                return f"हमारी जाँच में {site} के साथ कोई जानी-पहचानी समस्या नहीं मिली। यह सुरक्षित होने की गारंटी नहीं है।"
    kind = _KIND.get(a.context, "यह मैसेज")
    match cls:
        case "critical":
            action = (
                "फ़ोन काटें, और कुछ भी न दें, न बताएँ।"
                if a.context == "call"
                else "जवाब न दें, पैसे न भेजें, कुछ भी न बताएँ।"
            )
            return f"{kind} जाने-पहचाने स्कैम के तरीकों से मेल खाता है: {top_two}। {action}"
        case "high":
            return f"{kind} में स्कैम के गंभीर संकेत हैं: {top_two}।"
        case "medium":
            return f"{kind} में कुछ चेतावनी के संकेत हैं ({top_two})। कुछ करने से पहले किसी आधिकारिक माध्यम से पुष्टि करें।"
        case "low":
            return f"{kind} में एक हल्का चेतावनी संकेत मिला। सावधान रहें और पक्का न हो तो पुष्टि करें।"
        case "unable_to_verify":
            return f"हम {kind} पूरी तरह नहीं जाँच पाए।"
        case _:
            return f"हमारे नियमों को {kind} में स्कैम के आम तरीके नहीं मिले। यह असली होने की गारंटी नहीं है।"
