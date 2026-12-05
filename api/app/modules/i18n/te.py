"""Telugu text for check results. Keys are the exact English the engines write.

Same keys as hi.py. When an engine sentence changes, update every language file;
tests/test_i18n.py fails if an evaluation input leaves English behind.
"""

from app.modules.risk.schemas import Assessment

JOIN = ", "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "వెబ్ చిరునామా తనిఖీ",
    "Uses a bare number address instead of a website name": "వెబ్‌సైట్ పేరు బదులు కేవలం నంబర్ చిరునామా వాడుతోంది",
    "Real banks, shops and government sites use names, not raw IP addresses.": "నిజమైన బ్యాంకులు, షాపులు, ప్రభుత్వ సైట్‌లు పేర్లు వాడతాయి, కేవలం IP నంబర్ చిరునామాలు కాదు.",
    "Hides the real website behind an '@'": "'@' వెనుక నిజమైన వెబ్‌సైట్‌ను దాస్తోంది",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@' ముందున్నదంతా మీ బ్రౌజర్ పట్టించుకోదు. నమ్మకమైన పేరు చూపిస్తూ మిమ్మల్ని వేరే చోటికి పంపడానికి మోసగాళ్ళు దీన్ని వాడతారు.",
    "Shortened link hides the real destination": "చిన్నదిగా చేసిన లింక్ నిజమైన గమ్యాన్ని దాస్తుంది",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "లింక్ షార్ట్‌నర్‌లు సరైన కారణాలకూ వాడతారు, కానీ మీరు నిజంగా ఎక్కడికి చేరతారో అవి దాస్తాయి. చిన్న లింక్ నుండి మాత్రమే చివరి వెబ్‌సైట్‌ను మేం చూడలేం.",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "చాలా నిజమైన సైట్‌లు కూడా దీన్ని వాడతాయి, కాబట్టి ఒక్కటిగా ఇది బలహీనమైన ప్రమాద సంకేతం మాత్రమే.",
    "Unusually long chain of names before the real website": "నిజమైన వెబ్‌సైట్ ముందు అసాధారణంగా పొడవైన పేర్ల గొలుసు",
    "Long chains are sometimes used to push the real website name out of view on phones.": "ఫోన్‌లలో నిజమైన వెబ్‌సైట్ పేరు కనిపించకుండా నెట్టడానికి పొడవైన గొలుసులు కొన్నిసార్లు వాడతారు.",
    "Uses words that pressure you to log in or verify": "లాగిన్ లేదా వెరిఫై చేయమని ఒత్తిడి చేసే పదాలు వాడుతోంది",
    "Not a secure (https) address": "సురక్షితమైన (https) చిరునామా కాదు",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http పేజీలో మీరు టైప్ చేసేది దారిలోనే చదవవచ్చు. దానిపై ఎప్పుడూ పాస్‌వర్డ్‌లు, OTPలు లేదా కార్డ్ వివరాలు ఎంటర్ చేయకండి.",
    "Uses an unusual network port": "అసాధారణమైన నెట్‌వర్క్ పోర్ట్ వాడుతోంది",
    "Normal websites rarely need a port number in the address.": "సాధారణ వెబ్‌సైట్‌ల చిరునామాలో పోర్ట్ నంబర్ అరుదుగా అవసరం.",
    "Very long, hard-to-read address": "చాలా పొడవైన, చదవడానికి కష్టమైన చిరునామా",
    "Long addresses can hide where a link really goes.": "పొడవైన చిరునామాలు లింక్ నిజంగా ఎక్కడికి వెళ్తుందో దాచగలవు.",
    "Mixes letters from different alphabets": "వేర్వేరు లిపుల అక్షరాలను కలుపుతోంది",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "కొన్ని అక్షరాలు ఒకేలా కనిపిస్తాయి కానీ వేరే లిపివి, నిజమైన వెబ్‌సైట్ పేరును అనుకరించే పాత పద్ధతి.",
    "Uses non-English characters in the website name": "వెబ్‌సైట్ పేరులో ఇంగ్లీష్ కాని అక్షరాలు వాడుతోంది",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "చాలా సైట్‌లకు ఇది సరైనదే, కానీ తెలిసిన పేర్లను అనుకరించడానికి కూడా వాడవచ్చు.",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "మేం వెబ్‌సైట్‌ను తెరవం, కాబట్టి పేజీ ఏం చూపిస్తుందో లేదా ఎక్కడికి మళ్ళిస్తుందో చూడలేం.",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "ఈ లింక్ తెరవకండి, దానిపై పాస్‌వర్డ్‌లు, OTPలు, PINలు లేదా కార్డ్ వివరాలు ఎంటర్ చేయకండి.",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "ఇప్పటికే వివరాలు ఎంటర్ చేసినా లేదా చెల్లించినా, కార్డ్ లేదా అధికారిక యాప్‌లోని నంబర్‌తో బ్యాంక్‌కి కాల్ చేసి, తర్వాత 1930కి కాల్ చేయండి.",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "ఇది వచ్చిన మెసేజ్‌పై ఫిర్యాదు చేసి తొలగించండి. తెలిసినవారి నుండి వచ్చి ఉంటే వాళ్ళను హెచ్చరించండి.",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "ఈ లింక్ ఊహించకపోతే, వాడే ముందు పంపినవారితో వేరే మార్గంలో (కాల్ చేసి) నిర్ధారించుకోండి.",
    "Type well-known website addresses yourself instead of following links.": "ప్రముఖ వెబ్‌సైట్ చిరునామాలను లింక్‌ల ద్వారా కాకుండా మీరే టైప్ చేయండి.",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "మీ బ్యాంక్ లేదా UPI యాప్‌లోనే చెల్లించండి. డబ్బు పొందడానికి UPI PIN ఎంటర్ చేయాల్సిన అవసరం ఎప్పుడూ లేదు.",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "ఒక షాప్ గురించి ఖచ్చితంగా తెలియకపోతే క్యాష్ ఆన్ డెలివరీ లేదా ప్రముఖ మార్కెట్‌ప్లేస్ ఎంచుకోండి.",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "డబ్బు పొందడానికి QR కోడ్ స్కాన్ చేయమనడం ఎప్పుడూ మోసమే. QR కోడ్‌లు చెల్లించడానికి మాత్రమే.",
    "Not on this threat list": "ఈ ప్రమాద జాబితాలో లేదు",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN లేదా కార్డ్ కోడ్ అడుగుతోంది",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "ఏ నిజమైన బ్యాంక్, యాప్ లేదా అధికారీ OTP, UPI PIN, MPIN లేదా CVV చెప్పమని ఎప్పుడూ అడగరు.",
    "Says you must enter your PIN to receive money": "డబ్బు పొందడానికి PIN ఎంటర్ చేయాలంటోంది",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "డబ్బు పొందడానికి UPI PIN లేదా QR స్కాన్ ఎప్పుడూ అవసరం లేదు. PIN ఎంటర్ చేస్తే డబ్బు బయటకు వెళ్తుంది.",
    "Threatens to block your account, card, SIM or KYC": "మీ ఖాతా, కార్డ్, SIM లేదా KYC బ్లాక్ చేస్తామని బెదిరిస్తోంది",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "మీరు ఆలోచించకుండా స్పందించేలా మోసగాళ్ళు 'KYC గడువు ముగిసింది' లేదా 'ఖాతా బ్లాక్' మెసేజ్‌లతో భయం పుట్టిస్తారు.",
    "Pushes you to act immediately": "వెంటనే స్పందించమని తొందరపెడుతోంది",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'ఇప్పుడే' లేదా 'కొన్ని గంటల్లో' అనే ఒత్తిడి మీరు తనిఖీ చేయకుండా ఆపడానికే.",
    "Asks you to install a screen-sharing or remote-control app": "స్క్రీన్ షేరింగ్ లేదా రిమోట్ కంట్రోల్ యాప్ ఇన్‌స్టాల్ చేయమంటోంది",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk లేదా TeamViewer లాంటి యాప్‌లతో వేరొకరు మీ ఫోన్‌ను, మీ బ్యాంక్ యాప్‌లతో సహా, చూడవచ్చు, నడపవచ్చు.",
    "Asks you to install an app from a link (APK file)": "లింక్ (APK ఫైల్) నుండి యాప్ ఇన్‌స్టాల్ చేయమంటోంది",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "ఫైళ్ళు లేదా లింక్‌లుగా పంపే యాప్‌లు (Play Store నుండి కాదు), భారతీయ ఫోన్‌లను స్వాధీనం చేసుకుని OTPలు చదవడానికి మోసగాళ్ళ ప్రధాన మార్గం.",
    "Claims police, CBI, customs or a court is after you": "పోలీస్, CBI, కస్టమ్స్ లేదా కోర్టు మీ వెంట పడిందని చెబుతోంది",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'డిజిటల్ అరెస్ట్', నకిలీ పోలీస్/CBI/కస్టమ్స్ కాల్‌లు మోసాలు. నిజమైన సంస్థలు కేసు పరిష్కరించడానికి డబ్బు లేదా వీడియో కాల్ ఎప్పుడూ అడగవు.",
    "Claims a parcel is held, seized or undeliverable": "పార్సిల్ ఆపబడిందని, జప్తు చేయబడిందని లేదా డెలివరీ కాదని చెబుతోంది",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "నకిలీ కొరియర్, ఇండియా పోస్ట్ మెసేజ్‌లు లింక్ ద్వారా 'చిరునామా అప్‌డేట్ చేయమని' లేదా చిన్న ఫీజు కట్టమని అడుగుతాయి.",
    "Says you've won a prize, lottery or lucky draw": "మీరు బహుమతి, లాటరీ లేదా లక్కీ డ్రా గెలిచారని చెబుతోంది",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "మీరు పాల్గొనని పోటీలో గెలవలేరు. 'విజేతలను' ఫీజు లేదా వివరాలు అడుగుతారు.",
    "Asks for a fee before you get a job, loan or prize": "ఉద్యోగం, లోన్ లేదా బహుమతి ముందు ఫీజు అడుగుతోంది",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "నిజమైన యజమానులు, రుణదాతలు ముందుగా రిజిస్ట్రేషన్, ప్రాసెసింగ్ లేదా సెక్యూరిటీ ఫీజు అడగరు.",
    "Promises guaranteed or very high returns": "హామీ ఉన్న లేదా చాలా ఎక్కువ లాభాలు ఇస్తామంటోంది",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "ఏ చట్టబద్ధమైన పెట్టుబడీ స్థిరమైన అధిక లాభాలకు హామీ ఇవ్వదు. 'డబ్బు రెట్టింపు' ఆఫర్‌లు మోసాలు.",
    "Offers easy money for simple online tasks": "సులభమైన ఆన్‌లైన్ పనులకు సులభ సంపాదన ఇస్తామంటోంది",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'వీడియోలు లైక్ చేయండి / హోటళ్ళకు రేటింగ్ ఇవ్వండి, సంపాదించండి' పార్ట్‌టైమ్ ఉద్యోగాలు చిన్న చెల్లింపులతో మొదలై, తర్వాత డబ్బు డిపాజిట్ చేయమంటాయి.",
    "Asks for payment by gift card or crypto": "గిఫ్ట్ కార్డ్ లేదా క్రిప్టోలో చెల్లింపు అడుగుతోంది",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "గిఫ్ట్ కార్డ్, క్రిప్టో చెల్లింపులు తిరిగి రావు. నిజమైన వ్యాపారాలు వాటిని అడగవు.",
    "Threatens to cut your electricity, gas or phone tonight": "ఈ రాత్రి మీ కరెంట్, గ్యాస్ లేదా ఫోన్ కట్ చేస్తామని బెదిరిస్తోంది",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'ఈ రాత్రి కరెంట్ కట్ అవుతుంది, ఈ అధికారికి కాల్ చేయండి' లాంటి నకిలీ మెసేజ్‌లు రిమోట్ కంట్రోల్, చెల్లింపు మోసాలకు దారితీస్తాయి.",
    "Offers a refund or cashback through a link": "లింక్ ద్వారా రీఫండ్ లేదా క్యాష్‌బ్యాక్ ఇస్తామంటోంది",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "నకిలీ రీఫండ్, క్యాష్‌బ్యాక్ ఆఫర్‌లు కార్డ్ వివరాలు దొంగిలించే లేదా బదులుగా చెల్లింపు మొదలుపెట్టే పేజీలకు తీసుకెళ్తాయి.",
    "Asks you to keep it secret": "దీన్ని రహస్యంగా ఉంచమంటోంది",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "కుటుంబానికి, బ్యాంక్‌కి లేదా పోలీసులకు చెప్పొద్దనడం మోసానికి బలమైన సంకేతం.",
    "Offers an instant or pre-approved loan out of the blue": "అకస్మాత్తుగా తక్షణ లేదా ముందే ఆమోదించిన లోన్ ఇస్తామంటోంది",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "అక్రమ లోన్ యాప్‌లు తక్షణ లోన్‌లతో ప్రజలను ఆకర్షించి, తర్వాత వేధిస్తాయి, వాళ్ళ కాంటాక్ట్‌లు, ఫోటోలను దుర్వినియోగం చేస్తాయి.",
    "Asks for Aadhaar, PAN or bank details": "ఆధార్, PAN లేదా బ్యాంక్ వివరాలు అడుగుతోంది",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "తెలియనివారికి గుర్తింపు పత్రాలు లేదా బ్యాంక్ వివరాలు ఇస్తే మీ పేరుతో లోన్‌లు, ఖాతాలు తెరవవచ్చు.",
    # --- calls
    "The caller asked for an OTP": "కాలర్ OTP అడిగారు",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "ఏ బ్యాంక్, కంపెనీ లేదా అధికారికీ మీ OTP ఎప్పుడూ అవసరం లేదు. దాన్ని చెబితే వాళ్ళు డబ్బు లేదా మీ ఖాతా తీసుకోవచ్చు.",
    "The caller asked for a PIN or password": "కాలర్ PIN లేదా పాస్‌వర్డ్ అడిగారు",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "నిజమైన ఎవరూ ఫోన్‌లో మీ UPI PIN, ATM PIN లేదా పాస్‌వర్డ్‌లు అడగరు.",
    "The caller asked for card details": "కాలర్ కార్డ్ వివరాలు అడిగారు",
    "Card number, expiry and CVV together let anyone make payments.": "కార్డ్ నంబర్, గడువు తేదీ, CVV కలిస్తే ఎవరైనా చెల్లింపులు చేయవచ్చు.",
    "The caller asked you to install an app": "కాలర్ యాప్ ఇన్‌స్టాల్ చేయమన్నారు",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "స్క్రీన్ షేరింగ్ యాప్‌లు కాలర్‌కి మీ ఫోన్, బ్యాంక్ యాప్‌లపై నియంత్రణ ఇస్తాయి.",
    "The caller asked you to pay or transfer money": "కాలర్ డబ్బు చెల్లించమని లేదా బదిలీ చేయమన్నారు",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "కాల్‌లో అనుకోని చెల్లింపు డిమాండ్ మోసానికి గుర్తు.",
    "The caller asked for Aadhaar, PAN or bank details": "కాలర్ ఆధార్, PAN లేదా బ్యాంక్ వివరాలు అడిగారు",
    "These can be misused to open loans or accounts in your name.": "వీటిని దుర్వినియోగం చేసి మీ పేరుతో లోన్‌లు లేదా ఖాతాలు తెరవవచ్చు.",
    "The caller told you not to hang up": "కాలర్ ఫోన్ పెట్టొద్దన్నారు",
    "Keeping you on the line stops you from checking with anyone else.": "మిమ్మల్ని లైన్‌లోనే ఉంచడం వల్ల మీరు ఇంకెవరితోనూ నిర్ధారించుకోలేరు.",
    "The caller demanded a video call": "కాలర్ వీడియో కాల్‌కి పట్టుబట్టారు",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'డిజిటల్ అరెస్ట్' మోసాలు నకిలీ యూనిఫాంలు, ఆఫీసులతో వీడియో కాల్‌లు వాడతాయి.",
    "The caller rushed you": "కాలర్ తొందరపెట్టారు",
    "Rushing you is meant to stop you from thinking or checking.": "తొందరపెట్టడం మీరు ఆలోచించకుండా, తనిఖీ చేయకుండా ఆపడానికే.",
    "The caller threatened arrest or legal action": "కాలర్ అరెస్ట్ లేదా చట్టపరమైన చర్య అని బెదిరించారు",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "పోలీసులు, సంస్థలు ఫోన్‌లో అరెస్ట్ అని బెదిరించరు, కేసు ముగించడానికి డబ్బూ అడగరు.",
    "The caller threatened to block your account or SIM": "కాలర్ మీ ఖాతా లేదా SIM బ్లాక్ చేస్తామని బెదిరించారు",
    "Threats of blocking are used to create panic.": "బ్లాక్ చేస్తామనే బెదిరింపులు భయం పుట్టించడానికే.",
    "The caller told you to keep it secret": "కాలర్ దీన్ని రహస్యంగా ఉంచమన్నారు",
    "Being told not to tell anyone is a strong sign of a scam.": "ఎవరికీ చెప్పొద్దనడం మోసానికి బలమైన సంకేతం.",
    "The caller said you won something": "మీరు ఏదో గెలిచారని కాలర్ చెప్పారు",
    "Prize calls end with a fee or a request for details.": "బహుమతి కాల్‌లు ఫీజు లేదా వివరాల అభ్యర్థనతో ముగుస్తాయి.",
    "Matches a common impersonation scam": "సాధారణ నటన మోసంతో సరిపోలుతోంది",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "బ్యాంక్, పోలీస్ లేదా టెలికాం కంపెనీ అని చెప్పుకుంటూ OTP, డబ్బు, యాప్ లేదా వీడియో కాల్ అడగడం నటన మోసం సాధారణ పద్ధతి.",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "ఇప్పటికే చెల్లించినా లేదా OTP చెప్పినా, వెంటనే బ్యాంక్‌కి కాల్ చేసి, తర్వాత 1930కి కాల్ చేయండి.",
    "Block the sender and report the message as spam in your messaging app.": "పంపినవారిని బ్లాక్ చేసి, మీ మెసేజింగ్ యాప్‌లో మెసేజ్‌ను స్పామ్‌గా రిపోర్ట్ చేయండి.",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "వాళ్ళు చెప్పిన యాప్ ఇన్‌స్టాల్ చేసి ఉంటే, ఇప్పుడే తొలగించి, వేరే పరికరం నుండి మీ బ్యాంకింగ్ పాస్‌వర్డ్‌లు మార్చండి.",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "కాల్ ముగించండి. పోలీస్ లేదా బ్యాంక్ అని చెప్పుకున్నా ఎవరి కాల్ అయినా పెట్టేయవచ్చు.",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "ఆ సంస్థ అధికారిక వెబ్‌సైట్, మీ కార్డ్ లేదా పాస్‌బుక్‌లోని నంబర్‌కి మీరే తిరిగి కాల్ చేయండి.",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "ఏదైనా తేడాగా అనిపిస్తే, కాలర్ చెప్పింది చేసే ముందు ఆ సంస్థ అధికారిక నంబర్‌కి కాల్ చేయండి.",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "జవాబివ్వకండి, లింక్‌లు క్లిక్ చేయకండి, మెసేజ్‌లోని నంబర్లకు కాల్ చేయకండి, OTPలు, PINలు లేదా పత్రాలు ఇవ్వకండి.",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "ఇది ఒక కంపెనీ లేదా బ్యాంక్ నుండి అని చెబితే, వాళ్ళ అధికారిక యాప్ లేదా వెబ్‌సైట్ ద్వారా మీరే సంప్రదించండి.",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "ఇది ఊహించకపోతే, స్పందించే ముందు పంపినవారితో వేరే మార్గంలో నిర్ధారించుకోండి.",
    "Your description": "మీరు చెప్పింది",
    "Scam pattern rules": "మోస పద్ధతుల నియమాలు",
    "Contains a link": "ఒక లింక్ ఉంది",
    "Links in unexpected messages deserve extra care.": "అనుకోని మెసేజ్‌లలోని లింక్‌లతో అదనపు జాగ్రత్త అవసరం.",
    "Payment details found": "చెల్లింపు వివరాలు కనిపించాయి",
    "Mentions a UPI ID": "ఒక UPI IDని పేర్కొంటోంది",
    "Contact details found": "సంప్రదింపు వివరాలు కనిపించాయి",
    "Asks you to contact a phone number": "ఒక ఫోన్ నంబర్‌ను సంప్రదించమంటోంది",
    "Asks you to pay a personal UPI ID": "ఒక వ్యక్తిగత UPI IDకి చెల్లించమంటోంది",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "ఒక వ్యక్తి UPI IDకి చేసిన చెల్లింపులు సులభంగా తిరిగి రావు. నిజమైన కంపెనీలు అధికారిక, ధృవీకరించగల మార్గాల్లో డబ్బు తీసుకుంటాయి.",
    "The link in this message has warning signs.": "ఈ మెసేజ్‌లోని లింక్‌లో ప్రమాద సంకేతాలు ఉన్నాయి.",
    # --- risk engine
    "Some sources were unavailable.": "కొన్ని మూలాలు అందుబాటులో లేవు.",
    "A threat-intelligence source reported this as harmful.": "ఒక ప్రమాద సమాచార మూలం దీన్ని హానికరమని నివేదించింది.",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "దీన్ని ChakraView అంతర్నిర్మిత మోస పద్ధతి నియమాలు మాత్రమే తనిఖీ చేశాయి, అవి కొత్త ఉపాయాలను గమనించకపోవచ్చు.",
    "Only the first part of a long input was checked.": "పొడవైన ఇన్‌పుట్‌లో మొదటి భాగం మాత్రమే తనిఖీ చేయబడింది.",
    "The input was longer than our limit, so only the first part was checked.": "ఇన్‌పుట్ మా పరిమితి కంటే పొడవుగా ఉంది, కాబట్టి మొదటి భాగం మాత్రమే తనిఖీ చేయబడింది.",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "తెలిసిన ప్రమాదం కనిపించకపోవడం ఏదైనా సురక్షితమని రుజువు కాదు. ప్రతిరోజూ కొత్త మోసాలు వస్తాయి.",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "ఆటోమేటిక్ తనిఖీలు తప్పు కావచ్చు. సందేహం ఉంటే అధికారిక మార్గం ద్వారా నిర్ధారించుకోండి.",
    "No reputation source could check this.": "ఏ విశ్వసనీయత మూలం దీన్ని తనిఖీ చేయలేకపోయింది.",
    "Built-in rules can miss new or unusual scams.": "అంతర్నిర్మిత నియమాలు కొత్త లేదా అసాధారణ మోసాలను గమనించకపోవచ్చు.",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "జాతీయ సైబర్ నేరాల హెల్ప్‌లైన్ (మోసంలో డబ్బు పోతే: వీలైనంత త్వరగా కాల్ చేయండి)",
    "National Cyber Crime Reporting Portal": "జాతీయ సైబర్ నేరాల ఫిర్యాదు పోర్టల్",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "అభ్యర్థన అర్థం కాలేదు.",
        "Please sign in to continue.": "కొనసాగడానికి సైన్ ఇన్ చేయండి.",
        "You don't have permission to do that.": "దీన్ని చేయడానికి మీకు అనుమతి లేదు.",
        "We couldn't find what you were looking for.": "మీరు వెతుకుతున్నది దొరకలేదు.",
        "That action isn't supported here.": "ఈ చర్య ఇక్కడ పనిచేయదు.",
        "That conflicts with the current state. Please refresh and try again.": "ఇది ప్రస్తుత స్థితితో విభేదిస్తోంది. పేజీ రిఫ్రెష్ చేసి మళ్ళీ ప్రయత్నించండి.",
        "That's too large to process.": "ఇది ప్రాసెస్ చేయడానికి చాలా పెద్దది.",
        "That file or content type isn't supported.": "ఈ ఫైల్ లేదా విషయ రకం పనిచేయదు.",
        "Some of the details need fixing.": "కొన్ని వివరాలు సరిచేయాలి.",
        "Too many requests. Please wait a little and try again.": "చాలా ఎక్కువ అభ్యర్థనలు. కొంచెం ఆగి మళ్ళీ ప్రయత్నించండి.",
        "We couldn't run any checks right now. Please try again later.": "ఇప్పుడు ఏ తనిఖీలూ చేయలేకపోయాం. తర్వాత మళ్ళీ ప్రయత్నించండి.",
        "Something went wrong on our side. Please try again.": "మా వైపు ఏదో తప్పు జరిగింది. మళ్ళీ ప్రయత్నించండి.",
        "Please paste a web address.": "ఒక వెబ్ చిరునామా పేస్ట్ చేయండి.",
        "That web address is too long to check.": "ఈ వెబ్ చిరునామా తనిఖీ చేయడానికి చాలా పొడవుగా ఉంది.",
        "A web address can't contain spaces.": "వెబ్ చిరునామాలో ఖాళీలు ఉండకూడదు.",
        "That isn't a web address. It's a type of link we never open.": "ఇది వెబ్ చిరునామా కాదు. ఇది మేం ఎప్పుడూ తెరవని రకం లింక్.",
        "Added https:// because no scheme was given.": "ప్రారంభం ఇవ్వనందున https:// జోడించాం.",
        "Only http and https web addresses can be checked.": "http, https వెబ్ చిరునామాలు మాత్రమే తనిఖీ చేయవచ్చు.",
        "That web address is missing a website name.": "ఈ వెబ్ చిరునామాలో వెబ్‌సైట్ పేరు లేదు.",
        "Ignored the part after '#', which never reaches the website.": "వెబ్‌సైట్‌ని ఎప్పుడూ చేరని '#' తర్వాతి భాగాన్ని పట్టించుకోలేదు.",
        "That doesn't look like a valid web address.": "ఇది సరైన వెబ్ చిరునామాలా లేదు.",
        "That website name isn't valid.": "ఈ వెబ్‌సైట్ పేరు సరైనది కాదు.",
        "An account with this email already exists. Try signing in instead.": "ఈ ఈమెయిల్‌తో ఇప్పటికే ఖాతా ఉంది. బదులుగా సైన్ ఇన్ చేసి చూడండి.",
        "Don't include your email name in your password.": "మీ పాస్‌వర్డ్‌లో ఈమెయిల్ పేరు పెట్టకండి.",
        "If an account exists for that email, we've sent a link to reset the password.": "ఆ ఈమెయిల్‌కి ఖాతా ఉంటే, పాస్‌వర్డ్ రీసెట్ చేయడానికి లింక్ పంపాం.",
        "That email and password don't match. Please try again.": "ఈమెయిల్, పాస్‌వర్డ్ సరిపోలడం లేదు. మళ్ళీ ప్రయత్నించండి.",
        "That password is too easy to guess. Try a few random words together.": "ఈ పాస్‌వర్డ్ ఊహించడం చాలా సులభం. సంబంధం లేని కొన్ని పదాలు కలిపి ప్రయత్నించండి.",
        "That password isn't right.": "ఈ పాస్‌వర్డ్ సరైనది కాదు.",
        "This request came from another website.": "ఈ అభ్యర్థన వేరే వెబ్‌సైట్ నుండి వచ్చింది.",
        "This reset link has expired or was already used. Request a new one.": "ఈ రీసెట్ లింక్ గడువు ముగిసింది లేదా ఇప్పటికే వాడబడింది. కొత్తది అడగండి.",
        "This reset link isn't valid. Request a new one.": "ఈ రీసెట్ లింక్ సరైనది కాదు. కొత్తది అడగండి.",
        "This result is too old to save. Run the check again, then save it.": "ఈ ఫలితం సేవ్ చేయడానికి చాలా పాతది. మళ్ళీ తనిఖీ చేసి, తర్వాత సేవ్ చేయండి.",
        "Your current password isn't right.": "మీ ప్రస్తుత పాస్‌వర్డ్ సరైనది కాదు.",
        "Your session security check failed. Please refresh the page.": "మీ సెషన్ భద్రతా తనిఖీ విఫలమైంది. పేజీ రిఫ్రెష్ చేయండి.",
        "This confirmation link isn't valid. Request a new one.": "ఈ నిర్ధారణ లింక్ సరైనది కాదు. కొత్తది అడగండి.",
        "This confirmation link has expired or was already used. Request a new one.": "ఈ నిర్ధారణ లింక్ గడువు ముగిసింది లేదా ఇప్పటికే వాడబడింది. కొత్తది అడగండి.",
        "Your email is already confirmed.": "మీ ఈమెయిల్ ఇప్పటికే నిర్ధారించబడింది.",
        "We've sent a confirmation link to your email.": "మీ ఈమెయిల్‌కి నిర్ధారణ లింక్ పంపాం.",
    }
)

# English with {placeholders} -> Telugu. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "చాలా ఎక్కువ అభ్యర్థనలు. {n} సెకన్లలో మళ్ళీ ప్రయత్నించండి.",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "చాలా ఎక్కువ అభ్యర్థనలు. {n} నిమిషాల్లో మళ్ళీ ప్రయత్నించండి.",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "చాలా ఎక్కువ అభ్యర్థనలు. {n} గంటల్లో మళ్ళీ ప్రయత్నించండి.",
    ),
    ("Use at least {n} characters.", "కనీసం {n} అక్షరాలు వాడండి."),
    ("Use at most {n} characters.", "గరిష్టంగా {n} అక్షరాలు వాడండి."),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "మోసగాళ్ళు తరచూ రిజిస్టర్ చేసే “.{suffix}” ముగింపు వాడుతోంది",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}” పేరు చెబుతోంది, కానీ దాని అధికారిక వెబ్‌సైట్ కాదు",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "చిరునామాలో “{brand}” ఉంది, కానీ నిజమైన వెబ్‌సైట్ {reg}. {brand2} అధికారిక సైట్‌లలో {sites} ఉన్నాయి.",
    ),
    ("Looks like {d} but isn't", "{d}లా కనిపిస్తుంది, కానీ అది కాదు"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}” స్పెల్లింగ్ {brand} నిజమైన వెబ్‌సైట్ ({d})లా ఉండేలా రాశారు. ఒకేలా కనిపించే పేర్లు సాధారణ ఫిషింగ్ ఉపాయం.",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words} లాంటి పదాలు మీ వివరాలు అడిగే ఫిషింగ్ లింక్‌లలో సాధారణం.",
    ),
    ("Listed by {name}", "{name} జాబితాలో ఉంది"),
    ("{name} reports this address as {category}.", "{name} ఈ చిరునామాను {category}గా నివేదిస్తోంది."),
    ("Reported as {category}", "{category}గా నివేదించబడింది"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name}ని చేరుకోలేకపోయాం, కాబట్టి దాని ఫలితాలు చేర్చలేదు.",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name} సమయానికి జవాబివ్వలేదు, కాబట్టి దాని ఫలితాలు చేర్చలేదు.",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} ఈ సర్వర్‌లో ఇంకా సెటప్ కాలేదు, కాబట్టి దాని ఫలితాలు చేర్చలేదు.",
    ),
    ("Contains a risky link ({site})", "ప్రమాదకరమైన లింక్ ఉంది ({site})"),
    ("Link to {site}: {cls}", "{site} లింక్: {cls}"),
    ("Caller claimed to be: {who}", "కాలర్ తాను ఇలా చెప్పుకున్నారు: {who}"),
    ("Phone call · caller claimed {who}", "ఫోన్ కాల్ · కాలర్ చెప్పుకున్నది {who}"),
    ("{label} · {n} characters", "{label} · {n} అక్షరాలు"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "ఫిషింగ్",
    "malware": "మాల్వేర్",
    "harmful": "హానికరం",
    "unwanted software": "అవాంఛిత సాఫ్ట్‌వేర్",
    "harmful app": "హానికరమైన యాప్",
    "previously malware": "గతంలో మాల్వేర్",
    "critical": "అత్యంత ప్రమాదం",
    "high": "అధిక ప్రమాదం",
    "medium": "మధ్యస్థ ప్రమాదం",
    "low": "తక్కువ ప్రమాదం",
    "no known threat": "తెలిసిన ప్రమాదం లేదు",
    "unable to verify": "తనిఖీ చేయలేకపోయాం",
    "bank": "బ్యాంక్",
    "police or government": "పోలీస్ లేదా ప్రభుత్వం",
    "courier": "కొరియర్",
    "telecom": "ఫోన్ కంపెనీ",
    "customer support": "కస్టమర్ సపోర్ట్",
    "investment": "పెట్టుబడి సలహాదారు",
    "employer": "ఉద్యోగం ఇచ్చే కంపెనీ",
    "family or friend": "కుటుంబం లేదా స్నేహితుడు",
    "other": "ఇంకెవరో",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp మెసేజ్",
    "Email": "ఈమెయిల్",
    "Job offer": "ఉద్యోగ ఆఫర్",
    "Loan offer": "లోన్ ఆఫర్",
    "Investment offer": "పెట్టుబడి ఆఫర్",
    "Prize or lottery message": "బహుమతి లేదా లాటరీ మెసేజ్",
    "Shopping offer": "షాపింగ్ ఆఫర్",
    "Donation request": "విరాళ అభ్యర్థన",
    "Payment request": "చెల్లింపు అభ్యర్థన",
    "Phone call": "ఫోన్ కాల్",
    "Message": "మెసేజ్",
}

_KIND = {
    "sms": "ఈ SMS",
    "whatsapp": "ఈ WhatsApp మెసేజ్",
    "email": "ఈ ఈమెయిల్",
    "job": "ఈ ఉద్యోగ ఆఫర్",
    "loan": "ఈ లోన్ ఆఫర్",
    "investment": "ఈ పెట్టుబడి ఆఫర్",
    "lottery": "ఈ బహుమతి లేదా లాటరీ మెసేజ్",
    "shopping": "ఈ షాపింగ్ ఆఫర్",
    "donation": "ఈ విరాళ అభ్యర్థన",
    "payment": "ఈ చెల్లింపు అభ్యర్థన",
    "call": "ఈ ఫోన్ కాల్",
    "other": "ఈ మెసేజ్",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Telugu from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"ఈ లింక్‌లో మోసానికి బలమైన సంకేతాలు ఉన్నాయి ({top_one or 'కింద చూడండి'}). దీన్ని తెరవకండి, ఏ వివరాలూ ఎంటర్ చేయకండి."
            case "high":
                return f"ఈ లింక్‌లో తీవ్రమైన ప్రమాద సంకేతాలు ఉన్నాయి: {top_one or 'కింద చూడండి'}. దీన్ని మోసంగానే భావించండి."
            case "medium":
                return "ఈ లింక్‌లో కొన్ని ప్రమాద సంకేతాలు ఉన్నాయి. జాగ్రత్తగా ఉండండి, వాడే ముందు పంపినవారితో వేరే మార్గంలో నిర్ధారించుకోండి."
            case "low":
                return f"{site}లో తేలికపాటి ప్రమాద సంకేతాలు కనిపించాయి, కానీ మా తనిఖీ పూర్తి కాదు. జాగ్రత్తగా ఉండండి."
            case "unable_to_verify":
                return f"ఇప్పుడు {site}ని ఏ ప్రమాద జాబితాతోనూ పోల్చలేకపోయాం, దాని చిరునామాలో స్పష్టమైన ఉపాయమూ కనిపించలేదు. దీని అర్థం ఇది సురక్షితమని కాదు."
            case _:
                return f"మా తనిఖీలో {site}లో తెలిసిన సమస్య ఏదీ కనిపించలేదు. ఇది సురక్షితమని హామీ కాదు."
    kind = _KIND.get(a.context, "ఈ మెసేజ్")
    match cls:
        case "critical":
            action = (
                "ఫోన్ పెట్టేయండి, ఏదీ ఇవ్వకండి, చెప్పకండి."
                if a.context == "call"
                else "జవాబివ్వకండి, డబ్బు పంపకండి, ఏదీ చెప్పకండి."
            )
            return f"{kind} తెలిసిన మోస పద్ధతులతో సరిపోలుతోంది: {top_two}. {action}"
        case "high":
            return f"{kind}లో మోసానికి తీవ్రమైన సంకేతాలు ఉన్నాయి: {top_two}."
        case "medium":
            return f"{kind}లో కొన్ని ప్రమాద సంకేతాలు ఉన్నాయి ({top_two}). స్పందించే ముందు అధికారిక మార్గంలో నిర్ధారించుకోండి."
        case "low":
            return f"{kind}లో ఒక తేలికపాటి ప్రమాద సంకేతం కనిపించింది. జాగ్రత్తగా ఉండండి, ఖచ్చితంగా తెలియకపోతే తనిఖీ చేయండి."
        case "unable_to_verify":
            return f"{kind}ని పూర్తిగా తనిఖీ చేయలేకపోయాం."
        case _:
            return f"మా నియమాలకు {kind}లో సాధారణ మోస పద్ధతులు కనిపించలేదు. ఇది నిజమైనదని హామీ కాదు."
