"""Tamil text for check results. Keys are the exact English the engines write.

Same keys as hi.py. When an engine sentence changes, update every language file;
tests/test_i18n.py fails if an evaluation input leaves English behind.
"""

from app.modules.risk.schemas import Assessment

JOIN = ", "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "இணைய முகவரிச் சரிபார்ப்பு",
    "Uses a bare number address instead of a website name": "இணையதளப் பெயருக்குப் பதிலாக வெறும் எண் முகவரியைப் பயன்படுத்துகிறது",
    "Real banks, shops and government sites use names, not raw IP addresses.": "உண்மையான வங்கிகள், கடைகள் மற்றும் அரசுத் தளங்கள் பெயர்களைப் பயன்படுத்துகின்றன, வெறும் IP எண் முகவரிகளை அல்ல.",
    "Hides the real website behind an '@'": "'@'-க்குப் பின்னால் உண்மையான இணையதளத்தை மறைக்கிறது",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@'-க்கு முன் உள்ள அனைத்தையும் உங்கள் உலாவி புறக்கணிக்கும். நம்பகமான பெயரைக் காட்டி உங்களை வேறிடத்துக்கு அனுப்ப மோசடிக்காரர்கள் இதைப் பயன்படுத்துகிறார்கள்.",
    "Shortened link hides the real destination": "சுருக்கிய லிங்க் உண்மையான இலக்கை மறைக்கிறது",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "லிங்க் சுருக்கிகள் சரியான காரணங்களுக்கும் பயன்படுகின்றன, ஆனால் நீங்கள் உண்மையில் எங்கே சேருவீர்கள் என்பதை மறைக்கின்றன. சுருக்கிய லிங்கிலிருந்து மட்டும் இறுதி இணையதளத்தை எங்களால் பார்க்க முடியாது.",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "பல உண்மையான தளங்களும் இதைப் பயன்படுத்துகின்றன, எனவே தனியாக இது ஒரு லேசான ஆபத்து அறிகுறி மட்டுமே.",
    "Unusually long chain of names before the real website": "உண்மையான இணையதளத்துக்கு முன் வழக்கத்துக்கு மாறாக நீண்ட பெயர்ச் சங்கிலி",
    "Long chains are sometimes used to push the real website name out of view on phones.": "தொலைபேசிகளில் உண்மையான இணையதளப் பெயரைப் பார்வையிலிருந்து தள்ள நீண்ட சங்கிலிகள் சில நேரம் பயன்படுகின்றன.",
    "Uses words that pressure you to log in or verify": "உள்நுழைய அல்லது சரிபார்க்க அழுத்தம் தரும் சொற்களைப் பயன்படுத்துகிறது",
    "Not a secure (https) address": "பாதுகாப்பான (https) முகவரி அல்ல",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http பக்கத்தில் நீங்கள் தட்டச்சு செய்வதை வழியிலேயே படிக்கலாம். அதில் ஒருபோதும் கடவுச்சொல், OTP அல்லது கார்டு விவரங்களை உள்ளிடாதீர்கள்.",
    "Uses an unusual network port": "வழக்கத்துக்கு மாறான நெட்வொர்க் போர்ட்டைப் பயன்படுத்துகிறது",
    "Normal websites rarely need a port number in the address.": "சாதாரண இணையதளங்களின் முகவரியில் போர்ட் எண் அரிதாகவே தேவைப்படும்.",
    "Very long, hard-to-read address": "மிக நீண்ட, படிக்கக் கடினமான முகவரி",
    "Long addresses can hide where a link really goes.": "நீண்ட முகவரிகள் லிங்க் உண்மையில் எங்கே போகிறது என்பதை மறைக்கலாம்.",
    "Mixes letters from different alphabets": "வெவ்வேறு எழுத்துமுறைகளின் எழுத்துகளைக் கலக்கிறது",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "சில எழுத்துகள் ஒரே மாதிரித் தெரியும் ஆனால் வேறு எழுத்துமுறையைச் சேர்ந்தவை, உண்மையான இணையதளப் பெயரைப் போலியாக்கும் பழைய வழி.",
    "Uses non-English characters in the website name": "இணையதளப் பெயரில் ஆங்கிலமல்லாத எழுத்துகளைப் பயன்படுத்துகிறது",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "பல தளங்களுக்கு இது சரியானது, ஆனால் பழக்கமான பெயர்களைப் போலியாக்கவும் பயன்படலாம்.",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "நாங்கள் இணையதளத்தைத் திறப்பதில்லை, எனவே பக்கம் என்ன காட்டுகிறது அல்லது எங்கே திருப்பிவிடுகிறது என்று பார்க்க முடியாது.",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "இந்த லிங்கைத் திறக்காதீர்கள், அதில் கடவுச்சொல், OTP, PIN அல்லது கார்டு விவரங்களை உள்ளிடாதீர்கள்.",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "ஏற்கனவே விவரங்களை உள்ளிட்டிருந்தால் அல்லது பணம் செலுத்தியிருந்தால், கார்டு அல்லது அதிகாரப்பூர்வ ஆப்பிலுள்ள எண்ணில் வங்கியை அழைத்து, பிறகு 1930-ஐ அழையுங்கள்.",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "இது வந்த மெசேஜைப் புகார் செய்து நீக்குங்கள். தெரிந்தவரிடமிருந்து வந்திருந்தால் அவரை எச்சரியுங்கள்.",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "இந்த லிங்கை எதிர்பார்க்கவில்லை என்றால், பயன்படுத்தும் முன் அனுப்பியவரிடம் வேறு வழியில் (அழைத்து) உறுதிப்படுத்துங்கள்.",
    "Type well-known website addresses yourself instead of following links.": "பிரபலமான இணையதள முகவரிகளை லிங்க் வழியாகச் செல்லாமல் நீங்களே தட்டச்சு செய்யுங்கள்.",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "உங்கள் வங்கி அல்லது UPI ஆப்புக்குள் மட்டுமே பணம் செலுத்துங்கள். பணம் பெற UPI PIN உள்ளிட ஒருபோதும் தேவையில்லை.",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "ஒரு கடையைப் பற்றி உறுதியில்லை என்றால் கேஷ் ஆன் டெலிவரி அல்லது பிரபலமான மார்க்கெட்பிளேஸைத் தேர்ந்தெடுங்கள்.",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "பணம் பெற QR கோடை ஸ்கேன் செய்யச் சொல்வது எப்போதும் மோசடி. QR கோடுகள் பணம் செலுத்த மட்டுமே.",
    "Not on this threat list": "இந்த ஆபத்துப் பட்டியலில் இல்லை",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN அல்லது கார்டுக் கோடைக் கேட்கிறது",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "எந்த உண்மையான வங்கியும், ஆப்பும், அதிகாரியும் OTP, UPI PIN, MPIN அல்லது CVV-ஐ ஒருபோதும் கேட்க மாட்டார்கள்.",
    "Says you must enter your PIN to receive money": "பணம் பெற PIN உள்ளிட வேண்டும் என்கிறது",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "பணம் பெற UPI PIN அல்லது QR ஸ்கேன் ஒருபோதும் தேவையில்லை. PIN உள்ளிட்டால் பணம் வெளியேறும்.",
    "Threatens to block your account, card, SIM or KYC": "உங்கள் கணக்கு, கார்டு, SIM அல்லது KYC-ஐ முடக்குவதாக மிரட்டுகிறது",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "நீங்கள் யோசிக்காமல் செயல்பட, மோசடிக்காரர்கள் 'KYC காலாவதி' அல்லது 'கணக்கு முடக்கம்' மெசேஜ்களால் பீதியை உண்டாக்குகிறார்கள்.",
    "Pushes you to act immediately": "உடனே செயல்படத் தூண்டுகிறது",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'இப்போதே' அல்லது 'சில மணி நேரத்தில்' என்ற அழுத்தம் நீங்கள் சரிபார்ப்பதைத் தடுக்கவே.",
    "Asks you to install a screen-sharing or remote-control app": "திரைப் பகிர்வு அல்லது ரிமோட் கட்டுப்பாட்டு ஆப்பை நிறுவச் சொல்கிறது",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk அல்லது TeamViewer போன்ற ஆப்கள் மூலம் வேறொருவர் உங்கள் தொலைபேசியை, உங்கள் வங்கி ஆப்கள் உட்பட, பார்க்கவும் இயக்கவும் முடியும்.",
    "Asks you to install an app from a link (APK file)": "லிங்கிலிருந்து (APK கோப்பு) ஆப்பை நிறுவச் சொல்கிறது",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "கோப்பு அல்லது லிங்காக அனுப்பப்படும் ஆப்கள் (Play Store-லிருந்து அல்ல), இந்தியத் தொலைபேசிகளைக் கைப்பற்றி OTP-களைப் படிக்க மோசடிக்காரர்களின் முக்கிய வழி.",
    "Claims police, CBI, customs or a court is after you": "காவல்துறை, CBI, சுங்கம் அல்லது நீதிமன்றம் உங்களைத் தேடுவதாகச் சொல்கிறது",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'டிஜிட்டல் அரெஸ்ட்' மற்றும் போலிக் காவல்துறை/CBI/சுங்க அழைப்புகள் மோசடிகள். உண்மையான அமைப்புகள் வழக்கை முடிக்கப் பணமோ வீடியோ அழைப்போ ஒருபோதும் கேட்பதில்லை.",
    "Claims a parcel is held, seized or undeliverable": "பார்சல் நிறுத்தப்பட்டது, பறிமுதல் செய்யப்பட்டது அல்லது சேர்க்க முடியவில்லை என்கிறது",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "போலி கூரியர் மற்றும் இந்தியா போஸ்ட் மெசேஜ்கள் லிங்க் மூலம் 'முகவரியைப் புதுப்பிக்க' அல்லது சிறு கட்டணம் செலுத்தச் சொல்கின்றன.",
    "Says you've won a prize, lottery or lucky draw": "நீங்கள் பரிசு, லாட்டரி அல்லது குலுக்கல் வென்றதாகச் சொல்கிறது",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "நீங்கள் பங்கேற்காத போட்டியில் வெல்ல முடியாது. 'வெற்றியாளர்களிடம்' கட்டணம் அல்லது விவரங்கள் கேட்கப்படும்.",
    "Asks for a fee before you get a job, loan or prize": "வேலை, கடன் அல்லது பரிசு கிடைக்கும் முன் கட்டணம் கேட்கிறது",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "உண்மையான வேலை தருபவர்களும் கடன் தருபவர்களும் முதலில் பதிவு, செயலாக்கம் அல்லது பாதுகாப்புக் கட்டணம் கேட்பதில்லை.",
    "Promises guaranteed or very high returns": "உறுதியான அல்லது மிக அதிக லாபம் தருவதாகச் சொல்கிறது",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "எந்தச் சட்டப்பூர்வ முதலீடும் நிலையான அதிக லாபத்துக்கு உத்தரவாதம் தருவதில்லை. 'பணம் இரட்டிப்பு' சலுகைகள் மோசடிகள்.",
    "Offers easy money for simple online tasks": "எளிய ஆன்லைன் வேலைகளுக்கு எளிதான பணம் தருவதாகச் சொல்கிறது",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'வீடியோக்களை லைக் செய் / ஹோட்டல்களுக்கு மதிப்பீடு கொடு, சம்பாதி' பகுதிநேர வேலைகள் சிறு தொகையுடன் தொடங்கி, பிறகு பணம் வைப்பு செய்யச் சொல்கின்றன.",
    "Asks for payment by gift card or crypto": "கிஃப்ட் கார்டு அல்லது கிரிப்டோ மூலம் பணம் கேட்கிறது",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "கிஃப்ட் கார்டு மற்றும் கிரிப்டோ பணத்தைத் திரும்பப் பெற முடியாது. உண்மையான வணிகங்கள் அவற்றைக் கேட்பதில்லை.",
    "Threatens to cut your electricity, gas or phone tonight": "இன்றிரவு உங்கள் மின்சாரம், எரிவாயு அல்லது தொலைபேசியைத் துண்டிப்பதாக மிரட்டுகிறது",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'இன்றிரவு மின்சாரம் துண்டிக்கப்படும், இந்த அதிகாரியை அழையுங்கள்' போன்ற போலி மெசேஜ்கள் ரிமோட் கட்டுப்பாடு மற்றும் பண மோசடிகளுக்கு வழிவகுக்கின்றன.",
    "Offers a refund or cashback through a link": "லிங்க் மூலம் ரீஃபண்ட் அல்லது கேஷ்பேக் தருவதாகச் சொல்கிறது",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "போலி ரீஃபண்ட் மற்றும் கேஷ்பேக் சலுகைகள் கார்டு விவரங்களைத் திருடும் அல்லது மாறாகப் பணம் செலுத்தலைத் தொடங்கும் பக்கங்களுக்கு அழைத்துச் செல்கின்றன.",
    "Asks you to keep it secret": "இதை ரகசியமாக வைக்கச் சொல்கிறது",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "குடும்பம், வங்கி அல்லது காவல்துறையிடம் சொல்ல வேண்டாம் என்பது மோசடியின் வலுவான அறிகுறி.",
    "Offers an instant or pre-approved loan out of the blue": "திடீரென உடனடி அல்லது முன்-அனுமதிக் கடன் தருவதாகச் சொல்கிறது",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "சட்டவிரோதக் கடன் ஆப்கள் உடனடிக் கடனால் மக்களை ஈர்த்து, பிறகு துன்புறுத்தி அவர்களின் தொடர்புகளையும் படங்களையும் தவறாகப் பயன்படுத்துகின்றன.",
    "Asks for Aadhaar, PAN or bank details": "ஆதார், PAN அல்லது வங்கி விவரங்களைக் கேட்கிறது",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "தெரியாதவர்களிடம் அடையாள ஆவணங்கள் அல்லது வங்கி விவரங்களைப் பகிர்ந்தால் உங்கள் பெயரில் கடன்களும் கணக்குகளும் தொடங்கப்படலாம்.",
    # --- calls
    "The caller asked for an OTP": "அழைத்தவர் OTP கேட்டார்",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "எந்த வங்கிக்கும், நிறுவனத்துக்கும், அதிகாரிக்கும் உங்கள் OTP ஒருபோதும் தேவையில்லை. அதைப் பகிர்ந்தால் அவர்கள் பணத்தையோ உங்கள் கணக்கையோ எடுக்கலாம்.",
    "The caller asked for a PIN or password": "அழைத்தவர் PIN அல்லது கடவுச்சொல் கேட்டார்",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "உண்மையான எவரும் தொலைபேசியில் உங்கள் UPI PIN, ATM PIN அல்லது கடவுச்சொற்களைக் கேட்பதில்லை.",
    "The caller asked for card details": "அழைத்தவர் கார்டு விவரங்களைக் கேட்டார்",
    "Card number, expiry and CVV together let anyone make payments.": "கார்டு எண், காலாவதித் தேதி மற்றும் CVV சேர்ந்தால் யார் வேண்டுமானாலும் பணம் செலுத்தலாம்.",
    "The caller asked you to install an app": "அழைத்தவர் ஆப் நிறுவச் சொன்னார்",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "திரைப் பகிர்வு ஆப்கள் அழைப்பவருக்கு உங்கள் தொலைபேசி மற்றும் வங்கி ஆப்களின் கட்டுப்பாட்டைத் தருகின்றன.",
    "The caller asked you to pay or transfer money": "அழைத்தவர் பணம் செலுத்த அல்லது மாற்றச் சொன்னார்",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "அழைப்பில் எதிர்பாராத பணக் கோரிக்கை மோசடியின் அடையாளம்.",
    "The caller asked for Aadhaar, PAN or bank details": "அழைத்தவர் ஆதார், PAN அல்லது வங்கி விவரங்களைக் கேட்டார்",
    "These can be misused to open loans or accounts in your name.": "இவற்றைத் தவறாகப் பயன்படுத்தி உங்கள் பெயரில் கடன்கள் அல்லது கணக்குகள் தொடங்கலாம்.",
    "The caller told you not to hang up": "அழைத்தவர் துண்டிக்க வேண்டாம் என்றார்",
    "Keeping you on the line stops you from checking with anyone else.": "உங்களை அழைப்பிலேயே வைத்திருப்பது வேறு யாரிடமும் சரிபார்ப்பதைத் தடுக்கிறது.",
    "The caller demanded a video call": "அழைத்தவர் வீடியோ அழைப்பை வற்புறுத்தினார்",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'டிஜிட்டல் அரெஸ்ட்' மோசடிகள் போலிச் சீருடைகள் மற்றும் அலுவலகங்களுடன் வீடியோ அழைப்புகளைப் பயன்படுத்துகின்றன.",
    "The caller rushed you": "அழைத்தவர் அவசரப்படுத்தினார்",
    "Rushing you is meant to stop you from thinking or checking.": "அவசரப்படுத்துவது நீங்கள் யோசிப்பதையோ சரிபார்ப்பதையோ தடுக்கவே.",
    "The caller threatened arrest or legal action": "அழைத்தவர் கைது அல்லது சட்ட நடவடிக்கை என்று மிரட்டினார்",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "காவல்துறையும் அமைப்புகளும் தொலைபேசியில் கைது என்று மிரட்டுவதில்லை, வழக்கை முடிக்கப் பணமும் கேட்பதில்லை.",
    "The caller threatened to block your account or SIM": "அழைத்தவர் உங்கள் கணக்கு அல்லது SIM-ஐ முடக்குவதாக மிரட்டினார்",
    "Threats of blocking are used to create panic.": "முடக்கம் பற்றிய மிரட்டல்கள் பீதியை உண்டாக்கவே பயன்படுகின்றன.",
    "The caller told you to keep it secret": "அழைத்தவர் இதை ரகசியமாக வைக்கச் சொன்னார்",
    "Being told not to tell anyone is a strong sign of a scam.": "யாரிடமும் சொல்ல வேண்டாம் என்பது மோசடியின் வலுவான அறிகுறி.",
    "The caller said you won something": "நீங்கள் ஏதோ வென்றதாக அழைத்தவர் சொன்னார்",
    "Prize calls end with a fee or a request for details.": "பரிசு அழைப்புகள் கட்டணம் அல்லது விவரக் கோரிக்கையில் முடிகின்றன.",
    "Matches a common impersonation scam": "பொதுவான ஆள்மாறாட்ட மோசடியுடன் பொருந்துகிறது",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "வங்கி, காவல்துறை அல்லது தொலைத்தொடர்பு நிறுவனம் என்று சொல்லி OTP, பணம், ஆப் அல்லது வீடியோ அழைப்பு கேட்பது ஆள்மாறாட்ட மோசடியின் வழக்கமான வடிவம்.",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "ஏற்கனவே பணம் செலுத்தியிருந்தால் அல்லது OTP பகிர்ந்திருந்தால், உடனே வங்கியை அழைத்து, பிறகு 1930-ஐ அழையுங்கள்.",
    "Block the sender and report the message as spam in your messaging app.": "அனுப்பியவரைத் தடுத்து, உங்கள் மெசேஜிங் ஆப்பில் மெசேஜை ஸ்பேம் எனப் புகார் செய்யுங்கள்.",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "அவர்கள் சொன்ன ஆப்பை நிறுவியிருந்தால், இப்போதே நீக்கி, வேறொரு சாதனத்திலிருந்து உங்கள் வங்கிக் கடவுச்சொற்களை மாற்றுங்கள்.",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "அழைப்பை முடியுங்கள். காவல்துறை அல்லது வங்கி என்று சொன்னாலும் யாருடைய அழைப்பையும் துண்டிக்கலாம்.",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "அந்த நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளம், உங்கள் கார்டு அல்லது பாஸ்புக்கிலுள்ள எண்ணில் நீங்களே திரும்ப அழையுங்கள்.",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "ஏதாவது தவறாகத் தோன்றினால், அழைத்தவர் சொன்னதைச் செய்வதற்கு முன் நிறுவனத்தின் அதிகாரப்பூர்வ எண்ணில் அழையுங்கள்.",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "பதிலளிக்காதீர்கள், லிங்குகளைக் கிளிக் செய்யாதீர்கள், மெசேஜிலுள்ள எண்களை அழைக்காதீர்கள், OTP, PIN அல்லது ஆவணங்களைப் பகிராதீர்கள்.",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "இது ஒரு நிறுவனம் அல்லது வங்கியிலிருந்து என்று சொன்னால், அவர்களின் அதிகாரப்பூர்வ ஆப் அல்லது இணையதளம் மூலம் நீங்களே தொடர்புகொள்ளுங்கள்.",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "இதை எதிர்பார்க்கவில்லை என்றால், செயல்படும் முன் அனுப்பியவரிடம் வேறு வழியில் உறுதிப்படுத்துங்கள்.",
    "Your description": "நீங்கள் சொன்னது",
    "Scam pattern rules": "மோசடி வடிவ விதிகள்",
    "Contains a link": "ஒரு லிங்க் உள்ளது",
    "Links in unexpected messages deserve extra care.": "எதிர்பாராத மெசேஜ்களிலுள்ள லிங்குகளுக்குக் கூடுதல் கவனம் தேவை.",
    "Payment details found": "பணம் செலுத்தல் விவரங்கள் கிடைத்தன",
    "Mentions a UPI ID": "ஒரு UPI ID-ஐக் குறிப்பிடுகிறது",
    "Contact details found": "தொடர்பு விவரங்கள் கிடைத்தன",
    "Asks you to contact a phone number": "ஒரு தொலைபேசி எண்ணைத் தொடர்புகொள்ளச் சொல்கிறது",
    "Asks you to pay a personal UPI ID": "ஒரு தனிப்பட்ட UPI ID-க்குப் பணம் செலுத்தச் சொல்கிறது",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "ஒரு நபரின் UPI ID-க்குச் செலுத்திய பணத்தை எளிதில் திரும்பப் பெற முடியாது. உண்மையான நிறுவனங்கள் அதிகாரப்பூர்வ, சரிபார்க்கக்கூடிய வழிகளில் பணம் பெறுகின்றன.",
    "The link in this message has warning signs.": "இந்த மெசேஜிலுள்ள லிங்கில் ஆபத்து அறிகுறிகள் உள்ளன.",
    # --- risk engine
    "Some sources were unavailable.": "சில மூலங்கள் கிடைக்கவில்லை.",
    "A threat-intelligence source reported this as harmful.": "ஒரு ஆபத்துத் தகவல் மூலம் இதைத் தீங்கானது என்று குறித்துள்ளது.",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "இதை ChakraView-இன் உள்ளமைந்த மோசடி வடிவ விதிகள் மட்டுமே சரிபார்த்தன, அவை புதிய தந்திரங்களைத் தவறவிடலாம்.",
    "Only the first part of a long input was checked.": "நீண்ட உள்ளீட்டின் முதல் பகுதி மட்டுமே சரிபார்க்கப்பட்டது.",
    "The input was longer than our limit, so only the first part was checked.": "உள்ளீடு எங்கள் வரம்பை விட நீளமாக இருந்ததால், முதல் பகுதி மட்டுமே சரிபார்க்கப்பட்டது.",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "அறியப்பட்ட ஆபத்து கிடைக்கவில்லை என்பது பாதுகாப்பானது என்பதற்கு ஆதாரம் அல்ல. தினமும் புதிய மோசடிகள் வருகின்றன.",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "தானியங்கிச் சரிபார்ப்புகள் தவறாகலாம். சந்தேகம் இருந்தால் அதிகாரப்பூர்வ வழியில் உறுதிப்படுத்துங்கள்.",
    "No reputation source could check this.": "எந்த நம்பகத்தன்மை மூலமும் இதைச் சரிபார்க்க முடியவில்லை.",
    "Built-in rules can miss new or unusual scams.": "உள்ளமைந்த விதிகள் புதிய அல்லது அசாதாரண மோசடிகளைத் தவறவிடலாம்.",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "தேசிய சைபர் குற்ற உதவி எண் (மோசடியில் பணம் போனால்: முடிந்தவரை விரைவில் அழையுங்கள்)",
    "National Cyber Crime Reporting Portal": "தேசிய சைபர் குற்றப் புகார் போர்டல்",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "கோரிக்கையைப் புரிந்துகொள்ள முடியவில்லை.",
        "Please sign in to continue.": "தொடர உள்நுழையுங்கள்.",
        "You don't have permission to do that.": "இதைச் செய்ய உங்களுக்கு அனுமதி இல்லை.",
        "We couldn't find what you were looking for.": "நீங்கள் தேடியது கிடைக்கவில்லை.",
        "That action isn't supported here.": "இந்தச் செயல் இங்கே ஆதரிக்கப்படவில்லை.",
        "That conflicts with the current state. Please refresh and try again.": "இது தற்போதைய நிலையுடன் முரண்படுகிறது. பக்கத்தைப் புதுப்பித்து மீண்டும் முயலுங்கள்.",
        "That's too large to process.": "இது செயலாக்க மிகப் பெரியது.",
        "That file or content type isn't supported.": "இந்தக் கோப்பு அல்லது உள்ளடக்க வகை ஆதரிக்கப்படவில்லை.",
        "Some of the details need fixing.": "சில விவரங்களைச் சரிசெய்ய வேண்டும்.",
        "Too many requests. Please wait a little and try again.": "அதிகமான கோரிக்கைகள். சற்றுக் காத்திருந்து மீண்டும் முயலுங்கள்.",
        "We couldn't run any checks right now. Please try again later.": "இப்போது எந்தச் சரிபார்ப்பையும் செய்ய முடியவில்லை. பிறகு மீண்டும் முயலுங்கள்.",
        "Something went wrong on our side. Please try again.": "எங்கள் பக்கம் ஏதோ தவறு நடந்தது. மீண்டும் முயலுங்கள்.",
        "Please paste a web address.": "ஒரு இணைய முகவரியை ஒட்டுங்கள்.",
        "That web address is too long to check.": "இந்த இணைய முகவரி சரிபார்க்க மிக நீளமானது.",
        "A web address can't contain spaces.": "இணைய முகவரியில் இடைவெளிகள் இருக்கக் கூடாது.",
        "That isn't a web address. It's a type of link we never open.": "இது இணைய முகவரி அல்ல. இது நாங்கள் ஒருபோதும் திறக்காத வகை லிங்க்.",
        "Added https:// because no scheme was given.": "தொடக்கம் தரப்படாததால் https:// சேர்க்கப்பட்டது.",
        "Only http and https web addresses can be checked.": "http மற்றும் https இணைய முகவரிகளை மட்டுமே சரிபார்க்க முடியும்.",
        "That web address is missing a website name.": "இந்த இணைய முகவரியில் இணையதளப் பெயர் இல்லை.",
        "Ignored the part after '#', which never reaches the website.": "இணையதளத்தை ஒருபோதும் அடையாத '#'-க்குப் பிந்தைய பகுதி புறக்கணிக்கப்பட்டது.",
        "That doesn't look like a valid web address.": "இது சரியான இணைய முகவரியாகத் தெரியவில்லை.",
        "That website name isn't valid.": "இந்த இணையதளப் பெயர் சரியானது அல்ல.",
        "An account with this email already exists. Try signing in instead.": "இந்த மின்னஞ்சலுடன் ஏற்கனவே கணக்கு உள்ளது. அதற்குப் பதிலாக உள்நுழைய முயலுங்கள்.",
        "Don't include your email name in your password.": "உங்கள் கடவுச்சொல்லில் மின்னஞ்சல் பெயரைச் சேர்க்காதீர்கள்.",
        "If an account exists for that email, we've sent a link to reset the password.": "அந்த மின்னஞ்சலுக்குக் கணக்கு இருந்தால், கடவுச்சொல்லை மீட்டமைக்க லிங்கை அனுப்பியுள்ளோம்.",
        "That email and password don't match. Please try again.": "மின்னஞ்சலும் கடவுச்சொல்லும் பொருந்தவில்லை. மீண்டும் முயலுங்கள்.",
        "That password is too easy to guess. Try a few random words together.": "இந்தக் கடவுச்சொல்லை ஊகிப்பது மிக எளிது. தொடர்பில்லாத சில சொற்களைச் சேர்த்து முயலுங்கள்.",
        "That password isn't right.": "இந்தக் கடவுச்சொல் சரியில்லை.",
        "This request came from another website.": "இந்தக் கோரிக்கை வேறொரு இணையதளத்திலிருந்து வந்தது.",
        "This reset link has expired or was already used. Request a new one.": "இந்த மீட்டமைப்பு லிங்க் காலாவதியானது அல்லது ஏற்கனவே பயன்படுத்தப்பட்டது. புதியதைக் கேளுங்கள்.",
        "This reset link isn't valid. Request a new one.": "இந்த மீட்டமைப்பு லிங்க் சரியானது அல்ல. புதியதைக் கேளுங்கள்.",
        "This result is too old to save. Run the check again, then save it.": "இந்த முடிவு சேமிக்க மிகப் பழையது. மீண்டும் சரிபார்த்து, பிறகு சேமியுங்கள்.",
        "Your current password isn't right.": "உங்கள் தற்போதைய கடவுச்சொல் சரியில்லை.",
        "Your session security check failed. Please refresh the page.": "உங்கள் அமர்வுப் பாதுகாப்புச் சரிபார்ப்பு தோல்வியடைந்தது. பக்கத்தைப் புதுப்பியுங்கள்.",
        "This confirmation link isn't valid. Request a new one.": "இந்த உறுதிப்படுத்தல் லிங்க் சரியானது அல்ல. புதியதைக் கேளுங்கள்.",
        "This confirmation link has expired or was already used. Request a new one.": "இந்த உறுதிப்படுத்தல் லிங்க் காலாவதியானது அல்லது ஏற்கனவே பயன்படுத்தப்பட்டது. புதியதைக் கேளுங்கள்.",
        "Your email is already confirmed.": "உங்கள் மின்னஞ்சல் ஏற்கனவே உறுதிப்படுத்தப்பட்டது.",
        "We've sent a confirmation link to your email.": "உங்கள் மின்னஞ்சலுக்கு உறுதிப்படுத்தல் லிங்கை அனுப்பியுள்ளோம்.",
    }
)

# English with {placeholders} -> Tamil. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "அதிகமான கோரிக்கைகள். {n} வினாடிகளில் மீண்டும் முயலுங்கள்.",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "அதிகமான கோரிக்கைகள். {n} நிமிடங்களில் மீண்டும் முயலுங்கள்.",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "அதிகமான கோரிக்கைகள். {n} மணி நேரத்தில் மீண்டும் முயலுங்கள்.",
    ),
    ("Use at least {n} characters.", "குறைந்தது {n} எழுத்துகளைப் பயன்படுத்துங்கள்."),
    ("Use at most {n} characters.", "அதிகபட்சம் {n} எழுத்துகளைப் பயன்படுத்துங்கள்."),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "மோசடிக்காரர்கள் அடிக்கடி பதிவு செய்யும் “.{suffix}” முடிவைப் பயன்படுத்துகிறது",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}”-ஐக் குறிப்பிடுகிறது, ஆனால் அதன் அதிகாரப்பூர்வ இணையதளம் அல்ல",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "முகவரியில் “{brand}” உள்ளது, ஆனால் உண்மையான இணையதளம் {reg}. {brand2}-இன் அதிகாரப்பூர்வ தளங்களில் {sites} அடங்கும்.",
    ),
    ("Looks like {d} but isn't", "{d} போலத் தெரிகிறது, ஆனால் அது அல்ல"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}” என்பது {brand}-இன் உண்மையான இணையதளம் ({d}) போல எழுதப்பட்டுள்ளது. ஒத்த தோற்றப் பெயர்கள் பொதுவான ஃபிஷிங் தந்திரம்.",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words} போன்ற சொற்கள் உங்கள் விவரங்களைக் கேட்கும் ஃபிஷிங் லிங்குகளில் பொதுவானவை.",
    ),
    ("Listed by {name}", "{name} பட்டியலில் உள்ளது"),
    (
        "{name} reports this address as {category}.",
        "{name} இந்த முகவரியை {category} எனக் குறிக்கிறது.",
    ),
    ("Reported as {category}", "{category} எனப் புகாரளிக்கப்பட்டது"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name}-ஐ அடைய முடியவில்லை, எனவே அதன் முடிவுகள் சேர்க்கப்படவில்லை.",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name} நேரத்தில் பதிலளிக்கவில்லை, எனவே அதன் முடிவுகள் சேர்க்கப்படவில்லை.",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} இந்தச் சர்வரில் இன்னும் அமைக்கப்படவில்லை, எனவே அதன் முடிவுகள் சேர்க்கப்படவில்லை.",
    ),
    ("Contains a risky link ({site})", "அபாயமான லிங்க் உள்ளது ({site})"),
    ("Link to {site}: {cls}", "{site} லிங்க்: {cls}"),
    ("Caller claimed to be: {who}", "அழைத்தவர் தன்னை இப்படிச் சொன்னார்: {who}"),
    ("Phone call · caller claimed {who}", "தொலைபேசி அழைப்பு · அழைத்தவர் சொன்னது {who}"),
    ("{label} · {n} characters", "{label} · {n} எழுத்துகள்"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "ஃபிஷிங்",
    "malware": "மால்வேர்",
    "harmful": "தீங்கானது",
    "unwanted software": "தேவையற்ற மென்பொருள்",
    "harmful app": "தீங்கான ஆப்",
    "previously malware": "முன்பு மால்வேர்",
    "critical": "மிக அதிக அபாயம்",
    "high": "அதிக அபாயம்",
    "medium": "நடுத்தர அபாயம்",
    "low": "குறைந்த அபாயம்",
    "no known threat": "அறியப்பட்ட ஆபத்து இல்லை",
    "unable to verify": "சரிபார்க்க முடியவில்லை",
    "bank": "வங்கி",
    "police or government": "காவல்துறை அல்லது அரசு",
    "courier": "கூரியர்",
    "telecom": "தொலைபேசி நிறுவனம்",
    "customer support": "வாடிக்கையாளர் சேவை",
    "investment": "முதலீட்டு ஆலோசகர்",
    "employer": "வேலை தரும் நிறுவனம்",
    "family or friend": "குடும்பம் அல்லது நண்பர்",
    "other": "வேறு யாரோ",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp மெசேஜ்",
    "Email": "மின்னஞ்சல்",
    "Job offer": "வேலை வாய்ப்பு",
    "Loan offer": "கடன் சலுகை",
    "Investment offer": "முதலீட்டுச் சலுகை",
    "Prize or lottery message": "பரிசு அல்லது லாட்டரி மெசேஜ்",
    "Shopping offer": "ஷாப்பிங் சலுகை",
    "Donation request": "நன்கொடைக் கோரிக்கை",
    "Payment request": "பணக் கோரிக்கை",
    "Phone call": "தொலைபேசி அழைப்பு",
    "Message": "மெசேஜ்",
}

_KIND = {
    "sms": "இந்த SMS",
    "whatsapp": "இந்த WhatsApp மெசேஜ்",
    "email": "இந்த மின்னஞ்சல்",
    "job": "இந்த வேலை வாய்ப்பு",
    "loan": "இந்தக் கடன் சலுகை",
    "investment": "இந்த முதலீட்டுச் சலுகை",
    "lottery": "இந்தப் பரிசு அல்லது லாட்டரி மெசேஜ்",
    "shopping": "இந்த ஷாப்பிங் சலுகை",
    "donation": "இந்த நன்கொடைக் கோரிக்கை",
    "payment": "இந்தப் பணக் கோரிக்கை",
    "call": "இந்தத் தொலைபேசி அழைப்பு",
    "other": "இந்த மெசேஜ்",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Tamil from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"இந்த லிங்கில் மோசடியின் வலுவான அறிகுறிகள் உள்ளன ({top_one or 'கீழே பாருங்கள்'}). இதைத் திறக்காதீர்கள், எந்த விவரத்தையும் உள்ளிடாதீர்கள்."
            case "high":
                return f"இந்த லிங்கில் தீவிர ஆபத்து அறிகுறிகள் உள்ளன: {top_one or 'கீழே பாருங்கள்'}. இதை மோசடியாகவே கருதுங்கள்."
            case "medium":
                return "இந்த லிங்கில் சில ஆபத்து அறிகுறிகள் உள்ளன. கவனமாக இருங்கள், பயன்படுத்தும் முன் அனுப்பியவரிடம் வேறு வழியில் உறுதிப்படுத்துங்கள்."
            case "low":
                return f"{site}-ல் லேசான ஆபத்து அறிகுறிகள் கிடைத்தன, ஆனால் எங்கள் சரிபார்ப்பு முழுமையானது அல்ல. கவனமாக இருங்கள்."
            case "unable_to_verify":
                return f"இப்போது {site}-ஐ எந்த ஆபத்துப் பட்டியலுடனும் ஒப்பிட முடியவில்லை, அதன் முகவரியில் வெளிப்படையான தந்திரமும் தெரியவில்லை. இது பாதுகாப்பானது என்று அர்த்தமில்லை."
            case _:
                return f"எங்கள் சரிபார்ப்பில் {site}-ல் அறியப்பட்ட சிக்கல் எதுவும் கிடைக்கவில்லை. இது பாதுகாப்பானது என்பதற்கான உத்தரவாதம் அல்ல."
    kind = _KIND.get(a.context, "இந்த மெசேஜ்")
    match cls:
        case "critical":
            action = (
                "அழைப்பைத் துண்டியுங்கள், எதையும் தராதீர்கள், சொல்லாதீர்கள்."
                if a.context == "call"
                else "பதிலளிக்காதீர்கள், பணம் அனுப்பாதீர்கள், எதையும் சொல்லாதீர்கள்."
            )
            return f"{kind} அறியப்பட்ட மோசடி வடிவங்களுடன் பொருந்துகிறது: {top_two}. {action}"
        case "high":
            return f"{kind}-ல் மோசடியின் தீவிர அறிகுறிகள் உள்ளன: {top_two}."
        case "medium":
            return f"{kind}-ல் சில ஆபத்து அறிகுறிகள் உள்ளன ({top_two}). செயல்படும் முன் அதிகாரப்பூர்வ வழியில் உறுதிப்படுத்துங்கள்."
        case "low":
            return f"{kind}-ல் ஒரு லேசான ஆபத்து அறிகுறி கிடைத்தது. கவனமாக இருங்கள், உறுதியில்லை என்றால் சரிபாருங்கள்."
        case "unable_to_verify":
            return f"{kind}-ஐ எங்களால் முழுமையாகச் சரிபார்க்க முடியவில்லை."
        case _:
            return f"எங்கள் விதிகள் {kind}-ல் பொதுவான மோசடி வடிவங்களைக் காணவில்லை. இது உண்மையானது என்பதற்கான உத்தரவாதம் அல்ல."
