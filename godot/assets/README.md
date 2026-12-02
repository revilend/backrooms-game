# Assetlar shu papkaga tushadi

Kod quyidagi yo'llarni qidiradi. Fayl bo'lmasa — o'yin ishlayveradi, shunchaki
o'sha element ko'rinmaydi yoki ovoz chiqmaydi.

## Modellar (`.glb`)

```
assets/models/locker.glb
assets/models/shelf.glb
assets/models/cabinet.glb
assets/models/bench.glb
assets/models/crate.glb
assets/models/door.glb
```

## Musiqa

```
assets/audio/music/level0_lobby.ogg
assets/audio/music/level_fun.ogg
```

## SFX

```
assets/audio/sfx/pickup_item.ogg
assets/audio/sfx/flashlight_click.ogg
assets/audio/sfx/switch_breaker.ogg
assets/audio/sfx/keypad_beep.ogg
assets/audio/sfx/footstep_concrete.ogg
assets/audio/sfx/monster_roar.ogg
assets/audio/sfx/almond_drink.ogg
assets/audio/sfx/no_clip_glitch.ogg
```

`.m4a` ni `.ogg` ga o'girish:

```bash
ffmpeg -i input.m4a -c:a libvorbis -q:a 4 output.ogg
```
