# ZULMAT: Backrooms 3D — Godot 4 porti

Three.js o'yinining **Godot 4.3+** porti. 1-bosqich: **barcha 31 bekat**
(Metro kampaniyasi) bitta ma'lumot jadvalidan quriladi + GLB propslar
devorga taqalgan holda joylashadi. Dizayn saqlanadi: 31 bekat, 3 til,
inventar, do'kon, skinlar, co-op va h.k.

## Qanday ochish

1. Godot **4.3** yoki yangiroq (Standard, .NET emas).
2. `Project Manager → Import` → `project.godot` → `Open` → `F5`.
3. Boshqa bekatni sinash: `godot --path . --level=37` kabi argument bilan
   (`37`, `level37`, `manila`, `mirror`, `3999` — hammasi qabul qilinadi).

Assetlar yo'q bo'lsa ham o'yin ishlaydi — faqat ogohlantirish yoziladi.

## Boshqaruv

| Amal | Tugma |
|---|---|
| Harakat | `W A S D` / strelkalar |
| Yugurish | `Shift` (stamina) |
| O'tirish | `C` / `Ctrl` |
| Sakrash | `Space` |
| Fonar | `F` (batareya) |
| Interaksiya (eshik) | `E` |
| Pauza | `Esc` |

## Fayl tuzilishi

```
godot/
  project.godot
  scenes/main.tscn
  scripts/
    main.gd              # dunyo yig'ish, pauza/yakun ekranlari, --level=
    level_theme.gd       # 31 bekat jadvali (rang, fog, hemi, cell, kalitlar, props)
    level_builder.gd     # universal quruvchi: labirint, lampalar, kalitlar, props
    player.gd            # FPS boshqaruv, stamina, fonar, interaksiya
    monster.gd           # ta'qib qiluvchi mahluq (bekat tezligi bilan)
    hud.gd               # HUD: bekat nomi, kalitlar, bar'lar, FPS, toast
    exit_door.gd         # chiqish eshigi
    game_state.gd        # global holat, `require_keys`, `collectible_kind`
    save_manager.gd      # user://zulmat_save.json
    audio_manager.gd     # SFX/BGM, topilmagan fayllarga chidamli
    i18n.gd               # uz / en / ru
  assets/                # sizning assetlaringiz
```

## Bekatlar (31)

`CAMPAIGN_ORDER` JS bilan bir xil tartibda:

`level0, levelmanila, level1..level8, level61, level9..level11, level14,
level15, level22, level33, level36, level37, level46, level188, level974,
levelmirror, levelrun, levelfun, level94, levelend, levelshady, level922,
level3999`

Har bir bekat `level_theme.gd` da quyidagi qiymatlarga ega: JS `LEVEL_THEMES`
dan olingan `fog`, `hemiSky`, `hemiGnd`, `hemiInt`, `fogDens`, `speedMult`
hamda bizning `cell/wall_h/grid`, kalitlar soni, suv, ochiq osmon va props
to'plami. Teksturalar o'rniga ranglar ishlatiladi.

O'ziga xos qismlar (Phase 1 da soddalashtirilgan):

| Bekat | JS'da | Godot'da 1-bosqich |
|---|---|---|
| 7, 37 | suv/jomadon fizikasi | ko'k suv tekisligi (fizika yo'q) |
| 14, 15 | mayoq/yadro tugunlari | 5 tadan yig'iladigan buyum |
| levelrun | ta'qib, eshik ochiq | `open_exit` — kalitsiz chiqish |
| 94, 46, 10, 11, 188 | ochiq osmon | shift qo'yilmaydi (`open_sky`) |
| 5, 6, 8, 22, shady | zinapoya, ventilyatsiya | yo'q (Phase 2) |

## Assetlarni qo'shish

### `.m4a` Godot'da o'ynalmaydi

`.ogg` ga o'giring va `assets/audio/` ga tashlang:

```bash
ffmpeg -i input.m4a -c:a libvorbis -q:a 4 output.ogg
```

### Modellar (`.glb`)

Props nomlari (`assets/README.md` da to'liq ro'yxat):

```
locker shelf cabinet bench crate pipe valve tank
desk chair whiteboard luggage table chandelier
rock stalactite float pool_ladder plant streetlamp kiosk sign
shop_sign vending_machine snack_shelf tree flower palm tent
cat_tree couch lamp cat_bowl arcade_machine neon_sign
bookshelf ladder folder mirror_panel
```

GLB **import qilinmasa ham** ishlaydi: `level_builder.gd` avval `load()`,
u ishlamasa `GLTFDocument.append_from_file()` bilan runtime yuklaydi.
Model balandligi `targetH` (1.5–2.3 m) ga moslashtiriladi, props devorga
tiraladi va xona ichkarisiga qaraydi. Mavjud bo'lmagan model ro'yxatdan
chiqariladi, qolganlari joylashaveradi.

## Hozir nima ishlaydi

- 31 bekat: labirint, rangli devor/pol/shift, lampalar (MultiMesh), fog.
- Suv tekisligi (7, 37), ochiq osmon (8, 9, 10, 11, 14, 94, 188, 46).
- Kalit/mayoq/yadro yig'ish (5 tadan 14/15 da, boshqalarda 6–8).
- Chiqish eshigi; `levelrun` da kalitsiz ochiq.
- FPS boshqaruv: yurish/yugurish/o'tirish/sakrash, stamina, fonar + batareya.
- Mahluq: ta'qib qiladi, ushlasa o'yin tugaydi; bekat `speedMult` bilan.
- HUD: bekat nomi, kalitlar, bar'lar, FPS, toast. Pauza, o'lim/yakun ekrani.
- `uz/en/ru` matnlari, `user://zulmat_save.json` ga saqlash.

## Tekshirilgan / tekshirilmagan

- ✅ **31/31 bekat** Godot 4.3 headless'da qurildi (`--level=<id>`,
  45 kadr) — **GDScript parse yoki runtime xatosi 0**.
- ✅ **GLB props**: generatsiya qilingan 10 ta test GLB bilan **12/12 prop
  12 bekatda joylashdi**, import qilingan va import qilinmagan holatda ham;
  9 bekatda propslar to'plami sinovda yo'q edi — kutilgan.
- ⚠️ Vizual ko'rinish, fizika va o'ynalish tekshirilmagan (GPU yo'q).
  `F5` bilan o'zingizda ko'ring.
- ⚠️ `mesh_get_surface_count` xabari — Godot 4.3 headless quirk
  (minimal loyihada ham takrorlanadi), kodga aloqasi yo'q.
- ⚠️ JS'dagi noyob puzzle'lar (zingapoya, ventilyatsiya, FNAF zallari,
  dune, hovuz fizikasi) hali ko'chirilmagan — Phase 2.

## Keyingi bosqichlar

| Bosqich | Mazmun |
|---|---|
| 2 | Noyob puzzle'lar: zinapoyalar (5), ventilyatsiya (8 bekat), 14/15 tugunlari, suv fizikasi, keypad, inventar/do'kon/skinlar, bekat menyusi |
| 3 | Mahluq turlari (bacteria/smiler/skin-stealer/wolf), jumpscare, VHS, HD pack |
| 4 | Cloud save (Firebase REST), auth, endless 50k, AI dims |
| 5 | Co-op (ENet APK / WebSocket web), Android eksport, CI |
