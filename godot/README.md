# ZULMAT: Backrooms 3D — Godot 4 porti

Three.js o'yinining **Godot 4.3+** porti. 2-bosqich: 31 bekat, zinapoyalar,
ventilyatsiya tunnellari, E bilan yoqiladigan tugunlar, bodom suvi/batareya
buyumlari va do'kon/personajlar. Dizayn saqlanadi: 31 bekat, 3 til, inventar,
do'kon, skinlar, co-op va h.k.

## Qanday ochish

1. Godot **4.3** yoki yangiroq (Standard, .NET emas).
2. `Project Manager → Import` → `project.godot` → `Open` → `F5`.
3. Boshqa bekat: `godot --path . --level=37` (`37`, `level37`, `manila`,
   `mirror`, `3999` — hammasi qabul qilinadi).

Assetlar yo'q bo'lsa ham o'yin ishlaydi — faqat ogohlantirish yoziladi.

## Boshqaruv

| Amal | Tugma |
|---|---|
| Harakat | `W A S D` / strelkalar |
| Yugurish | `Shift` (stamina) |
| O'tirish / emaklash | `C` / `Ctrl` (kollayder ham kichrayadi) |
| Sakrash | `Space` |
| Fonar | `F` (batareya) |
| Interaksiya (buyum/eshik/tugun) | `E` |
| Bodom suvi ichish | `1` |
| Batareya almashtirish | `2` |
| Do'kon / personajlar | `Tab` |
| VHS effekti | `V` |
| Pauza | `Esc` |

## Fayl tuzilishi

```
godot/
  project.godot
  scenes/main.tscn
  scripts/
    main.gd              # dunyo yig'ish, pauza/yakun ekranlari, --level=
    level_theme.gd       # 31 bekat jadvali + FEATURES (zinapoya/vent/tugun)
    level_builder.gd     # quruvchi: labirint, lampalar, zinapoya, vent, buyumlar
    player.gd            # FPS boshqaruv, crouch kollayderi, fonar, 1/2 tugmalari
    monster.gd           # ta'qib qiluvchi mahluq (tur + bekat tezligi)
    monsters.gd          # mahluq turlari: rang, tezlik, ko'rish, ushlash
    jumpscare.gd         # ushlanganda qizil chaqnash + mahluq nomi
    vhs.gd               # VHS shader qatlami (V bilan yonadi/o'chadi)
    hud.gd               # HUD: bekat nomi, kalitlar, bodom/batareya/tanga
    interactable.gd      # bodom suvi, batareya, 14/15 tugunlari (E)
    shop.gd              # do'kon + personaj tanlash (Tab)
    skins.gd             # skin jadvali: narx va aksent rangi
    pause_manager.gd     # yagona pauza: Esc/Tab faqat shu yerda hal qilinadi
    exit_door.gd         # chiqish eshigi
    game_state.gd        # holat, inventar, tangalar, skinlar, saqlash
    save_manager.gd      # user://zulmat_save.json
    audio_manager.gd     # SFX/BGM, topilmagan fayllarga chidamli
    i18n.gd               # uz / en / ru
  assets/                # sizning assetlaringiz
```

## Bekatlar (31)

JS `CAMPAIGN_ORDER` bilan bir xil. Har biri `level_theme.gd` da JS
`LEVEL_THEMES` dan olingan `fog`, `hemiSky`, `hemiGnd`, `hemiInt`,
`fogDens`, `speedMult` va o'z `cell/grid/balandlik` qiymatlariga ega.

## 2-bosqichda qo'shildi

| Mexanika | Qanday ishlaydi |
|---|---|
| **Zinapoyalar** (5-bekat) | 2×2 ochiq joyda 10 pog'ona (3 m) + silliq rampa kollayderi + yuqorida maydoncha; 2 ta kalit yuqorida |
| **Ventilyatsiya** (8 bekat: 1, 3, 6, 8, 22, 33, shady, 922) | O'lik uchdan 3 katakli tunnel, shift 1.25 m — faqat o'tirib (emaklab) o'tiladi; oxirida devordagi maxfiy xona va buyum |
| **14/15 tugunlari** | Yig'ilmaydi: faqat `E` bilan yoqiladi, yonganda yorug'lik + hisoblagich (5 tadan) |
| **Bodom suvi / batareya** | `E` bilan olinadi, `1`/`2` bilan ishlatiladi; inventar 5 tagacha; HUD'da ko'rinadi |
| **Do'kon** | `Tab`: bodom suvi 50, batareya 40, personajlar 300/500/800 tanga; har bir skin qatorida aksent rang namunasi |
| **Personajlar** | 4 ta skin: ishbilarmon (bepul), ziyofatchi, qorovul, smiler. Tanlangan skin **fonar rangini va HUD aksentini** o'zgartiradi, tanlov `user://` save'da saqlanadi |
| **Crouch kollayderi** | O'tirganda kapsula 1.65 → 1.05 m, radius 0.34 → 0.30 — ventga kirish uchun |
| **Yagona pauza** | `PauseManager` — `Esc` ochiq oynani yopadi, bo'sh bo'lsa pauza menyusini ochadi; `Tab` faqat do'konni ochadi/yopadi, menyu ochiq bo'lsa e'tiborsiz |

Hali soddalashtirilgan: 5-bekatdagi ko'p qavatli mehmonxona o'rniga bitta
zinapoya, vent xonalar 2×2 emas 1 katak, suv fizikasi yo'q, 14/15 da maxsus
effektlar yo'q, skinlar model emas (tanlov + saqlash).

## Assetlarni qo'shish

`.m4a` Godot'da o'ynalmaydi — `.ogg` ga o'giring:

```bash
ffmpeg -i input.m4a -c:a libvorbis -q:a 4 output.ogg
```

Modellar (`assets/models/`): `locker shelf cabinet bench crate pipe valve
tank desk chair whiteboard luggage table chandelier rock stalactite float
pool_ladder plant streetlamp kiosk sign shop_sign vending_machine
snack_shelf tree flower palm tent cat_tree couch lamp cat_bowl
arcade_machine neon_sign bookshelf ladder folder mirror_panel`.

GLB import qilinmasa ham ishlaydi (`GLTFDocument` runtime yuklash), model
`targetH` (1.5–2.3 m) ga moslashadi, devorga tiraladi, mavjud bo'lmagan
model ro'yxatdan chiqariladi.

## Tekshirilgan / tekshirilmagan

- ✅ **31/31 bekat** headless'da qurildi (45 kadr), GDScript xatosi **0**.
- ✅ **Zinapoya**: 5-bekatda `zinapoyalar qurildi (3.0 m)`.
- ✅ **Ventilyatsiya**: 8 bekatda 4 tadan tunnel, jami **12 katak** past shift.
- ✅ **Tugunlar**: 14 va 15 da **5 tadan** `interact` tugun.
- ✅ **Buyumlar**: bekatga qarab 4–7 ta olinadigan buyum (bodom/batareya).
- ✅ **Do'kon mantig'i** testi: xarid `true`, tanga 500→450, skin ochildi,
  tanga yetmasa `false`, inventar 5 da to'xtaydi.
- ✅ **Crouch kollayderi** testi: `1.05/0.30/0.55` ↔ `1.65/0.34/0.85`,
  interaksiya raycast'i Area3D larni ham ko'radi.
- ✅ **Skin ko'rinishi**: `partygoer` → fonar/HUD `#ff6fb5`, `smiler` → `#b6ff7a`,
  `businessman` → `#fff2d6`; saqlab qayta yuklanganda tanlov tiklandi,
  noto'g'ri id e'tiborsiz qoldi.
- ✅ **Do'kondagi rang namunalari**: 4 qator / 4 namuna, ranglar jadvalga mos,
  xariddan keyingi yangilanishda ham yo'qolmaydi.
- ✅ **Progress saqlanishi**: xarid, tanga yig'ish va buyum terishdan keyin avtomatik
  save; yangi jarayonda (`--t=read`) tanga 737, bodom 2, batareya 1 tiklandi.
- ✅ **Phase 3 (1-qism)**: mahluq turlari (bacteria/smiler/skin-stealer/wolf)
  har bekatda qo'llanadi (31/31 `[Monster]` qatori), jumpscare o'ynaydi va
  `Wolf` nomini ko'rsatadi, VHS qatlami (layer 4) `V` bilan yonib/o'chadi.
- ⚠️ Vizual ko'rinish, zinapoyaga chiqish hissi, emaklash va do'kon
  oynasi **ko'rilmagan** (GPU/oyna yo'q). `F5` bilan o'zingizda sinang.
- ⚠️ `mesh_get_surface_count` xabari — Godot 4.3 headless quirk
  (minimal loyihada ham takrorlanadi), kodga aloqasi yo'q.

## 3-bosqich — nima qilindi

### 3.0 Progress saqlanishi

Har muhim o'zgarish `GameState._save()` orqali darhol diskka yoziladi: tanga
yig'ish/sarflash, buyum terish, bodom suvi/batareya ishlatish va skin tanlash.
Qayta ishga tushirganda hammasi tiklanadi — alohida "saqlash" tugmasi shart emas.

### 3.1 Mahluq turlari, jumpscare, VHS

| Tur | Tezlik | Ko'rish | Ushlash | Bekatlar |
|---|---|---|---|---|
| Bacteria | ×1.00 | 34 m | 1.35 m | standart |
| Smiler | ×0.85 | 44 m | 1.40 m | 5, 37, 94, fun, 3999 |
| Skin-Stealer | ×1.15 | 30 m | 1.30 m | 6, 22, 188, end |
| Wolf | ×1.35 | 38 m | 1.45 m | 9, run, shady |

- Rang tur bo'yicha (emissiya) — qorong'ida tanib olish mumkin.
- Ushlanganda jumpscare: qizil chaqnash, mahluq nomi, qichqiriq; 1.1 s dan keyin
  end ekrani chiqadi.
- VHS: skanline + shovqin + vinyetka shader'i, `V` bilan yonadi/o'chadi
  (`GameState.info` orqali xabar). HUD ostida (layer 4), shuning uchun matn
  o'qilishi buzilmaydi.

**3-bosqichda qolgan:** HD pack assetlari, bekat menyusi (level select).

## Keyingi bosqichlar

| Bosqich | Mazmun |
|---|---|
| 3 | ~~Mahluq turlari, jumpscare, VHS~~ ✅ / HD pack, bekat menyusi |
| 4 | Cloud save (Firebase REST), auth, endless 50k, AI dims |
| 5 | Co-op (ENet APK / WebSocket web), Android eksport, CI |
