"""Gujarati text for check results. Keys are the exact English the engines write.

Same keys as hi.py. When an engine sentence changes, update every language file;
tests/test_i18n.py fails if an evaluation input leaves English behind.
"""

from app.modules.risk.schemas import Assessment

JOIN = " અને "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "વેબ સરનામાની તપાસ",
    "Uses a bare number address instead of a website name": "વેબસાઇટના નામને બદલે ફક્ત નંબરવાળું સરનામું વાપરે છે",
    "Real banks, shops and government sites use names, not raw IP addresses.": "સાચી બેંકો, દુકાનો અને સરકારી સાઇટ્સ નામ વાપરે છે, ફક્ત IP નંબરવાળાં સરનામાં નહીં.",
    "Hides the real website behind an '@'": "'@'ની પાછળ સાચી વેબસાઇટ છુપાવે છે",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@'ની પહેલાંનું બધું તમારું બ્રાઉઝર અવગણે છે. છેતરનારા આનો ઉપયોગ વિશ્વાસુ નામ બતાવીને તમને બીજે મોકલવા કરે છે.",
    "Shortened link hides the real destination": "ટૂંકી કરેલી લિંક સાચું સ્થળ છુપાવે છે",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "લિંક ટૂંકી કરતી સેવાઓ યોગ્ય કામો માટે પણ વપરાય છે, પણ તમે ખરેખર ક્યાં પહોંચશો તે છુપાવે છે. ફક્ત ટૂંકી લિંકથી અમે છેલ્લી વેબસાઇટ જોઈ શકતા નથી.",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "ઘણી સાચી સાઇટ્સ પણ આ વાપરે છે, તેથી એકલું આ ફક્ત હળવો જોખમનો સંકેત છે.",
    "Unusually long chain of names before the real website": "સાચી વેબસાઇટ પહેલાં નામોની અસામાન્ય લાંબી સાંકળ",
    "Long chains are sometimes used to push the real website name out of view on phones.": "ફોન પર સાચી વેબસાઇટનું નામ નજરથી બહાર ધકેલવા ક્યારેક લાંબી સાંકળો વપરાય છે.",
    "Uses words that pressure you to log in or verify": "લૉગિન કે ચકાસણી માટે દબાણ કરતા શબ્દો વાપરે છે",
    "Not a secure (https) address": "સુરક્ષિત (https) સરનામું નથી",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http પેજ પર તમે જે ટાઇપ કરો તે રસ્તામાં વાંચી શકાય છે. તેના પર ક્યારેય પાસવર્ડ, OTP કે કાર્ડની વિગતો ન નાખો.",
    "Uses an unusual network port": "અસામાન્ય નેટવર્ક પોર્ટ વાપરે છે",
    "Normal websites rarely need a port number in the address.": "સામાન્ય વેબસાઇટના સરનામામાં પોર્ટ નંબરની ભાગ્યે જ જરૂર પડે છે.",
    "Very long, hard-to-read address": "ખૂબ લાંબું, વાંચવામાં અઘરું સરનામું",
    "Long addresses can hide where a link really goes.": "લાંબાં સરનામાં લિંક ખરેખર ક્યાં જાય છે તે છુપાવી શકે છે.",
    "Mixes letters from different alphabets": "અલગ-અલગ લિપિના અક્ષરો ભેળવે છે",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "કેટલાક અક્ષરો એકસરખા દેખાય છે પણ બીજી લિપિના હોય છે, સાચી વેબસાઇટના નામની નકલ કરવાની જૂની રીત.",
    "Uses non-English characters in the website name": "વેબસાઇટના નામમાં અંગ્રેજી સિવાયના અક્ષરો વાપરે છે",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "ઘણી સાઇટ્સ માટે આ યોગ્ય છે, પણ તેનાથી જાણીતાં નામોની નકલ પણ થઈ શકે છે.",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "અમે વેબસાઇટ પોતે ખોલતા નથી, તેથી પેજ શું બતાવે છે કે ક્યાં મોકલે છે તે જોઈ શકતા નથી.",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "આ લિંક ન ખોલો, અને તેના પર પાસવર્ડ, OTP, PIN કે કાર્ડની વિગતો ન નાખો.",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "તમે પહેલેથી વિગતો નાખી હોય કે ચૂકવણી કરી હોય, તો કાર્ડ કે સત્તાવાર એપ પરના નંબરથી બેંકને કૉલ કરો, પછી 1930 પર કૉલ કરો.",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "જે મેસેજમાં આ આવ્યું તેની ફરિયાદ કરો અને તેને કાઢી નાખો. કોઈ જાણીતા પાસેથી આવ્યું હોય તો તેમને ચેતવો.",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "આ લિંકની અપેક્ષા ન હોય, તો વાપરતા પહેલાં મોકલનાર પાસે બીજી રીતે (કૉલ કરીને) ખાતરી કરો.",
    "Type well-known website addresses yourself instead of following links.": "જાણીતી વેબસાઇટનાં સરનામાં લિંકથી જવાને બદલે જાતે ટાઇપ કરો.",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "ફક્ત તમારી બેંક કે UPI એપમાં જ ચૂકવો. પૈસા મેળવવા ક્યારેય UPI PIN નાખવો પડતો નથી.",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "કોઈ દુકાન વિશે ખાતરી ન હોય તો કૅશ ઓન ડિલિવરી કે જાણીતું માર્કેટપ્લેસ પસંદ કરો.",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "પૈસા મેળવવા QR કોડ સ્કેન કરાવવો હંમેશા કૌભાંડ છે. QR કોડ ફક્ત ચૂકવણી માટે છે.",
    "Not on this threat list": "આ જોખમ યાદીમાં નથી",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN કે કાર્ડનો કોડ માંગે છે",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "કોઈ સાચી બેંક, એપ કે અધિકારી ક્યારેય તમારી પાસે OTP, UPI PIN, MPIN કે CVV નહીં માંગે.",
    "Says you must enter your PIN to receive money": "કહે છે કે પૈસા મેળવવા તમારે PIN નાખવો પડશે",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "પૈસા મેળવવા ક્યારેય UPI PIN કે QR સ્કેનની જરૂર નથી. PIN નાખવાથી પૈસા બહાર જાય છે.",
    "Threatens to block your account, card, SIM or KYC": "તમારું ખાતું, કાર્ડ, SIM કે KYC બંધ કરવાની ધમકી આપે છે",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "છેતરનારા 'KYC પૂરું' કે 'ખાતું બંધ' જેવા મેસેજથી ગભરાટ ઊભો કરે છે, જેથી તમે વિચાર્યા વિના પગલું ભરો.",
    "Pushes you to act immediately": "તરત પગલું ભરવા દબાણ કરે છે",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'હમણાં' કે 'થોડા કલાકમાં' કરવાનું દબાણ તમને તપાસતા રોકવા માટે છે.",
    "Asks you to install a screen-sharing or remote-control app": "સ્ક્રીન શેરિંગ કે રિમોટ કંટ્રોલ એપ નાખવા કહે છે",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk કે TeamViewer જેવી એપથી બીજું કોઈ તમારો ફોન, તમારી બેંક એપ સહિત, જોઈ અને ચલાવી શકે છે.",
    "Asks you to install an app from a link (APK file)": "લિંક (APK ફાઇલ) પરથી એપ નાખવા કહે છે",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "ફાઇલ કે લિંક તરીકે મોકલાતી એપ (Play Store પરથી નહીં) ભારતમાં ફોન પર કબજો કરીને OTP વાંચવાની છેતરનારાઓની મુખ્ય રીત છે.",
    "Claims police, CBI, customs or a court is after you": "દાવો કરે છે કે પોલીસ, CBI, કસ્ટમ્સ કે કોર્ટ તમારી પાછળ છે",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'ડિજિટલ અરેસ્ટ' અને નકલી પોલીસ/CBI/કસ્ટમ્સ કૉલ કૌભાંડ છે. સાચી એજન્સીઓ કેસ પતાવવા ક્યારેય પૈસા કે વીડિયો કૉલ માંગતી નથી.",
    "Claims a parcel is held, seized or undeliverable": "દાવો કરે છે કે પાર્સલ અટકાવાયું, જપ્ત થયું કે પહોંચાડી શકાય તેમ નથી",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "નકલી કુરિયર અને ઇન્ડિયા પોસ્ટના મેસેજ લિંકથી 'સરનામું અપડેટ કરવા' કે નાની ફી ભરવા કહે છે.",
    "Says you've won a prize, lottery or lucky draw": "કહે છે કે તમે ઇનામ, લોટરી કે લકી ડ્રો જીત્યા છો",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "જે સ્પર્ધામાં તમે ભાગ જ ન લીધો તે તમે જીતી ન શકો. 'વિજેતાઓ' પાસે ફી કે વિગતો માંગવામાં આવે છે.",
    "Asks for a fee before you get a job, loan or prize": "નોકરી, લોન કે ઇનામ મળે તે પહેલાં ફી માંગે છે",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "સાચા નોકરીદાતા અને ધિરાણકર્તા પહેલાં રજિસ્ટ્રેશન, પ્રોસેસિંગ કે સિક્યોરિટી ફી માંગતા નથી.",
    "Promises guaranteed or very high returns": "પાકા કે ખૂબ ઊંચા નફાનું વચન આપે છે",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "કોઈ કાયદેસર રોકાણ નક્કી ઊંચા નફાની ગેરંટી આપતું નથી. 'પૈસા ડબલ' ઓફરો કૌભાંડ છે.",
    "Offers easy money for simple online tasks": "સરળ ઓનલાઇન કામો માટે સરળ કમાણીની ઓફર કરે છે",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'વીડિયો લાઇક કરો / હોટેલને રેટિંગ આપો અને કમાઓ' જેવી પાર્ટ-ટાઇમ નોકરીઓ નાની ચુકવણીથી શરૂ થાય છે, પછી પૈસા જમા કરાવવા કહે છે.",
    "Asks for payment by gift card or crypto": "ગિફ્ટ કાર્ડ કે ક્રિપ્ટોથી ચુકવણી માંગે છે",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "ગિફ્ટ કાર્ડ અને ક્રિપ્ટોની ચુકવણી પાછી થતી નથી. સાચા વ્યવસાયો તે માંગતા નથી.",
    "Threatens to cut your electricity, gas or phone tonight": "આજે રાત્રે તમારી વીજળી, ગેસ કે ફોન કાપવાની ધમકી આપે છે",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'આજે રાત્રે વીજળી કપાશે, આ અધિકારીને કૉલ કરો' જેવા નકલી મેસેજ રિમોટ કંટ્રોલ અને પેમેન્ટ કૌભાંડો તરફ લઈ જાય છે.",
    "Offers a refund or cashback through a link": "લિંકથી રિફંડ કે કૅશબેકની ઓફર કરે છે",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "નકલી રિફંડ અને કૅશબેક ઓફરો એવાં પેજ પર લઈ જાય છે જે કાર્ડની વિગતો ચોરે છે કે ઊલટું પેમેન્ટ શરૂ કરે છે.",
    "Asks you to keep it secret": "આ ગુપ્ત રાખવા કહે છે",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "પરિવાર, બેંક કે પોલીસને ન કહેવાનું કહેવું એ કૌભાંડનો મજબૂત સંકેત છે.",
    "Offers an instant or pre-approved loan out of the blue": "અચાનક તાત્કાલિક કે પહેલેથી મંજૂર લોનની ઓફર કરે છે",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "ગેરકાયદે લોન એપ તાત્કાલિક લોનની લાલચ આપે છે, પછી લોકોને હેરાન કરે છે અને તેમના કૉન્ટેક્ટ્સ અને ફોટાનો દુરુપયોગ કરે છે.",
    "Asks for Aadhaar, PAN or bank details": "આધાર, PAN કે બેંકની વિગતો માંગે છે",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "અજાણ્યાઓને ઓળખના દસ્તાવેજો કે બેંકની વિગતો આપવાથી તમારા નામે લોન અને ખાતાં ખૂલી શકે છે.",
    # --- calls
    "The caller asked for an OTP": "કૉલ કરનારે OTP માંગ્યો",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "કોઈ બેંક, કંપની કે અધિકારીને ક્યારેય તમારો OTP જોઈતો નથી. તે કહેવાથી તેઓ પૈસા કે તમારું એકાઉન્ટ લઈ શકે છે.",
    "The caller asked for a PIN or password": "કૉલ કરનારે PIN કે પાસવર્ડ માંગ્યો",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "કોઈ સાચી વ્યક્તિ ફોન પર તમારો UPI PIN, ATM PIN કે પાસવર્ડ માંગતી નથી.",
    "The caller asked for card details": "કૉલ કરનારે કાર્ડની વિગતો માંગી",
    "Card number, expiry and CVV together let anyone make payments.": "કાર્ડ નંબર, એક્સપાયરી અને CVV સાથે હોય તો કોઈ પણ ચુકવણી કરી શકે.",
    "The caller asked you to install an app": "કૉલ કરનારે એપ નાખવા કહ્યું",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "સ્ક્રીન શેરિંગ એપ કૉલ કરનારને તમારા ફોન અને બેંક એપનો કંટ્રોલ આપે છે.",
    "The caller asked you to pay or transfer money": "કૉલ કરનારે પૈસા ચૂકવવા કે ટ્રાન્સફર કરવા કહ્યું",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "કૉલ પર અણધારી પૈસાની માંગણી છેતરપિંડીની ઓળખ છે.",
    "The caller asked for Aadhaar, PAN or bank details": "કૉલ કરનારે આધાર, PAN કે બેંકની વિગતો માંગી",
    "These can be misused to open loans or accounts in your name.": "આનો દુરુપયોગ કરીને તમારા નામે લોન કે ખાતાં ખોલી શકાય છે.",
    "The caller told you not to hang up": "કૉલ કરનારે ફોન ન મૂકવા કહ્યું",
    "Keeping you on the line stops you from checking with anyone else.": "તમને લાઇન પર રાખવાથી તમે બીજા કોઈ પાસે ખાતરી કરી શકતા નથી.",
    "The caller demanded a video call": "કૉલ કરનારે વીડિયો કૉલનો આગ્રહ કર્યો",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'ડિજિટલ અરેસ્ટ' કૌભાંડોમાં નકલી ગણવેશ અને ઓફિસ સાથે વીડિયો કૉલ વપરાય છે.",
    "The caller rushed you": "કૉલ કરનારે ઉતાવળ કરાવી",
    "Rushing you is meant to stop you from thinking or checking.": "ઉતાવળ એટલે કરાવાય છે કે તમે વિચારી કે તપાસી ન શકો.",
    "The caller threatened arrest or legal action": "કૉલ કરનારે ધરપકડ કે કાયદેસર કાર્યવાહીની ધમકી આપી",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "પોલીસ અને એજન્સીઓ ફોન પર ધરપકડની ધમકી આપતી નથી, ન કેસ બંધ કરવા પૈસા માંગે છે.",
    "The caller threatened to block your account or SIM": "કૉલ કરનારે ખાતું કે SIM બંધ કરવાની ધમકી આપી",
    "Threats of blocking are used to create panic.": "બંધ કરવાની ધમકીઓ ગભરાટ ઊભો કરવા અપાય છે.",
    "The caller told you to keep it secret": "કૉલ કરનારે વાત ગુપ્ત રાખવા કહ્યું",
    "Being told not to tell anyone is a strong sign of a scam.": "કોઈને ન કહેવાનું કહેવું એ કૌભાંડનો મજબૂત સંકેત છે.",
    "The caller said you won something": "કૉલ કરનારે કહ્યું કે તમે કંઈક જીત્યા છો",
    "Prize calls end with a fee or a request for details.": "ઇનામના કૉલ અંતે ફી કે વિગતોની માંગણીમાં પૂરા થાય છે.",
    "Matches a common impersonation scam": "બીજાના નામે થતા સામાન્ય કૌભાંડ સાથે મેળ ખાય છે",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "કોઈ પોતાને બેંક, પોલીસ કે ટેલિકૉમ કંપની ગણાવીને OTP, પૈસા, એપ કે વીડિયો કૉલ માંગે, તો આ બીજાના નામે થતી છેતરપિંડીની સામાન્ય રીત છે.",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "તમે પહેલેથી ચૂકવ્યું હોય કે OTP કહ્યો હોય, તો તરત બેંકને કૉલ કરો, પછી 1930 પર કૉલ કરો.",
    "Block the sender and report the message as spam in your messaging app.": "મોકલનારને બ્લોક કરો અને તમારી મેસેજિંગ એપમાં મેસેજને સ્પામ તરીકે રિપોર્ટ કરો.",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "તેમના કહેવાથી કોઈ એપ નાખી હોય, તો હમણાં કાઢી નાખો, પછી બીજા ઉપકરણ પરથી તમારા બેંકિંગ પાસવર્ડ બદલો.",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "કૉલ પૂરો કરો. કોઈ પોતાને પોલીસ કે બેંક ગણાવે તો પણ તમે ફોન મૂકી શકો છો.",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "તે સંસ્થાને તેની સત્તાવાર વેબસાઇટ, તમારા કાર્ડ કે પાસબુક પરના નંબર પર જાતે કૉલ કરો.",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "કંઈ પણ ગરબડ લાગે, તો કૉલ કરનારનું કહ્યું કરતા પહેલાં સંસ્થાના સત્તાવાર નંબર પર કૉલ કરો.",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "જવાબ ન આપો, લિંક પર ક્લિક ન કરો, મેસેજમાંના નંબર પર કૉલ ન કરો, અને OTP, PIN કે દસ્તાવેજો ન આપો.",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "આ કોઈ કંપની કે બેંકના નામે હોય, તો તેમની સત્તાવાર એપ કે વેબસાઇટથી જાતે સંપર્ક કરો.",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "આની અપેક્ષા ન હોય, તો કંઈ કરતા પહેલાં મોકલનાર પાસે બીજી રીતે ખાતરી કરો.",
    "Your description": "તમે જણાવેલું",
    "Scam pattern rules": "કૌભાંડની રીતોના નિયમો",
    "Contains a link": "તેમાં એક લિંક છે",
    "Links in unexpected messages deserve extra care.": "અણધાર્યા મેસેજમાંની લિંક સાથે વધુ સાવધાની જરૂરી છે.",
    "Payment details found": "ચુકવણીની વિગતો મળી",
    "Mentions a UPI ID": "તેમાં એક UPI ID છે",
    "Contact details found": "સંપર્કની વિગતો મળી",
    "Asks you to contact a phone number": "કોઈ ફોન નંબર પર સંપર્ક કરવા કહે છે",
    "Asks you to pay a personal UPI ID": "કોઈ ખાનગી UPI ID પર ચૂકવવા કહે છે",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "કોઈ વ્યક્તિના UPI ID પર મોકલેલા પૈસા સહેલાઈથી પાછા થતા નથી. સાચી કંપનીઓ સત્તાવાર, ચકાસી શકાય તેવી રીતે પૈસા લે છે.",
    "The link in this message has warning signs.": "આ મેસેજની લિંકમાં જોખમના સંકેતો છે.",
    # --- risk engine
    "Some sources were unavailable.": "કેટલાક સ્રોતો ઉપલબ્ધ નહોતા.",
    "A threat-intelligence source reported this as harmful.": "જોખમોની માહિતી આપતા એક સ્રોતે આને હાનિકારક ગણાવ્યું.",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "આને ફક્ત ChakraViewના પોતાના કૌભાંડ-રીતોના નિયમોએ તપાસ્યું છે, અને તે નવી યુક્તિઓ ચૂકી શકે છે.",
    "Only the first part of a long input was checked.": "લાંબા લખાણનો ફક્ત પહેલો ભાગ તપાસાયો.",
    "The input was longer than our limit, so only the first part was checked.": "લખાણ અમારી મર્યાદા કરતાં લાંબું હતું, તેથી ફક્ત પહેલો ભાગ તપાસાયો.",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "જાણીતું જોખમ ન મળવું એ સાબિત કરતું નથી કે કંઈક સુરક્ષિત છે. દરરોજ નવાં કૌભાંડો આવે છે.",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "આપમેળે થતી તપાસો ખોટી હોઈ શકે. શંકા હોય તો સત્તાવાર માધ્યમથી ખાતરી કરો.",
    "No reputation source could check this.": "કોઈ વિશ્વસનીયતા સ્રોત આ તપાસી શક્યો નહીં.",
    "Built-in rules can miss new or unusual scams.": "અમારા નિયમો નવાં કે અસામાન્ય કૌભાંડો ચૂકી શકે છે.",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "રાષ્ટ્રીય સાયબર ક્રાઇમ હેલ્પલાઇન (છેતરપિંડીમાં પૈસા જાય તો: શક્ય એટલી જલ્દી કૉલ કરો)",
    "National Cyber Crime Reporting Portal": "રાષ્ટ્રીય સાયબર ક્રાઇમ રિપોર્ટિંગ પોર્ટલ",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "વિનંતી સમજાઈ નહીં.",
        "Please sign in to continue.": "આગળ વધવા સાઇન ઇન કરો.",
        "You don't have permission to do that.": "તમને આ કરવાની પરવાનગી નથી.",
        "We couldn't find what you were looking for.": "તમે જે શોધતા હતા તે અમને મળ્યું નહીં.",
        "That action isn't supported here.": "અહીં આ કામ થઈ શકતું નથી.",
        "That conflicts with the current state. Please refresh and try again.": "આ હાલની સ્થિતિ સાથે મેળ ખાતું નથી. પેજ રિફ્રેશ કરીને ફરી પ્રયાસ કરો.",
        "That's too large to process.": "આ તપાસવા માટે ખૂબ મોટું છે.",
        "That file or content type isn't supported.": "આ ફાઇલ કે સામગ્રીનો પ્રકાર ચાલતો નથી.",
        "Some of the details need fixing.": "કેટલીક વિગતો સુધારવી પડશે.",
        "Too many requests. Please wait a little and try again.": "ખૂબ વધુ વિનંતીઓ. થોડી રાહ જોઈને ફરી પ્રયાસ કરો.",
        "We couldn't run any checks right now. Please try again later.": "અમે હમણાં કોઈ તપાસ કરી શક્યા નહીં. થોડી વાર પછી ફરી પ્રયાસ કરો.",
        "Something went wrong on our side. Please try again.": "અમારી બાજુ કંઈક ખોટું થયું. ફરી પ્રયાસ કરો.",
        "Please paste a web address.": "કોઈ વેબ સરનામું પેસ્ટ કરો.",
        "That web address is too long to check.": "આ વેબ સરનામું તપાસવા માટે ખૂબ લાંબું છે.",
        "A web address can't contain spaces.": "વેબ સરનામામાં ખાલી જગ્યા ન હોઈ શકે.",
        "That isn't a web address. It's a type of link we never open.": "આ વેબ સરનામું નથી. આ એવી લિંક છે જે અમે ક્યારેય ખોલતા નથી.",
        "Added https:// because no scheme was given.": "શરૂઆત આપી ન હોવાથી https:// ઉમેર્યું.",
        "Only http and https web addresses can be checked.": "ફક્ત http અને https વેબ સરનામાં તપાસી શકાય છે.",
        "That web address is missing a website name.": "આ વેબ સરનામામાં વેબસાઇટનું નામ નથી.",
        "Ignored the part after '#', which never reaches the website.": "'#' પછીનો ભાગ છોડી દીધો, જે ક્યારેય વેબસાઇટ સુધી પહોંચતો નથી.",
        "That doesn't look like a valid web address.": "આ સાચું વેબ સરનામું લાગતું નથી.",
        "That website name isn't valid.": "વેબસાઇટનું આ નામ સાચું નથી.",
        "An account with this email already exists. Try signing in instead.": "આ ઇમેઇલનું એકાઉન્ટ પહેલેથી છે. તેના બદલે સાઇન ઇન કરી જુઓ.",
        "Don't include your email name in your password.": "પાસવર્ડમાં તમારા ઇમેઇલનું નામ ન રાખો.",
        "If an account exists for that email, we've sent a link to reset the password.": "તે ઇમેઇલનું એકાઉન્ટ હોય, તો અમે પાસવર્ડ રીસેટ કરવાની લિંક મોકલી છે.",
        "That email and password don't match. Please try again.": "ઇમેઇલ અને પાસવર્ડ મેળ ખાતા નથી. ફરી પ્રયાસ કરો.",
        "That password is too easy to guess. Try a few random words together.": "આ પાસવર્ડનો અંદાજ લગાવવો ખૂબ સહેલો છે. થોડા અસંબંધિત શબ્દો સાથે અજમાવો.",
        "That password isn't right.": "આ પાસવર્ડ સાચો નથી.",
        "This request came from another website.": "આ વિનંતી બીજી વેબસાઇટ પરથી આવી.",
        "This reset link has expired or was already used. Request a new one.": "આ રીસેટ લિંકની મુદત પૂરી થઈ છે કે પહેલેથી વપરાઈ ગઈ છે. નવી લિંક માંગો.",
        "This reset link isn't valid. Request a new one.": "આ રીસેટ લિંક સાચી નથી. નવી લિંક માંગો.",
        "This result is too old to save. Run the check again, then save it.": "આ પરિણામ સેવ કરવા માટે ખૂબ જૂનું છે. ફરી તપાસ કરો, પછી સેવ કરો.",
        "Your current password isn't right.": "તમારો હાલનો પાસવર્ડ સાચો નથી.",
        "Your session security check failed. Please refresh the page.": "તમારા સેશનની સુરક્ષા તપાસ નિષ્ફળ ગઈ. પેજ રિફ્રેશ કરો.",
        "This confirmation link isn't valid. Request a new one.": "આ પુષ્ટિ લિંક સાચી નથી. નવી લિંક માંગો.",
        "This confirmation link has expired or was already used. Request a new one.": "આ પુષ્ટિ લિંકની મુદત પૂરી થઈ છે કે પહેલેથી વપરાઈ ગઈ છે. નવી લિંક માંગો.",
        "Your email is already confirmed.": "તમારો ઇમેઇલ પહેલેથી પુષ્ટ થયેલો છે.",
        "We've sent a confirmation link to your email.": "અમે તમારા ઇમેઇલ પર પુષ્ટિ લિંક મોકલી છે.",
    }
)

# English with {placeholders} -> Gujarati. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "ખૂબ વધુ વિનંતીઓ. {n} સેકન્ડ પછી ફરી પ્રયાસ કરો.",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "ખૂબ વધુ વિનંતીઓ. {n} મિનિટ પછી ફરી પ્રયાસ કરો.",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "ખૂબ વધુ વિનંતીઓ. {n} કલાક પછી ફરી પ્રયાસ કરો.",
    ),
    ("Use at least {n} characters.", "ઓછામાં ઓછા {n} અક્ષરો વાપરો."),
    ("Use at most {n} characters.", "વધુમાં વધુ {n} અક્ષરો વાપરો."),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "છેતરનારા ઘણીવાર રજિસ્ટર કરે છે તેવો “.{suffix}” અંત વાપરે છે",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}”નું નામ લે છે, પણ તેની સત્તાવાર વેબસાઇટ નથી",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "સરનામામાં “{brand}” લખ્યું છે, પણ સાચી વેબસાઇટ {reg} છે. {brand2}ની સત્તાવાર સાઇટ્સમાં {sites} છે.",
    ),
    ("Looks like {d} but isn't", "{d} જેવું દેખાય છે, પણ તે નથી"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}”ની જોડણી {brand}ની સાચી વેબસાઇટ ({d}) જેવી બનાવી છે. મળતાં આવતાં નામ ફિશિંગની સામાન્ય યુક્તિ છે.",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words} જેવા શબ્દો તમારી વિગતો માંગતી ફિશિંગ લિંકમાં સામાન્ય છે.",
    ),
    ("Listed by {name}", "{name}ની યાદીમાં છે"),
    ("{name} reports this address as {category}.", "{name} મુજબ આ સરનામું {category} છે."),
    ("Reported as {category}", "{category} તરીકે નોંધાયું"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name} સુધી પહોંચી શકાયું નહીં, તેથી તેનાં પરિણામો સામેલ નથી.",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name}એ સમયસર જવાબ ન આપ્યો, તેથી તેનાં પરિણામો સામેલ નથી.",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} હજી આ સર્વર પર ચાલુ નથી, તેથી તેનાં પરિણામો સામેલ નથી.",
    ),
    ("Contains a risky link ({site})", "તેમાં એક જોખમી લિંક છે ({site})"),
    ("Link to {site}: {cls}", "{site}ની લિંક: {cls}"),
    ("Caller claimed to be: {who}", "કૉલ કરનારે પોતાને ગણાવ્યા: {who}"),
    ("Phone call · caller claimed {who}", "ફોન કૉલ · કૉલ કરનારે પોતાને ગણાવ્યા {who}"),
    ("{label} · {n} characters", "{label} · {n} અક્ષરો"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "ફિશિંગ",
    "malware": "માલવેર",
    "harmful": "હાનિકારક",
    "unwanted software": "અનિચ્છનીય સૉફ્ટવેર",
    "harmful app": "હાનિકારક એપ",
    "previously malware": "પહેલાં માલવેરવાળું",
    "critical": "અત્યંત જોખમ",
    "high": "ઊંચું જોખમ",
    "medium": "મધ્યમ જોખમ",
    "low": "ઓછું જોખમ",
    "no known threat": "કોઈ જાણીતું જોખમ નથી",
    "unable to verify": "તપાસી શકાયું નહીં",
    "bank": "બેંક",
    "police or government": "પોલીસ કે સરકાર",
    "courier": "કુરિયર",
    "telecom": "ફોન કંપની",
    "customer support": "કસ્ટમર સપોર્ટ",
    "investment": "રોકાણ સલાહકાર",
    "employer": "નોકરી આપતી કંપની",
    "family or friend": "પરિવાર કે મિત્ર",
    "other": "બીજું કોઈ",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp મેસેજ",
    "Email": "ઇમેઇલ",
    "Job offer": "નોકરીની ઓફર",
    "Loan offer": "લોનની ઓફર",
    "Investment offer": "રોકાણની ઓફર",
    "Prize or lottery message": "ઇનામ કે લોટરીનો મેસેજ",
    "Shopping offer": "શોપિંગ ઓફર",
    "Donation request": "દાનની માંગણી",
    "Payment request": "પેમેન્ટની માંગણી",
    "Phone call": "ફોન કૉલ",
    "Message": "મેસેજ",
}

_KIND = {
    "sms": "આ SMS",
    "whatsapp": "આ WhatsApp મેસેજ",
    "email": "આ ઇમેઇલ",
    "job": "નોકરીની આ ઓફર",
    "loan": "લોનની આ ઓફર",
    "investment": "રોકાણની આ ઓફર",
    "lottery": "ઇનામ કે લોટરીનો આ મેસેજ",
    "shopping": "આ શોપિંગ ઓફર",
    "donation": "દાનની આ માંગણી",
    "payment": "પેમેન્ટની આ માંગણી",
    "call": "આ ફોન કૉલ",
    "other": "આ મેસેજ",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Gujarati from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"આ લિંકમાં કૌભાંડના પાકા સંકેતો છે ({top_one or 'નીચે જુઓ'}). તેને ન ખોલો અને કોઈ વિગતો ન નાખો."
            case "high":
                return f"આ લિંકમાં ગંભીર જોખમના સંકેતો છે: {top_one or 'નીચે જુઓ'}. તેને કૌભાંડ માનીને ચાલો."
            case "medium":
                return "આ લિંકમાં કેટલાક જોખમના સંકેતો છે. સાવધ રહો, અને વાપરતા પહેલાં મોકલનાર પાસે બીજી રીતે ખાતરી કરો."
            case "low":
                return f"{site}માં અમને હળવા જોખમના સંકેતો મળ્યા, પણ અમારી તપાસ અધૂરી છે. સાવધ રહો."
            case "unable_to_verify":
                return f"અમે હમણાં {site}ને કોઈ જોખમ યાદી સાથે મેળવી શક્યા નહીં, અને તેના સરનામામાં કોઈ સ્પષ્ટ યુક્તિ દેખાઈ નહીં. એનો અર્થ એ નથી કે તે સુરક્ષિત છે."
            case _:
                return f"અમારી તપાસમાં {site}માં કોઈ જાણીતી સમસ્યા મળી નહીં. આ સુરક્ષિત હોવાની ગેરંટી નથી."
    kind = _KIND.get(a.context, "આ મેસેજ")
    match cls:
        case "critical":
            action = (
                "ફોન મૂકી દો, અને કંઈ ન આપો, કંઈ ન કહો."
                if a.context == "call"
                else "જવાબ ન આપો, પૈસા ન મોકલો, કંઈ ન કહો."
            )
            return f"{kind} જાણીતાં કૌભાંડોની રીતો સાથે મેળ ખાય છે: {top_two}. {action}"
        case "high":
            return f"{kind}માં કૌભાંડના ગંભીર સંકેતો છે: {top_two}."
        case "medium":
            return (
                f"{kind}માં કેટલાક જોખમના સંકેતો છે ({top_two}). કંઈ કરતા પહેલાં સત્તાવાર માધ્યમથી ખાતરી કરો."
            )
        case "low":
            return f"{kind}માં એક હળવો જોખમનો સંકેત મળ્યો. સાવધ રહો અને ખાતરી ન હોય તો તપાસો."
        case "unable_to_verify":
            return f"અમે {kind} પૂરેપૂરું તપાસી શક્યા નહીં."
        case _:
            return f"અમારા નિયમોને {kind}માં કૌભાંડની સામાન્ય રીતો મળી નહીં. આ સાચું હોવાની ગેરંટી નથી."
