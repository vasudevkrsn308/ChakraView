"""Bengali text for check results. Keys are the exact English the engines write.

Same keys as hi.py. When an engine sentence changes, update every language file;
tests/test_i18n.py fails if an evaluation input leaves English behind.
"""

from app.modules.risk.schemas import Assessment

JOIN = " আর "

EXACT: dict[str, str] = {
    # --- URL checks: titles and explanations
    "Web address check": "ওয়েব ঠিকানা যাচাই",
    "Uses a bare number address instead of a website name": "ওয়েবসাইটের নামের বদলে শুধু নম্বরের ঠিকানা ব্যবহার করে",
    "Real banks, shops and government sites use names, not raw IP addresses.": "আসল ব্যাংক, দোকান আর সরকারি সাইট নাম ব্যবহার করে, শুধু নম্বরের IP ঠিকানা নয়।",
    "Hides the real website behind an '@'": "'@'-এর পেছনে আসল ওয়েবসাইট লুকায়",
    "Everything before '@' is ignored by your browser. Scammers use it to show a trusted name while sending you somewhere else.": "'@'-এর আগের সবকিছু আপনার ব্রাউজার উপেক্ষা করে। প্রতারকেরা এটা দিয়ে ভরসার নাম দেখিয়ে আপনাকে অন্য জায়গায় পাঠায়।",
    "Shortened link hides the real destination": "ছোট করা লিংক আসল গন্তব্য লুকায়",
    "Link shorteners are used legitimately, but they also hide where you'll really end up. We can't see the final website from the short link alone.": "লিংক ছোট করার পরিষেবা ঠিক কাজেও ব্যবহার হয়, কিন্তু আপনি আসলে কোথায় পৌঁছাবেন তা লুকিয়ে রাখে। শুধু ছোট লিংক থেকে আমরা শেষ ওয়েবসাইট দেখতে পাই না।",
    "Many legitimate sites use it too, so on its own this is only a weak warning sign.": "অনেক আসল সাইটও এটা ব্যবহার করে, তাই একা এটা শুধু একটা হালকা বিপদের লক্ষণ।",
    "Unusually long chain of names before the real website": "আসল ওয়েবসাইটের আগে নামের অস্বাভাবিক লম্বা শিকল",
    "Long chains are sometimes used to push the real website name out of view on phones.": "লম্বা শিকল কখনো ফোনে আসল ওয়েবসাইটের নাম চোখের আড়ালে ঠেলে দিতে ব্যবহার হয়।",
    "Uses words that pressure you to log in or verify": "লগইন বা ভেরিফাই করার চাপ দেওয়া শব্দ ব্যবহার করে",
    "Not a secure (https) address": "নিরাপদ (https) ঠিকানা নয়",
    "Anything you type on an http page can be read in transit. Never enter passwords, OTPs or card details on it.": "http পেজে আপনি যা টাইপ করেন তা পথে পড়ে ফেলা যায়। এতে কখনো পাসওয়ার্ড, OTP বা কার্ডের তথ্য দেবেন না।",
    "Uses an unusual network port": "অস্বাভাবিক নেটওয়ার্ক পোর্ট ব্যবহার করে",
    "Normal websites rarely need a port number in the address.": "সাধারণ ওয়েবসাইটের ঠিকানায় পোর্ট নম্বর খুব কমই লাগে।",
    "Very long, hard-to-read address": "খুব লম্বা, পড়তে কঠিন ঠিকানা",
    "Long addresses can hide where a link really goes.": "লম্বা ঠিকানা লুকিয়ে রাখতে পারে লিংক আসলে কোথায় যায়।",
    "Mixes letters from different alphabets": "বিভিন্ন লিপির অক্ষর মেশায়",
    "Some letters look identical but come from another alphabet, a classic way to imitate a real website name.": "কিছু অক্ষর হুবহু একরকম দেখায় কিন্তু অন্য লিপির, আসল ওয়েবসাইটের নাম নকল করার পুরনো উপায়।",
    "Uses non-English characters in the website name": "ওয়েবসাইটের নামে ইংরেজি ছাড়া অন্য অক্ষর ব্যবহার করে",
    "This is legitimate for many sites, but can also be used to imitate familiar names.": "অনেক সাইটের জন্য এটা ঠিক, তবে এটা দিয়ে চেনা নামের নকলও করা যায়।",
    # --- URL recommendations and limitations
    "We don't open the website itself, so we can't see what the page shows or where it redirects.": "আমরা নিজে ওয়েবসাইট খুলি না, তাই পেজে কী আছে বা তা কোথায় পাঠায় দেখতে পাই না।",
    "Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.": "এই লিংক খুলবেন না, আর এতে পাসওয়ার্ড, OTP, PIN বা কার্ডের তথ্য দেবেন না।",
    "If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.": "আগেই তথ্য দিয়ে থাকলে বা টাকা দিয়ে থাকলে, কার্ড বা সরকারি অ্যাপের নম্বরে ব্যাংককে কল করুন, তারপর 1930-এ কল করুন।",
    "Report the message it came in and delete it. Warn the person if it came from someone you know.": "যে মেসেজে এটা এসেছে তার বিরুদ্ধে অভিযোগ করুন আর মুছে ফেলুন। পরিচিত কারও কাছ থেকে এলে তাঁকে সতর্ক করুন।",
    "If you weren't expecting this link, confirm with the sender another way (call them) before using it.": "এই লিংকের আশা না করে থাকলে, ব্যবহারের আগে প্রেরকের কাছে অন্য উপায়ে (কল করে) নিশ্চিত হন।",
    "Type well-known website addresses yourself instead of following links.": "নামী ওয়েবসাইটের ঠিকানা লিংক থেকে না গিয়ে নিজে টাইপ করুন।",
    "Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.": "শুধু আপনার ব্যাংক বা UPI অ্যাপের ভেতরেই পেমেন্ট করুন। টাকা পেতে কখনো UPI PIN দিতে হয় না।",
    "Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.": "কোনো দোকান নিয়ে নিশ্চিত না হলে ক্যাশ অন ডেলিভারি বা নামী মার্কেটপ্লেস বেছে নিন।",
    "Scanning a QR code to receive money is always a scam. QR codes are only for paying.": "টাকা পেতে QR কোড স্ক্যান করানো সবসময় স্ক্যাম। QR কোড শুধু পেমেন্টের জন্য।",
    "Not on this threat list": "এই বিপদের তালিকায় নেই",
    # --- message rules
    "Asks for an OTP, PIN or card code": "OTP, PIN বা কার্ডের কোড চায়",
    "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.": "কোনো আসল ব্যাংক, অ্যাপ বা অফিসার কখনো আপনার কাছে OTP, UPI PIN, MPIN বা CVV চাইবে না।",
    "Says you must enter your PIN to receive money": "বলে টাকা পেতে আপনাকে PIN দিতে হবে",
    "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.": "টাকা পেতে কখনো UPI PIN বা QR কোড স্ক্যান লাগে না। PIN দিলে টাকা বেরিয়ে যায়।",
    "Threatens to block your account, card, SIM or KYC": "আপনার অ্যাকাউন্ট, কার্ড, SIM বা KYC বন্ধের হুমকি দেয়",
    "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.": "প্রতারকেরা 'KYC শেষ' বা 'অ্যাকাউন্ট বন্ধ' মেসেজ দিয়ে আতঙ্ক তৈরি করে, যাতে আপনি না ভেবে পদক্ষেপ নেন।",
    "Pushes you to act immediately": "সঙ্গে সঙ্গে পদক্ষেপ নেওয়ার চাপ দেয়",
    "Pressure to act 'now' or 'within hours' is designed to stop you from checking.": "'এখনই' বা 'কয়েক ঘণ্টার মধ্যে' করার চাপ দেওয়া হয় যাতে আপনি যাচাই করতে না পারেন।",
    "Asks you to install a screen-sharing or remote-control app": "স্ক্রিন শেয়ারিং বা রিমোট কন্ট্রোল অ্যাপ ইনস্টল করতে বলে",
    "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.": "AnyDesk বা TeamViewer-এর মতো অ্যাপ দিয়ে অন্য কেউ আপনার ফোন দেখতে আর চালাতে পারে, আপনার ব্যাংক অ্যাপও।",
    "Asks you to install an app from a link (APK file)": "লিংক (APK ফাইল) থেকে অ্যাপ ইনস্টল করতে বলে",
    "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.": "ফাইল বা লিংক দিয়ে পাঠানো অ্যাপ (Play Store থেকে নয়) ভারতে ফোন দখল করে OTP পড়ার প্রতারকদের সবচেয়ে বড় উপায়।",
    "Claims police, CBI, customs or a court is after you": "দাবি করে পুলিশ, CBI, কাস্টমস বা আদালত আপনার পেছনে লেগেছে",
    "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.": "'ডিজিটাল অ্যারেস্ট' আর ভুয়া পুলিশ/CBI/কাস্টমস কল স্ক্যাম। আসল সংস্থা মামলা মেটাতে কখনো টাকা বা ভিডিও কল চায় না।",
    "Claims a parcel is held, seized or undeliverable": "দাবি করে পার্সেল আটকানো, বাজেয়াপ্ত বা পৌঁছানো যাচ্ছে না",
    "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.": "ভুয়া কুরিয়ার আর ইন্ডিয়া পোস্টের মেসেজ লিংক দিয়ে 'ঠিকানা আপডেট করতে' বা ছোট ফি দিতে বলে।",
    "Says you've won a prize, lottery or lucky draw": "বলে আপনি পুরস্কার, লটারি বা লাকি ড্র জিতেছেন",
    "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.": "যে প্রতিযোগিতায় অংশই নেননি তা জিততে পারেন না। 'বিজয়ীদের' কাছে ফি বা তথ্য চাওয়া হয়।",
    "Asks for a fee before you get a job, loan or prize": "চাকরি, লোন বা পুরস্কার পাওয়ার আগে ফি চায়",
    "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.": "আসল নিয়োগকর্তা আর ঋণদাতা আগে রেজিস্ট্রেশন, প্রসেসিং বা সিকিউরিটি ফি চায় না।",
    "Promises guaranteed or very high returns": "নিশ্চিত বা খুব বেশি লাভের প্রতিশ্রুতি দেয়",
    "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.": "কোনো আইনি বিনিয়োগ নির্দিষ্ট বেশি লাভের গ্যারান্টি দেয় না। 'টাকা দ্বিগুণ' অফার স্ক্যাম।",
    "Offers easy money for simple online tasks": "সহজ অনলাইন কাজের বদলে সহজ আয়ের অফার দেয়",
    "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.": "'ভিডিও লাইক করুন / হোটেলকে রেটিং দিন আর আয় করুন' পার্ট-টাইম কাজ ছোট পেমেন্ট দিয়ে শুরু হয়, তারপর টাকা জমা দিতে বলে।",
    "Asks for payment by gift card or crypto": "গিফট কার্ড বা ক্রিপ্টোতে পেমেন্ট চায়",
    "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.": "গিফট কার্ড আর ক্রিপ্টোর পেমেন্ট ফেরত হয় না। আসল ব্যবসা এগুলো চায় না।",
    "Threatens to cut your electricity, gas or phone tonight": "আজ রাতে আপনার বিদ্যুৎ, গ্যাস বা ফোন কেটে দেওয়ার হুমকি দেয়",
    "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.": "'আজ রাতে বিদ্যুৎ কাটা হবে, এই অফিসারকে কল করুন' ধরনের ভুয়া মেসেজ রিমোট কন্ট্রোল আর পেমেন্ট স্ক্যামের দিকে নিয়ে যায়।",
    "Offers a refund or cashback through a link": "লিংক দিয়ে রিফান্ড বা ক্যাশব্যাকের অফার দেয়",
    "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.": "ভুয়া রিফান্ড আর ক্যাশব্যাক অফার এমন পেজে নিয়ে যায় যা কার্ডের তথ্য চুরি করে বা উল্টে পেমেন্ট শুরু করে।",
    "Asks you to keep it secret": "এটা গোপন রাখতে বলে",
    "Being told not to tell family, the bank or police is a strong sign of a scam.": "পরিবার, ব্যাংক বা পুলিশকে না জানাতে বলা স্ক্যামের পাকা লক্ষণ।",
    "Offers an instant or pre-approved loan out of the blue": "হঠাৎ তাৎক্ষণিক বা আগে থেকে মঞ্জুর লোনের অফার দেয়",
    "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.": "বেআইনি লোন অ্যাপ তাৎক্ষণিক লোনের লোভ দেখায়, তারপর মানুষকে হয়রানি করে আর তাদের কনট্যাক্ট ও ছবির অপব্যবহার করে।",
    "Asks for Aadhaar, PAN or bank details": "আধার, PAN বা ব্যাংকের তথ্য চায়",
    "Sharing ID documents or bank details with strangers enables loans and accounts in your name.": "অচেনা লোককে পরিচয়ের কাগজ বা ব্যাংকের তথ্য দিলে আপনার নামে লোন আর অ্যাকাউন্ট খোলা যায়।",
    # --- calls
    "The caller asked for an OTP": "কলার OTP চেয়েছে",
    "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account.": "কোনো ব্যাংক, কোম্পানি বা অফিসারের কখনো আপনার OTP লাগে না। এটা বললে তারা টাকা বা আপনার অ্যাকাউন্ট নিতে পারে।",
    "The caller asked for a PIN or password": "কলার PIN বা পাসওয়ার্ড চেয়েছে",
    "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone.": "কোনো সত্যিকারের মানুষ ফোনে আপনার UPI PIN, ATM PIN বা পাসওয়ার্ড চায় না।",
    "The caller asked for card details": "কলার কার্ডের তথ্য চেয়েছে",
    "Card number, expiry and CVV together let anyone make payments.": "কার্ড নম্বর, মেয়াদ আর CVV একসঙ্গে থাকলে যে কেউ পেমেন্ট করতে পারে।",
    "The caller asked you to install an app": "কলার অ্যাপ ইনস্টল করতে বলেছে",
    "Screen-sharing apps give the caller control of your phone and bank apps.": "স্ক্রিন শেয়ারিং অ্যাপ কলারকে আপনার ফোন আর ব্যাংক অ্যাপের নিয়ন্ত্রণ দিয়ে দেয়।",
    "The caller asked you to pay or transfer money": "কলার টাকা দিতে বা ট্রান্সফার করতে বলেছে",
    "Unexpected demands for payment over a call are a hallmark of fraud.": "কলে হঠাৎ টাকার দাবি প্রতারণার চিহ্ন।",
    "The caller asked for Aadhaar, PAN or bank details": "কলার আধার, PAN বা ব্যাংকের তথ্য চেয়েছে",
    "These can be misused to open loans or accounts in your name.": "এগুলোর অপব্যবহার করে আপনার নামে লোন বা অ্যাকাউন্ট খোলা যায়।",
    "The caller told you not to hang up": "কলার ফোন না কাটতে বলেছে",
    "Keeping you on the line stops you from checking with anyone else.": "আপনাকে লাইনে আটকে রাখলে আপনি অন্য কারও কাছে যাচাই করতে পারেন না।",
    "The caller demanded a video call": "কলার ভিডিও কলে আসতে বলেছে",
    "'Digital arrest' scams use video calls with fake uniforms and offices.": "'ডিজিটাল অ্যারেস্ট' স্ক্যামে ভুয়া পোশাক আর অফিসসহ ভিডিও কল ব্যবহার হয়।",
    "The caller rushed you": "কলার তাড়াহুড়ো করিয়েছে",
    "Rushing you is meant to stop you from thinking or checking.": "তাড়াহুড়ো করানো হয় যাতে আপনি ভাবতে বা যাচাই করতে না পারেন।",
    "The caller threatened arrest or legal action": "কলার গ্রেফতার বা আইনি ব্যবস্থার হুমকি দিয়েছে",
    "Police and agencies don't threaten arrest over the phone or ask for money to close a case.": "পুলিশ আর সংস্থাগুলো ফোনে গ্রেফতারের হুমকি দেয় না, মামলা বন্ধ করতে টাকাও চায় না।",
    "The caller threatened to block your account or SIM": "কলার অ্যাকাউন্ট বা SIM বন্ধের হুমকি দিয়েছে",
    "Threats of blocking are used to create panic.": "বন্ধ করার হুমকি আতঙ্ক তৈরির জন্য দেওয়া হয়।",
    "The caller told you to keep it secret": "কলার বিষয়টা গোপন রাখতে বলেছে",
    "Being told not to tell anyone is a strong sign of a scam.": "কাউকে না জানাতে বলা স্ক্যামের পাকা লক্ষণ।",
    "The caller said you won something": "কলার বলেছে আপনি কিছু জিতেছেন",
    "Prize calls end with a fee or a request for details.": "পুরস্কারের কল শেষে ফি বা তথ্য চায়।",
    "Matches a common impersonation scam": "অন্যের নামে হওয়া সাধারণ স্ক্যামের সঙ্গে মেলে",
    "Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.": "কেউ নিজেকে ব্যাংক, পুলিশ বা টেলিকম কোম্পানি বলে OTP, টাকা, অ্যাপ বা ভিডিও কল চাইলে, এটা অন্যের নামে প্রতারণার সাধারণ ধরন।",
    # --- message recommendations and evidence
    "If you already paid or shared an OTP, call your bank immediately, then call 1930.": "আগেই টাকা দিয়ে থাকলে বা OTP বলে থাকলে, সঙ্গে সঙ্গে ব্যাংককে কল করুন, তারপর 1930-এ কল করুন।",
    "Block the sender and report the message as spam in your messaging app.": "প্রেরককে ব্লক করুন আর আপনার মেসেজিং অ্যাপে মেসেজটাকে স্প্যাম হিসেবে রিপোর্ট করুন।",
    "If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.": "তাদের কথায় কোনো অ্যাপ ইনস্টল করে থাকলে এখনই মুছে ফেলুন, তারপর অন্য ডিভাইস থেকে আপনার ব্যাংকিং পাসওয়ার্ড বদলান।",
    "End the call. You can hang up on anyone, even if they claim to be police or the bank.": "কল শেষ করুন। কেউ নিজেকে পুলিশ বা ব্যাংক বললেও আপনি ফোন কেটে দিতে পারেন।",
    "Call the organisation back yourself using the number on their official website, your card or passbook.": "প্রতিষ্ঠানটির সরকারি ওয়েবসাইট, আপনার কার্ড বা পাসবইয়ে লেখা নম্বরে নিজে কল করুন।",
    "If anything felt off, call the organisation back on its official number before doing what the caller asked.": "কিছু গোলমাল মনে হলে, কলারের কথা মানার আগে প্রতিষ্ঠানটির সরকারি নম্বরে নিজে কল করুন।",
    "Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.": "উত্তর দেবেন না, লিংকে ক্লিক করবেন না, মেসেজের নম্বরে কল করবেন না, আর OTP, PIN বা কাগজপত্র দেবেন না।",
    "If it claims to be from a company or bank, contact them yourself using their official app or website.": "এটা কোনো কোম্পানি বা ব্যাংকের নামে হলে, তাদের সরকারি অ্যাপ বা ওয়েবসাইট দিয়ে নিজে যোগাযোগ করুন।",
    "If you weren't expecting this, confirm with the sender another way before acting on it.": "এর আশা না করে থাকলে, কিছু করার আগে প্রেরকের কাছে অন্য উপায়ে নিশ্চিত হন।",
    "Your description": "আপনার জানানো তথ্য",
    "Scam pattern rules": "স্ক্যামের ধরনের নিয়ম",
    "Contains a link": "এতে একটি লিংক আছে",
    "Links in unexpected messages deserve extra care.": "অপ্রত্যাশিত মেসেজের লিংক নিয়ে বাড়তি সাবধানতা দরকার।",
    "Payment details found": "পেমেন্টের তথ্য পাওয়া গেছে",
    "Mentions a UPI ID": "এতে একটি UPI ID আছে",
    "Contact details found": "যোগাযোগের তথ্য পাওয়া গেছে",
    "Asks you to contact a phone number": "একটি ফোন নম্বরে যোগাযোগ করতে বলে",
    "Asks you to pay a personal UPI ID": "একটি ব্যক্তিগত UPI ID-তে টাকা দিতে বলে",
    "Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.": "কোনো ব্যক্তির UPI ID-তে পাঠানো টাকা সহজে ফেরত হয় না। আসল কোম্পানি সরকারি, যাচাইযোগ্য উপায়ে টাকা নেয়।",
    "The link in this message has warning signs.": "এই মেসেজের লিংকে বিপদের লক্ষণ আছে।",
    # --- risk engine
    "Some sources were unavailable.": "কিছু উৎস পাওয়া যায়নি।",
    "A threat-intelligence source reported this as harmful.": "বিপদের তথ্য দেওয়া একটি উৎস এটাকে ক্ষতিকর বলেছে।",
    "Only ChakraView's built-in scam-pattern rules checked this, and they can miss new tricks.": "এটা শুধু ChakraView-এর নিজস্ব স্ক্যাম-ধরনের নিয়ম দিয়ে যাচাই হয়েছে, আর সেগুলো নতুন কৌশল ধরতে না-ও পারে।",
    "Only the first part of a long input was checked.": "লম্বা লেখার শুধু প্রথম অংশ যাচাই হয়েছে।",
    "The input was longer than our limit, so only the first part was checked.": "লেখাটা আমাদের সীমার চেয়ে লম্বা ছিল, তাই শুধু প্রথম অংশ যাচাই হয়েছে।",
    "Not finding a known threat doesn't prove something is safe. New scams appear every day.": "জানা বিপদ না পাওয়া মানে কিছু নিরাপদ এমন প্রমাণ নয়। প্রতিদিন নতুন স্ক্যাম আসে।",
    "Automated checks can be wrong. If in doubt, verify through an official channel.": "স্বয়ংক্রিয় যাচাই ভুল হতে পারে। সন্দেহ থাকলে সরকারি মাধ্যমে নিশ্চিত হন।",
    "No reputation source could check this.": "কোনো সুনামের উৎস এটা যাচাই করতে পারেনি।",
    "Built-in rules can miss new or unusual scams.": "আমাদের নিয়ম নতুন বা অস্বাভাবিক স্ক্যাম ধরতে না-ও পারে।",
    "National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)": "জাতীয় সাইবার অপরাধ হেল্পলাইন (প্রতারণায় টাকা গেলে: যত তাড়াতাড়ি সম্ভব কল করুন)",
    "National Cyber Crime Reporting Portal": "জাতীয় সাইবার অপরাধ রিপোর্টিং পোর্টাল",
}

# Error messages (API.md §1) and form validation.
EXACT.update(
    {
        "The request could not be understood.": "অনুরোধটা বোঝা যায়নি।",
        "Please sign in to continue.": "এগোতে সাইন ইন করুন।",
        "You don't have permission to do that.": "আপনার এটা করার অনুমতি নেই।",
        "We couldn't find what you were looking for.": "আপনি যা খুঁজছিলেন তা আমরা পাইনি।",
        "That action isn't supported here.": "এখানে এই কাজ করা যায় না।",
        "That conflicts with the current state. Please refresh and try again.": "এটা বর্তমান অবস্থার সঙ্গে মিলছে না। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।",
        "That's too large to process.": "এটা যাচাই করার জন্য খুব বড়।",
        "That file or content type isn't supported.": "এই ফাইল বা বিষয়ের ধরন চলে না।",
        "Some of the details need fixing.": "কিছু তথ্য ঠিক করতে হবে।",
        "Too many requests. Please wait a little and try again.": "অনেক বেশি অনুরোধ। একটু অপেক্ষা করে আবার চেষ্টা করুন।",
        "We couldn't run any checks right now. Please try again later.": "আমরা এখন কোনো যাচাই করতে পারিনি। একটু পরে আবার চেষ্টা করুন।",
        "Something went wrong on our side. Please try again.": "আমাদের দিকে কিছু ভুল হয়েছে। আবার চেষ্টা করুন।",
        "Please paste a web address.": "একটি ওয়েব ঠিকানা পেস্ট করুন।",
        "That web address is too long to check.": "এই ওয়েব ঠিকানা যাচাইয়ের জন্য খুব লম্বা।",
        "A web address can't contain spaces.": "ওয়েব ঠিকানায় ফাঁকা জায়গা থাকতে পারে না।",
        "That isn't a web address. It's a type of link we never open.": "এটা ওয়েব ঠিকানা নয়। এটা এমন লিংক যা আমরা কখনো খুলি না।",
        "Added https:// because no scheme was given.": "শুরুতে https:// যোগ করা হয়েছে, কারণ তা দেওয়া ছিল না।",
        "Only http and https web addresses can be checked.": "শুধু http আর https ওয়েব ঠিকানা যাচাই করা যায়।",
        "That web address is missing a website name.": "এই ওয়েব ঠিকানায় ওয়েবসাইটের নাম নেই।",
        "Ignored the part after '#', which never reaches the website.": "'#'-এর পরের অংশ বাদ দেওয়া হয়েছে, যা কখনো ওয়েবসাইটে পৌঁছায় না।",
        "That doesn't look like a valid web address.": "এটা সঠিক ওয়েব ঠিকানা মনে হচ্ছে না।",
        "That website name isn't valid.": "ওয়েবসাইটের এই নাম সঠিক নয়।",
        "An account with this email already exists. Try signing in instead.": "এই ইমেলের অ্যাকাউন্ট আগে থেকেই আছে। তার বদলে সাইন ইন করে দেখুন।",
        "Don't include your email name in your password.": "পাসওয়ার্ডে আপনার ইমেলের নাম রাখবেন না।",
        "If an account exists for that email, we've sent a link to reset the password.": "ওই ইমেলের অ্যাকাউন্ট থাকলে, আমরা পাসওয়ার্ড রিসেটের লিংক পাঠিয়েছি।",
        "That email and password don't match. Please try again.": "ইমেল আর পাসওয়ার্ড মিলছে না। আবার চেষ্টা করুন।",
        "That password is too easy to guess. Try a few random words together.": "এই পাসওয়ার্ড আন্দাজ করা খুব সহজ। কয়েকটি অসম্পর্কিত শব্দ একসঙ্গে চেষ্টা করুন।",
        "That password isn't right.": "এই পাসওয়ার্ড ঠিক নয়।",
        "This request came from another website.": "এই অনুরোধ অন্য একটি ওয়েবসাইট থেকে এসেছে।",
        "This reset link has expired or was already used. Request a new one.": "এই রিসেট লিংকের মেয়াদ শেষ বা আগেই ব্যবহার হয়েছে। নতুন লিংক চেয়ে নিন।",
        "This reset link isn't valid. Request a new one.": "এই রিসেট লিংক সঠিক নয়। নতুন লিংক চেয়ে নিন।",
        "This result is too old to save. Run the check again, then save it.": "এই ফলাফল সেভ করার জন্য খুব পুরনো। আবার যাচাই করুন, তারপর সেভ করুন।",
        "Your current password isn't right.": "আপনার বর্তমান পাসওয়ার্ড ঠিক নয়।",
        "Your session security check failed. Please refresh the page.": "আপনার সেশনের নিরাপত্তা যাচাই হয়নি। পেজ রিফ্রেশ করুন।",
        "This confirmation link isn't valid. Request a new one.": "এই নিশ্চিতকরণ লিংক সঠিক নয়। নতুন লিংক চেয়ে নিন।",
        "This confirmation link has expired or was already used. Request a new one.": "এই নিশ্চিতকরণ লিংকের মেয়াদ শেষ বা আগেই ব্যবহার হয়েছে। নতুন লিংক চেয়ে নিন।",
        "Your email is already confirmed.": "আপনার ইমেল আগেই নিশ্চিত হয়েছে।",
        "We've sent a confirmation link to your email.": "আমরা আপনার ইমেলে নিশ্চিতকরণ লিংক পাঠিয়েছি।",
    }
)

# English with {placeholders} -> Bengali. Captured values are looked up in WORDS first.
PATTERNS: list[tuple[str, str]] = [
    (
        "Too many requests. Please try again in {n} seconds.",
        "অনেক বেশি অনুরোধ। {n} সেকেন্ড পরে আবার চেষ্টা করুন।",
    ),
    (
        "Too many requests. Please try again in {n} minutes.",
        "অনেক বেশি অনুরোধ। {n} মিনিট পরে আবার চেষ্টা করুন।",
    ),
    (
        "Too many requests. Please try again in {n} hours.",
        "অনেক বেশি অনুরোধ। {n} ঘণ্টা পরে আবার চেষ্টা করুন।",
    ),
    ("Use at least {n} characters.", "অন্তত {n}টি অক্ষর ব্যবহার করুন।"),
    ("Use at most {n} characters.", "সর্বোচ্চ {n}টি অক্ষর ব্যবহার করুন।"),
    (
        "Uses a “.{suffix}” ending that scammers often register",
        "“.{suffix}” শেষ ব্যবহার করে, যা প্রতারকেরা প্রায়ই রেজিস্টার করে",
    ),
    (
        "Mentions “{brand}” but isn't its official website",
        "“{brand}”-এর নাম নেয়, কিন্তু তার সরকারি ওয়েবসাইট নয়",
    ),
    (
        "The address contains “{brand}”, but the real website is {reg}. {brand2}'s official sites include {sites}.",
        "ঠিকানায় “{brand}” লেখা আছে, কিন্তু আসল ওয়েবসাইট {reg}। {brand2}-এর সরকারি সাইটের মধ্যে আছে {sites}।",
    ),
    ("Looks like {d} but isn't", "{d}-এর মতো দেখায়, কিন্তু তা নয়"),
    (
        "“{reg}” is spelled to resemble {brand}'s real website ({d}). Look-alike names are a common phishing trick.",
        "“{reg}”-এর বানান {brand}-এর আসল ওয়েবসাইটের ({d}) মতো করে বানানো। মিলিয়ে বানানো নাম ফিশিংয়ের সাধারণ কৌশল।",
    ),
    (
        "Words like {words} are common in phishing links that ask for your details.",
        "{words}-এর মতো শব্দ আপনার তথ্য চাওয়া ফিশিং লিংকে সাধারণ।",
    ),
    ("Listed by {name}", "{name}-এর তালিকায় আছে"),
    ("{name} reports this address as {category}.", "{name} অনুযায়ী এই ঠিকানা {category}।"),
    ("Reported as {category}", "{category} হিসেবে রিপোর্ট করা"),
    (
        "{name} could not be reached, so its results are not included.",
        "{name}-এ পৌঁছানো যায়নি, তাই তার ফলাফল যোগ করা হয়নি।",
    ),
    (
        "{name} did not respond in time, so its results are not included.",
        "{name} সময়মতো উত্তর দেয়নি, তাই তার ফলাফল যোগ করা হয়নি।",
    ),
    (
        "{name} is not set up on this server yet, so its results are not included.",
        "{name} এখনো এই সার্ভারে চালু নেই, তাই তার ফলাফল যোগ করা হয়নি।",
    ),
    ("Contains a risky link ({site})", "এতে একটি ঝুঁকিপূর্ণ লিংক আছে ({site})"),
    ("Link to {site}: {cls}", "{site}-এর লিংক: {cls}"),
    ("Caller claimed to be: {who}", "কলার নিজের পরিচয় দিয়েছে: {who}"),
    ("Phone call · caller claimed {who}", "ফোন কল · কলার নিজের পরিচয় দিয়েছে {who}"),
    ("{label} · {n} characters", "{label} · {n}টি অক্ষর"),
]

# Values captured by PATTERNS that should themselves be translated.
WORDS: dict[str, str] = {
    "phishing": "ফিশিং",
    "malware": "ম্যালওয়্যার",
    "harmful": "ক্ষতিকর",
    "unwanted software": "অবাঞ্ছিত সফটওয়্যার",
    "harmful app": "ক্ষতিকর অ্যাপ",
    "previously malware": "আগে ম্যালওয়্যার ছিল",
    "critical": "অত্যন্ত ঝুঁকি",
    "high": "বেশি ঝুঁকি",
    "medium": "মাঝারি ঝুঁকি",
    "low": "কম ঝুঁকি",
    "no known threat": "কোনো জানা বিপদ নেই",
    "unable to verify": "যাচাই করা যায়নি",
    "bank": "ব্যাংক",
    "police or government": "পুলিশ বা সরকার",
    "courier": "কুরিয়ার",
    "telecom": "ফোন কোম্পানি",
    "customer support": "কাস্টমার সাপোর্ট",
    "investment": "বিনিয়োগ পরামর্শদাতা",
    "employer": "চাকরি দেওয়া কোম্পানি",
    "family or friend": "পরিবার বা বন্ধু",
    "other": "অন্য কেউ",
    "SMS": "SMS",
    "WhatsApp message": "WhatsApp মেসেজ",
    "Email": "ইমেল",
    "Job offer": "চাকরির অফার",
    "Loan offer": "লোনের অফার",
    "Investment offer": "বিনিয়োগের অফার",
    "Prize or lottery message": "পুরস্কার বা লটারির মেসেজ",
    "Shopping offer": "শপিং অফার",
    "Donation request": "দানের অনুরোধ",
    "Payment request": "পেমেন্টের অনুরোধ",
    "Phone call": "ফোন কল",
    "Message": "মেসেজ",
}

_KIND = {
    "sms": "এই SMS",
    "whatsapp": "এই WhatsApp মেসেজ",
    "email": "এই ইমেল",
    "job": "এই চাকরির অফার",
    "loan": "এই লোনের অফার",
    "investment": "এই বিনিয়োগের অফার",
    "lottery": "এই পুরস্কার বা লটারির মেসেজ",
    "shopping": "এই শপিং অফার",
    "donation": "এই দানের অনুরোধ",
    "payment": "এই পেমেন্টের অনুরোধ",
    "call": "এই ফোন কল",
    "other": "এই মেসেজ",
}


def summary(a: Assessment, top_two: str, top_one: str) -> str:
    """The one-line result, written in Bengali from the classification and the top warning signs."""
    cls = a.classification
    if a.input_kind in ("url", "qr"):
        site = a.subject.registrable_domain or a.subject.display
        match cls:
            case "critical":
                return f"এই লিংকে স্ক্যামের পাকা লক্ষণ আছে ({top_one or 'নিচে দেখুন'})। এটা খুলবেন না আর কোনো তথ্য দেবেন না।"
            case "high":
                return (
                    f"এই লিংকে গুরুতর বিপদের লক্ষণ আছে: {top_one or 'নিচে দেখুন'}। এটাকে স্ক্যাম ধরে নিন।"
                )
            case "medium":
                return "এই লিংকে কিছু বিপদের লক্ষণ আছে। সাবধান থাকুন, আর ব্যবহারের আগে প্রেরকের কাছে অন্য উপায়ে নিশ্চিত হন।"
            case "low":
                return f"{site}-এ আমরা হালকা বিপদের লক্ষণ পেয়েছি, তবে আমাদের যাচাই অসম্পূর্ণ। সাবধান থাকুন।"
            case "unable_to_verify":
                return f"আমরা এখন {site}-কে কোনো বিপদের তালিকার সঙ্গে মেলাতে পারিনি, আর এর ঠিকানায় কোনো স্পষ্ট কৌশল দেখা যায়নি। এর মানে এই নয় যে এটা নিরাপদ।"
            case _:
                return f"আমাদের যাচাইয়ে {site}-এ কোনো জানা সমস্যা পাওয়া যায়নি। এটা নিরাপদ হওয়ার গ্যারান্টি নয়।"
    kind = _KIND.get(a.context, "এই মেসেজ")
    match cls:
        case "critical":
            action = (
                "ফোন কাটুন, আর কিছু দেবেন না, কিছু বলবেন না।"
                if a.context == "call"
                else "উত্তর দেবেন না, টাকা পাঠাবেন না, কিছু বলবেন না।"
            )
            return f"{kind} জানা স্ক্যামের ধরনের সঙ্গে মেলে: {top_two}। {action}"
        case "high":
            return f"{kind}-এ স্ক্যামের গুরুতর লক্ষণ আছে: {top_two}।"
        case "medium":
            return f"{kind}-এ কিছু বিপদের লক্ষণ আছে ({top_two})। কিছু করার আগে সরকারি মাধ্যমে নিশ্চিত হন।"
        case "low":
            return f"{kind}-এ একটি হালকা বিপদের লক্ষণ পাওয়া গেছে। সাবধান থাকুন আর নিশ্চিত না হলে যাচাই করুন।"
        case "unable_to_verify":
            return f"আমরা {kind} পুরোপুরি যাচাই করতে পারিনি।"
        case _:
            return f"আমাদের নিয়মে {kind}-এ স্ক্যামের সাধারণ ধরন পাওয়া যায়নি। এটা আসল হওয়ার গ্যারান্টি নয়।"
