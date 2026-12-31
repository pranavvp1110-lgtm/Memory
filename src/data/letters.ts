export type LetterBlastType =
  | 'butterflies'
  | 'hearts'
  | 'petals'
  | 'stars'
  | 'fireworks'
  | 'confetti'
  | 'snowglow'
  | 'grand';

export interface LoveLetter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  salutation: string;
  body: string;
  closing: string;
  blastType?: LetterBlastType;
}

/**
 * ============================================================================
 *  LETTERS INSIDE THE GOLDEN LETTER BOX (Floor 4 — Beside the Golden Door)
 * ============================================================================
 *  Add more letters anytime by appending another object to LOVE_LETTERS!
 * ============================================================================
 */
export const LOVE_LETTERS: LoveLetter[] = [
  {
    id: 'letter-01',
    number: '01',
    title: 'For Arpita — Thank You for This Whole Year',
    subtitle: 'Open this one slowly ❤️',
    date: 'New Year’s Eve',
    salutation: 'My dearest Arpita,',
    body: 'Thankkkk youuu soo muchhhh Arpitaaaaa forrrr staying with mee for whole yearr mujhe jhelne keliye mujhe hasane keliye mujhe rote hue sth dene keliye mere sth rehne keliye ye pglet diwana tera pgl he par bacha he humesha sth rhega tere humesha pgl rhega tere liye ye saal aagle saal bhtt sare saal humesha tera rhega humesha apke dil mein rhunag humesha tu mere dil mein rhegi teri jesi dost pyar krne vali nhi mil skti re mujhe tune ye saal mera sbse besttt kiya heee and Im so gladd kii mein yee naya saal apke sth start krra huu apke sth rehra hu apke sth enjoy krra huuu apke sth rhunga mee toh iss world kaaa sbseeeeee best ldka bestt insan rhaunga jo apke sth rhega apka rhega thankkk youu goddd for giving me this',
    closing: 'Always yours, tera pglet ❤️',
    blastType: 'butterflies',
  },
  {
    id: 'letter-02',
    number: '02',
    title: 'From Jan to Dec — Our College Route & Chaos',
    subtitle: 'Diu, Goa, birthday & daily tiffin memories 💕',
    date: 'New Year’s Eve',
    salutation: 'Meri cutuuu,',
    body: 'Kese ye saal chalu hua tha na Jan se abhi ham dec mein he kese tu peevhle saal diu mein thi aur ham msttt vc kiya baat kuya vo ups and downs saal mein tera gussa krna chodna mujheee sbb kuch mein fail hua tu sth rehna mere tera mstt goa jana tera dur hona udhr jake ankek baat par uske baat tere se aur close ana tere se aur pyar krna tuje aur chana aap manali jana firse aap dir jana par yk kitna bhi kuch hoahye dur jaye koi aye mein utna he usses jyada pyar tujse krta rhaunga aur uske vajese apka vapas ana mere sthhhhhh apka sbse best birthday manana aur bhtt krna tha birthday pe apke par jitna hua kiya sorry pglo iss saal aur bda krenge mstt clg ki ghr aate samay khana is mandtory fir vo madras ho yaa momos yaa chole bhature yaa pav bhaji yaa fir ek vadapav he ki na hoo khana jaurui tha msttt mein apko har roj auto chodna apka auto ke numbers note krnaaa aap safe ghr pichna cutuuu train mein bheed mein apko protect krna apke sth rehna aadhe saal hamne yehi kiya aur yee mujhe bhtt yaad ata khana pina clg jana khana clg mein fir ghr aate samay khana fir ghr jana this route was ekdum mstt aur macd ka commong bathroom toh humara heheheh apka dantna har bar clg mein gussa krna hasana dono sth mein tiffin khana aur apke dushman ki vhogli krna hehehe bhttt mstt saal tha ye adha bhtttt mstttt thankkkk youuu jiiiiiiii 🥰🥰💕❤️😍😘😁😁',
    closing: 'Always protecting you, tera pglet ❤️',
    blastType: 'hearts',
  },
  {
    id: 'letter-03',
    number: '03',
    title: 'Meri Pgl, Mera Rasgulla & Happy New Year Pilluu',
    subtitle: 'For every sweet, spicy & cute memory ❤️',
    date: 'New Year’s Eve',
    salutation: 'Meri jaan, pilluuuu,',
    body: 'Meri pglo he pgl ldki hee meri gussel bacha he mera pyara bacha he mera cutu bacha he mera rasgulla rasmalai he meri tuuu bhttt pyarii godh aahes tuu tula khaun taken mii vo yaade teri godh yaade tikkat yaade toh kbhi thodishi ambat yaade apke sth ki hunesha mujheeee hasi lati heee gussa bhi tera mujhe khushi lata jab yaade apke sth par jbb schme hoti toh dar lgta uss gusse se devijii iss saal ne mujhe btaya he yaar pyar kro you will get them yes im getting her kbhi tujse dur nhi jaunga humesha tere pass rhaunga huemsha tera rhaunga kitna bhi gussa krle kitna ladle marr mujhe humesha apka sirf apka jese iss saal rha vese he aagle bhttt sare countlesss saal tere sth rhaunga tuje sataunga har saal satana 1%ke interest se bdega aur pyar 1/0% se bdega apkeliye har saal aur apko bhi apka rent bdana pdega har ka huggu kissu madamjii I loveeee youuuu merii jaan Happyyyyyy neww yearrr pilluuuu😘😘🥰🥰❤️',
    closing: 'Forever yours, tera satane wala ❤️',
    blastType: 'petals',
  },
  {
    id: 'letter-04',
    number: '04',
    title: 'Vadala Nights, Backseat & Bus Stop Kisses',
    subtitle: 'My most missing-you chapter ✨',
    date: 'New Year’s Eve',
    salutation: 'Meri pasandida ldki,',
    body: 'Then starts myyy mostt missing you parttt meeri train ka sthi mera stn pe khane ka sthi mujhse dur jara tha vadala yaarrrrr vadala jake vo aur odhyi krne vala tha par vadala was also hest for me ki vo khush thi usko mstt aram krne milna thaaa fir humara dusra route chalu hua mein ata stn vadala fir udhr se uske ghr janeka mstt udhr se bus leneka kyuki madamji ke per sth nhid dete naaa fir uske baat u ke sth stn ana aur taxi ki oeeche vali seat toh humari kuch hehehehe makeup kissu uska lip gloss bnana kbhi kbui wahi lip gloss nikalana doston se chupke hath dalan dekhna koi he toh nhi naa oeevhese cctv ke trh clg jana uske liye toifin lana acha rha toh madamji meri bachi sbse khushi ka face dekhne bachi he meri khush hinati jldise acha miljye kuch isliye mein mila hu ki vo khush rhe humesha fir mstt petu bhrke khana madam ko khilana fir unke bhai ka tiffin se bhi khana bss khana ham bss khate the chatore clg chutne ke baad mein wait krta tha vo bus stop ka jisne humare sare hugg kisss forehead kiss baate msti dekhi hee sbsee best part to end an dat sbse bestt apne pasandida ldki ko hug kissi krr janeka soo loving naaa arpitaa i loveeee youuu pilluuuuuuuuii',
    closing: 'Missing you always, I love you pilluuu ❤️',
    blastType: 'stars',
  },
  {
    id: 'letter-05',
    number: '05',
    title: 'Saree, Ganapati, SIH & Pune Magic',
    subtitle: 'Our leader Arpitaajiii & unforgettable days 🎆',
    date: 'New Year’s Eve',
    salutation: 'Sundariiii, our leader,',
    body: 'Then she wears a saree yaar sare oheni mtlb mere heart failure ganapati mein ktii pyari godh sundar dikhti hee voo bhttt sundarrrrr i cant say it in words itni aundar dikhtiii he aap sundariiii uske dekh mera dil dhadkna he ruk dee yesa cutuuuu firrrr chalu hua humara sih the sih bhaiii sih ke vkt bhtt maze kiye bhtt sare maze bhtt sari ideas bhtt sari msti hasi aur thodusa jhagda par vo hame aur close laya vo jhgada late tkk rukna uske sth late tkk reh pana uske sth without any tensions bhai kitna mstt tha uske sth scooty oe ghumna mumbai mein uske sthhh mumbai mein ganapati mein jana aur darshan krna kitna msttt thaaa vo dono darshan lene gye the awww yaarrr usko chidna kaam krte hue usko khish krdena uski khushi jab ham select hue yaya humara leader arpitaaajiiiii congratulations madamjiii aur firse late tkk ruke ek sih complete krna aur firrrr the bestt theee bestttt abb tkk uske sth naaa koi kuch keh ske naa koi kuch krr ske with the permission of all ham gye pune it was like mstt vande bharat mein uske sth baithnaaaa khelnaaaa udhr bhi ladyi hue par uk har ek ladyi hame aur close lee aayi bhttttt pune was the best uske sth vo competiotion mein jana humara leader udhr enjoy krna msti krnaaa msttttt ghumnaaaaa vo bhi parents ke permision ke sth jana besttttt yayaya yaya arpitaaaaa',
    closing: 'Always proud of you, my leader ❤️',
    blastType: 'fireworks',
  },
  {
    id: 'letter-06',
    number: '06',
    title: 'Surprises, Biryani, First Car Ride & Your Care',
    subtitle: 'Every little surprise & sweet sleep ✨',
    date: 'New Year’s Eve',
    salutation: 'My cutuuu bachiii,',
    body: 'Usko diya meine surpises uske sth scooty oe ghumna hua chalu uska ghr ana ghrme msttt mstiii krna aur kuch nhi krneka bolke kuch yoh krneka baate krneka uske sth doo har biryani bnake usko khilana aur vo khush honaaaaa uske sth sonaa pyri raat ussko pass mein leke ekdummmm soneka vo meri bachi jesiii cutusi soti hee tuu bhttt cutuuu bhtt pyari lgti he tuuu bet on itt koi bhi kahega bachi sori hee cutuuu uske sth scooty pe ghumneka bichara ko abhi boldiya nhi ara molne aur suprise diya uski khush dekhe lga yaaa thats what i want yaar mein jeet gya hu yaar aur kuch nhi chye mujhe uski khushi he toh chyee mujheeeee aur firse usko bina btaye abhi gyaaaa awwww myyy cutuuuu uske sth car ride krna uska meri gadi mein pheli bar baithnekaaa kitna msttt naaa deviji khud mere gadi mein baithi uski khushi dekhni chye kitni khish hogyi thi car dekh bachi meriii cutuuuuuu usne mera khyl rkhna jab mein ajari hoto ani tu kiti kalji ghetlelis majhi mla khyla dilas khau ghatl mujhe vicks lgaya kitna kuch kiya mera kalji liya thankkk youuuuu madamjiiiii thankkk youuu sooo muchhhhh',
    closing: 'Thank you madamjiii, always yours ❤️',
    blastType: 'confetti',
  },
  {
    id: 'letter-07',
    number: '07',
    title: 'Blue Mermaid Diwali & Lonavala Ki Thandi',
    subtitle: '10-minute Maggi & the best view with you ❄️',
    date: 'New Year’s Eve',
    salutation: 'Meri hottieeeee fataka,',
    body: 'Vo sbse pretty diwali thi kyuki usme orettyy dresss pheni thi usneee bhtt prettyyy dresss jo bhtt sundarrr thi ekdum blue mermaid meriiii ekdumm cutuuuuu meriiii hottieeeee fataka thi meraaaa mera fataka aag ka fir ham gye itna garami kr baat humara sbse phela long journey sirf ham dono sirf ham do o jo kbhi utne subha uthi nhi usko leke raat ke andhefe mein thandiii mein msttt ham gyeeree lonavala sbse best decision tha janeka msttt thandiii par mera garami fataka ka oacket mera sth tha toh munhe tha di nhi glri thi par mein bachi bicharii kudkudun geleli bichsri khuo tha di valeli cutusi helmet sacrf javket choti bachi jese tyar krke lee gya tha kya thandi tha bhai mstttt hawa buchari ko bhtt tha di lgaa par best view ke sth uske sth vo 10min maggie khayay wowwww yaarr best view with best persoon in your life hits besttttumm bestttt scenes yaarrr yedoooo meriiii mstt ghrka aake sogya ham dono per filake yaarrr cutu meri bachiiiii🥰🥰💕❤️',
    closing: 'Forever cold hills, warm heart with you ❤️',
    blastType: 'snowglow',
  },
  {
    id: 'letter-08',
    number: '08',
    title: 'My Lucky Girl — Happy New Year Pilluu',
    subtitle: 'My promise for every year ahead ❤️',
    date: 'New Year’s Eve',
    salutation: 'Thankkkkk youuu balaaa,',
    body: 'Thankkkkk youuu balaaa aaj naya saal chalu hua hee yee naye saal bhi mein apke sth usses jyada khush rehna chta hu sbse jyada hasna rona chta huuu sbb apke sth he krna chta huuu jese aap humari ghr ki laxmi ho madam aap aneke baat sbb acha hua hee yee meri life mein khushi aayi car aayi he mera phone aya hee tv aya machine aya humari lucky gurl laxmjiji yese sth rhiyooo mere sth meri luckyy girl iss saal bhi bhtt acha krenge bhtt msti krenge bhtt khush rkhunga tuje oeeche saal se jyada vada he mera tu meri rhegi humesha tuje humesha khush rkhunga vada he mera tuje kbhi nhi roulunga yedo sirf tera bnke rhaunga thannkk youu sooo muchhh humesha tera rhaungaaa humesha apki seva mein rhaunga I loveeee youuuu pilluuuuu Happyyyyyy new yearrrr pilluuuuuu ❤️❤️💕🥰🥰',
    closing: 'Humesha tera, Happy New Year pilluuuu ❤️',
    blastType: 'grand',
  },
];
