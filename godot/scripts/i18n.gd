extends Node
## Uch tilli matnlar (uz / en / ru) — JS versiyadagi tarjima jadvalining qisqartirilgan ko'chirmasi.

const STRINGS := {
	"uz": {
		"start": "O'YNASH",
		"continue": "DAVOM ETISH",
		"settings": "SOZLAMALAR",
		"skins": "PERSONAJLAR",
		"pause": "TA'NAFUS",
		"resume": "DAVOM ETISH",
		"restart": "QAYTA BOSHLASH",
		"menu": "BOSH MENYU",
		"objective": "Level 0 • Kalitlar: %d / %d",
		"objective_exit": "Kalitlar yig'ildi — chiqish eshigini toping!",
		"key_taken": "Kalit olindi (%d/%d)",
		"pickup_key": "Kalit olindi (%d/%d)",
		"pickup_beacon": "Mayoq yondirildi (%d/%d)",
		"pickup_core": "Yadro yig'ildi (%d/%d)",
		"no_battery": "Zaxira batareya yo'q",
		"battery_ok": "Batareya almashtirildi",
		"no_almond": "Bodom suvi yo'q",
		"almond_ok": "Bodom suvi ichildi — kuch tiklandi",
		"interact": "OLISH (E)",
		"interact_exit": "CHIQISH (E)",
		"exit_locked": "Eshik qulf — %d ta kalit kerak",
		"caught": "SIZNI USHLADILAR",
		"win": "LEVEL 0 TUGADI",
		"win_sub": "Chiqish eshigi ochildi",
		"fps": "%d FPS",
		"loading": "YUKLANMOQDA..."
	},
	"en": {
		"start": "PLAY",
		"continue": "CONTINUE",
		"settings": "SETTINGS",
		"skins": "CHARACTERS",
		"pause": "PAUSED",
		"resume": "RESUME",
		"restart": "RESTART",
		"menu": "MAIN MENU",
		"objective": "Level 0 • Keys: %d / %d",
		"objective_exit": "All keys collected — find the exit!",
		"key_taken": "Key collected (%d/%d)",
		"pickup_key": "Key collected (%d/%d)",
		"pickup_beacon": "Beacon lit (%d/%d)",
		"pickup_core": "Core collected (%d/%d)",
		"no_battery": "No spare battery",
		"battery_ok": "Battery replaced",
		"no_almond": "No almond water",
		"almond_ok": "Almond water drunk — stamina restored",
		"interact": "PICK UP (E)",
		"interact_exit": "EXIT (E)",
		"exit_locked": "Door locked — %d keys needed",
		"caught": "YOU WERE CAUGHT",
		"win": "LEVEL 0 COMPLETE",
		"win_sub": "The exit door opened",
		"fps": "%d FPS",
		"loading": "LOADING..."
	},
	"ru": {
		"start": "ИГРАТЬ",
		"continue": "ПРОДОЛЖИТЬ",
		"settings": "НАСТРОЙКИ",
		"skins": "ПЕРСОНАЖИ",
		"pause": "ПАУЗА",
		"resume": "ПРОДОЛЖИТЬ",
		"restart": "ЗАНОВО",
		"menu": "ГЛАВНОЕ МЕНЮ",
		"objective": "Level 0 • Ключи: %d / %d",
		"objective_exit": "Ключи собраны — найдите выход!",
		"key_taken": "Ключ получен (%d/%d)",
		"pickup_key": "Ключ получен (%d/%d)",
		"pickup_beacon": "Маяк зажжён (%d/%d)",
		"pickup_core": "Ядро собрано (%d/%d)",
		"no_battery": "Нет запасной батареи",
		"battery_ok": "Батарея заменена",
		"no_almond": "Нет миндальной воды",
		"almond_ok": "Миндальная вода выпита",
		"interact": "ВЗЯТЬ (E)",
		"interact_exit": "ВЫХОД (E)",
		"exit_locked": "Дверь заперта — нужно %d ключей",
		"caught": "ВАС ПОЙМАЛИ",
		"win": "LEVEL 0 ПРОЙДЕН",
		"win_sub": "Выход открыт",
		"fps": "%d FPS",
		"loading": "ЗАГРУЗКА..."
	}
}


func t(key: String) -> String:
	var lang: String = GameState.language if GameState else "uz"
	var table: Dictionary = STRINGS.get(lang, STRINGS["uz"])
	return table.get(key, STRINGS["uz"].get(key, key))


func set_language(lang: String) -> void:
	if not STRINGS.has(lang):
		return
	GameState.language = lang
