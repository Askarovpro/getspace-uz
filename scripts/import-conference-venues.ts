import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function cleanDescription(raw: string): string {
  return raw
    .replace(/[✨📍💼🎯✅–]/g, "")
    .replace(/^\s*\n/gm, "")
    .trim();
}

const VENUES_JSON = [
  {"id":23,"title":"Event Zone Premium (EM200)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Event Zone Premium (EM200) — зал, где сочетаются эстетика, комфорт и современные технологии!\nРасположение: престижный «Мечетный ряд», в самом центре города.\n\nПлощадь — 177 м², вместимость — от 50 до 200 человек.\nСовременный интерьер и премиальный уровень комфорта.\nИдеально подходит для форумов, семинаров, презентаций и деловых встреч.\n\nОснащение: 2 проектора, компьютер, смарт-доска, Wi-Fi, колонки, микрофон.","price":1700000,"maxGuests":200,"minGuests":50,"squareMeters":177,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764853844/conferencehub/hx5y7498vc5qnx1dlimo.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764853826/conferencehub/aso6wkjxos5w8ajcf0tp.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764853814/conferencehub/ek1ax85bumngygvn0jio.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764853834/conferencehub/zal5egpo7h2ptpurmbek.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764853860/conferencehub/gv0ww47ueu5zdgx0ujtp.jpg"]},
  {"id":25,"title":"Seminar Room (EM25)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Компактная и современная учебная аудитория для небольших групп до 25 человек.\nИдеально подходит для занятий, обучающих курсов и тренингов.\n\nПлощадь: 55 м².\nОснащение: проектор, компьютер, Wi-Fi, маркерная доска.","price":300000,"maxGuests":25,"minGuests":1,"squareMeters":55,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764849936/conferencehub/duitlhne2vdsll3y4kk3.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764849945/conferencehub/ufdcdjpdjpipnyeidka0.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764849954/conferencehub/g0odtxkpyskiw7wvcspt.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764849962/conferencehub/ivglcjgyiargt5iniepa.jpg"]},
  {"id":26,"title":"Event Zone (EM250)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Идеальное пространство для крупных мероприятий до 250 человек.\nРасположен напротив мечети и станции метро Новза.\n\nПлощадь — 210 м², вместимость от 50 до 250 человек.\nОснащение: 2 проектора, компьютер, смарт-доска, Wi-Fi, колонки, микрофон.","price":1300000,"maxGuests":250,"minGuests":50,"squareMeters":210,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850254/conferencehub/lsh6edzbotraqxi7hrpt.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850261/conferencehub/koevcvaklxovjwh7pjzq.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850269/conferencehub/pldmrr3z1u9wfxy6tupi.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850278/conferencehub/dtenhrzm5qhnzq1v5ciz.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850286/conferencehub/ash820jcbpepyycmerpm.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764850294/conferencehub/zq1c5rdyrjdufon2s6uz.jpg"]},
  {"id":27,"title":"Event Zone VIP (EM200)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Современный и престижный зал напротив мечети Новза.\nЛучший выбор для масштабных мероприятий и бизнес-встреч премиум-уровня.\n\nПлощадь — 185 м², вместимость от 50 до 200 человек.\nОснащение: 2 проектора, компьютер, смарт-доска, Wi-Fi, колонки, микрофон.","price":1200000,"maxGuests":200,"minGuests":50,"squareMeters":185,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764851306/conferencehub/wc45j4dwzeftwpwoqtog.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764851319/conferencehub/p8bzf5dzmigdrrapqwnf.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764851330/conferencehub/rvafdaqafz16crzxxo2s.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764851342/conferencehub/fgqlermbpeioff9cluif.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764851354/conferencehub/gnmmyqlgxbkcmbbc7bnx.jpg"]},
  {"id":29,"title":"Conference Zone (EM80)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Просторный и современный зал для масштабных мероприятий.\n\nПлощадь — 140 м², комфортно вмещает до 80 человек.\nОснащение: 2 проектора, компьютер, Wi-Fi, колонки, микрофон.","price":700000,"maxGuests":80,"minGuests":1,"squareMeters":140,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854318/conferencehub/g1ditshozch5tfnil4ts.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854299/conferencehub/dbwonymxzdobdoleu2rv.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854310/conferencehub/srd4amngfpimiqjnz5fq.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854326/conferencehub/jg7gvydfikwv2cadjmsj.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854335/conferencehub/jhycues3qtlasxpbmqao.jpg"]},
  {"id":30,"title":"Lecture Room (EM120)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор 3","description":"Современный зал напротив мечети Новза.\nОснащён высокотехнологичным оборудованием, подходит для мероприятий в разных форматах.\n\nОснащение: 2 проектора, компьютер, Wi-Fi, колонки, микрофон.","price":700000,"maxGuests":120,"minGuests":1,"squareMeters":150,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854636/conferencehub/dltasainn14yjltkwmzt.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854642/conferencehub/fxablufipcienopndy0p.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854649/conferencehub/nfijvds1tysanl3jrb3g.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854658/conferencehub/ico9ad58vcjnbrwaayz5.jpg"]},
  {"id":31,"title":"Teaching Room (EM100)","address":"Ташкент, Чиланзарский р-н, Навбахор 3, 24","description":"Просторный и комфортный учебный зал для групп до 100 человек.\n\nПлощадь — 150 м².\nОснащение: 2 проектора, компьютер, Wi-Fi, маркерная доска, колонки, микрофон.","price":700000,"maxGuests":100,"minGuests":40,"squareMeters":145,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854902/conferencehub/o1tduwdsw4rfpt2n2ujy.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854915/conferencehub/tgel8to91jl9zn2wk26l.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764854921/conferencehub/rimidldurjv5ob2e7xwj.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764855314/conferencehub/kiupixb68z5vjmryepc1.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1764855325/conferencehub/inih33og9ftnpp3nr7kj.jpg"]},
  {"id":32,"title":"Classroom (EM30)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор, дом 3","description":"Компактная и современная учебная аудитория для небольших групп до 25 человек.\n\nПлощадь: 55 м².\nОснащение: проектор, компьютер, Wi-Fi, маркерная доска.","price":300000,"maxGuests":30,"minGuests":1,"squareMeters":55,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/w2ztogjlimfikydrgcob.webp","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/nif4zinxbpgg5krwzjmw.webp","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/zkgehsjsczgs8ahphuoi.webp","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/f438wkzjueplszyfgvy1.webp","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/iqodp0b6ijhwwtbttvud.webp","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772859671/conferencehub/cgltskndx8viwhsicppu.webp"]},
  {"id":33,"title":"Training Room (EM48)","address":"г. Ташкент, Чиланзарский р-н, проспект Бунёдкор дом 3","description":"Рабочее место на 48 человек для проведения кофе-брейков и обучающих занятий.","price":500000,"maxGuests":48,"minGuests":1,"squareMeters":100,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1762864689/conferencehub/ignblcaxttjvcguxhdtd.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1762864696/conferencehub/d52wr9oc4lwtectdibfr.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1762864703/conferencehub/bcssdj7kilnaxo7qhriq.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1762864834/conferencehub/qfy9lom0qvykxz9wvoh4.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1762864843/conferencehub/imljquwcewmictsrtult.jpg"]},
  {"id":34,"title":"Diplomat University (DU170)","address":"г. Ташкент, ул. Сайилгох","description":"В стоимость аренды включено: проектор, доска, смарт-доска, колонки, микрофоны, экран проектора, Wi-Fi (до 100 МБ/с).\n\nДополнительно: кофе-брейк, обед/ужин.","price":700000,"maxGuests":170,"minGuests":1,"squareMeters":500,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766820241/conferencehub/kpwn4yvfyih4ra7es1jt.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766820241/conferencehub/ce3pqy1hm9c8qrxlhcyf.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766820241/conferencehub/kw0v24pohbdmurq6snrs.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766820241/conferencehub/nwbznyzkwvarb29tgoaj.jpg"]},
  {"id":35,"title":"Second Hall (IDU60)","address":"г. Ташкент, Мирзо-Улугбекский р-н, Аккурган 31","description":"В стоимость аренды включено: смарт ТВ, белая доска.","price":700000,"maxGuests":60,"minGuests":1,"squareMeters":98,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825312/conferencehub/y6xdf5z8xztvbincr7lw.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766824871/conferencehub/h3jzlho6wj8xsm4vhnmw.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766824890/conferencehub/ff8l5gus1bkihsiqjkez.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825248/conferencehub/tag4pd8invlnyr78wijy.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825293/conferencehub/htgudk5isnnahaanj8ln.jpg"]},
  {"id":36,"title":"Learning Hub (IDU60)","address":"г. Ташкент, Мирзо-Улугбекский р-н, Аккурган 31","description":"В стоимость аренды включено: смарт ТВ, белая доска.","price":700000,"maxGuests":60,"minGuests":1,"squareMeters":108,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825985/conferencehub/q5iwjxew83m3wre2eqnv.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825973/conferencehub/mczqf32hxyfyoxkygh4z.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766825994/conferencehub/sevmze73b1xnefgacrl3.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766826000/conferencehub/kzvifgp0chczmb5x3mcw.jpg"]},
  {"id":37,"title":"Main Room (IDU80)","address":"г. Ташкент, Мирзо-Улугбекский р-н, Аккурган 31","description":"В стоимость аренды включено: смарт ТВ (интерактивная), белая доска, микрофон, колонка.","price":800000,"maxGuests":80,"minGuests":1,"squareMeters":109,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766829486/conferencehub/clk3r2cgsyrvhj1dj8y3.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766829502/conferencehub/u9ncromwt6nyfpy8b9en.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766829480/conferencehub/sokztdfzihjj86iu0jbo.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766829520/conferencehub/yknr2mjaeovosy7prr1t.jpg"]},
  {"id":38,"title":"Summit Hall (CS80)","address":"г. Ташкент, Юнусабадский район, 12-мавзе, 20А","description":"В стоимость включено: проектор, экран, микрофон, колонка, белая доска, кондиционер, Wi-Fi, ресепшионист.\n\nДополнительно: кофе-брейк.","price":1000000,"maxGuests":80,"minGuests":1,"squareMeters":130,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766833728/conferencehub/wu3o7kxg2ejyucg697of.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766832721/conferencehub/lsxilofzijxtf0j9r1h0.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766833717/conferencehub/ww54oysrhncgedlmpb8o.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1766832714/conferencehub/kedkpzlpmifulq9vjbx2.jpg"]},
  {"id":39,"title":"Conference Hall Samarkand (RZ100)","address":"г. Ташкент, Мирзо Улугбекский р-н, Кибрайская ул. 73","description":"В стоимость включено: проектор, доска, смарт-доска, колонки, микрофоны, экран проектора, Wi-Fi.\n\nДополнительно: кофе-брейк, обед/ужин.","price":350000,"maxGuests":100,"minGuests":1,"squareMeters":182,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775300/conferencehub/vlp84dahjeqafj5j7jvr.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775278/conferencehub/bbqpblt7c6rs6ghrimeh.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775284/conferencehub/ft8s5rb2dkxucswbt4nn.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775289/conferencehub/k9l0qi7ibqjefhv9zuoh.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775295/conferencehub/bf66lgmpszwxdbmfogji.jpg"]},
  {"id":40,"title":"Conference & Meeting Hall Bukhara (RZ30)","address":"г. Ташкент, Мирзо Улугбекский р-н, Кибрайская ул. 73","description":"В стоимость включено: проектор, доска, смарт-доска, колонки, микрофоны, экран проектора, Wi-Fi.\n\nДополнительно: кофе-брейк, обед/ужин.","price":200000,"maxGuests":30,"minGuests":1,"squareMeters":42,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775982/conferencehub/ppweq7dupuxe1cweocvu.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775987/conferencehub/gniufgexsm2zeupgsex9.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775992/conferencehub/oxxdrreysm0os7zmybva.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772775998/conferencehub/omyf9wrbivouzuuz469t.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772776002/conferencehub/goatgbr6pxd07nhseggo.jpg"]},
  {"id":41,"title":"Grand Ballroom Hall (CP380)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi (до 300 МБ/с).\n\nДополнительно: LED экран, сцена + колонки, кофе-брейк, обед/ужин.","price":1650000,"maxGuests":380,"minGuests":1,"squareMeters":310,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772776512/conferencehub/bgquuglz44hx8dzywhzj.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772776502/conferencehub/lmqhmps5rsk9hsm7dlk0.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772869646/conferencehub/tlnsmh1wigbqkg3gjd2g.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772869646/conferencehub/qldhpbu0mfl0wqtybyu.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773466735/conferencehub/hvqpmt4zlcyeedqtnefq.jpg"]},
  {"id":43,"title":"Marrakesh Hall (CP40)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi.\n\nДополнительно: LED экран, сцена + колонки, кофе-брейк, обед/ужин.","price":540000,"maxGuests":40,"minGuests":1,"squareMeters":145.6,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772869866/conferencehub/espqepfnernrxlhhsxsp.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772869880/conferencehub/z9xs1qg34sobhyhctldy.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1772869888/conferencehub/f3xcgau1kifsb1rngobj.jpg"]},
  {"id":44,"title":"Samarkand Hall (CP15)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi.","price":400000,"maxGuests":15,"minGuests":1,"squareMeters":21.76,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773465732/conferencehub/itetwtu2x26ob7lzqz81.jpg"]},
  {"id":45,"title":"Khiva Hall (CP15)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi.","price":400000,"maxGuests":15,"minGuests":1,"squareMeters":21.76,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773465995/conferencehub/kntwdxtwn8vq85u3wimp.jpg"]},
  {"id":46,"title":"Bukhara Hall (CP15)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi.","price":400000,"maxGuests":15,"minGuests":1,"squareMeters":21.76,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773466131/conferencehub/lscquqojy52dbvmtgoyi.jpg"]},
  {"id":47,"title":"Tashkent Hall (CP60)","address":"г. Ташкент, Юнусабадский р-н, ул. Амира Тимура 15","description":"В стоимость включено: минеральная вода, блокноты, ручки, флип-чарт, 2 микрофона, 2 колонки, Wi-Fi.\n\nДополнительно: LED экран, сцена + колонки, кофе-брейк, обед/ужин.","price":810000,"maxGuests":60,"minGuests":1,"squareMeters":74.11,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773466250/conferencehub/pipe9esdye1khf4u656f.jpg"]},
  {"id":48,"title":"Yangi Toshkent Conference Hall (TC400)","address":"Ташкент, Мирзо Улугбек р-н, Махмудхожа Бехбудий 2-тор кўчаси, 16","description":"В стоимость включено: полный технический комплекс, экспертная поддержка, VIP-зона.\n\nДополнительно: кофе-брейк.","price":8000000,"maxGuests":400,"minGuests":1,"squareMeters":470,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773488394/conferencehub/cokhm7zotihirdczlmqi.heic"]},
  {"id":49,"title":"Silk Road (PM220)","address":"г. Ташкент, Мирзо-Улугбекский р-н, ул. Бойкургон, 2","description":"В стоимость включено: 2 микрофона, проектор и экран, флип-чарт, доска, Wi-Fi, колонки, охраняемый гардероб, минеральная вода, канцелярия, трибуна.\n\nДополнительно: LED экран, мониторы, синхронный перевод, трансфер.","price":2000000,"maxGuests":220,"minGuests":1,"squareMeters":217,"photos":["https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773665280/conferencehub/xdbwlyahlkpnhhjvlglo.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773661103/conferencehub/m2w19pd1okozze14qfg4.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773661103/conferencehub/qqqzzxs1pwlp9shjjhf7.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773661103/conferencehub/t3ee8a4z9gglwcfvdvwa.jpg","https://res.cloudinary.com/dxhbqc1k3/image/upload/v1773661103/conferencehub/hdqtdjlzzwzv7xhjddv7.jpg"]},
  {"id":56,"title":"Conference Hall (BN80)","address":"Ташкент","description":"","price":750000,"maxGuests":300,"minGuests":1,"squareMeters":120,"photos":[]},
];

async function ensureConferenceCategory() {
  const category = await prisma.venueCategory.upsert({
    where: { slug: "conference" },
    update: { name: "Konferens-zal", active: true },
    create: {
      slug: "conference",
      name: "Konferens-zal",
      nameI18n: { uz: "Konferens-zal", ru: "Конференц-зал" },
      sortOrder: 5,
      active: true,
    },
  });
  return category.id;
}

async function clearDemoData() {
  console.log("Clearing existing demo venues...");

  await prisma.venueReview.deleteMany({});
  await prisma.venueAmenity.deleteMany({});
  await prisma.venueImage.deleteMany({});
  await prisma.inquiry.deleteMany({});
  await prisma.venue.deleteMany({});

  console.log("Cleared.");
}

async function importVenues(categoryId: string) {
  let imported = 0;

  for (const v of VENUES_JSON) {
    const slug = slugify(v.title);
    const imageUrl = v.photos[0] ?? null;
    const description = cleanDescription(v.description);

    const venue = await prisma.venue.create({
      data: {
        slug,
        name: v.title,
        studio: "",
        address: v.address,
        description,
        area: Math.round(v.squareMeters),
        height: 3,
        price: v.price,
        rating: 0,
        reviews: 0,
        capacity: v.maxGuests,
        images: v.photos.length,
        imageUrl,
        tags: [],
        events: [],
        styles: [],
        online: true,
        promoted: false,
        active: true,
        categoryId,
      },
    });

    if (v.photos.length > 0) {
      await prisma.venueImage.createMany({
        data: v.photos.map((url, i) => ({
          venueId: venue.id,
          url,
          sortOrder: i,
        })),
      });
    }

    imported++;
    console.log(`  [${imported}/${VENUES_JSON.length}] ${v.title}`);
  }

  return imported;
}

async function resetSequences() {
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Venue"', 'id'), COALESCE((SELECT MAX(id) FROM "Venue"), 1), true);`
  );
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const categoryId = await ensureConferenceCategory();
  await clearDemoData();
  const count = await importVenues(categoryId);
  await resetSequences();

  console.log(`\nDone! Imported ${count} conference venues.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Import failed.");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
