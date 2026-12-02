extends Node
## Progressni `user://zulmat_save.json` ga saqlaydi.
## Bulutga saqlash (Firebase REST) keyingi bosqichda shu faylga qo'shiladi.

const SAVE_PATH := "user://zulmat_save.json"


func _ready() -> void:
	load_game()


func save_game() -> void:
	var data := {
		"version": 2,
		"coins": GameState.coins,
		"inventory": GameState.inventory,
		"completed_levels": GameState.completed_levels,
		"player_skin": GameState.player_skin,
		"language": GameState.language
	}
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		push_warning("Save yozilmadi: %s" % SAVE_PATH)
		return
	file.store_string(JSON.stringify(data, "\t"))
	file.close()


func load_game() -> bool:
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		return false
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		return false
	var data: Dictionary = parsed
	GameState.coins = int(data.get("coins", 250))
	GameState.completed_levels = data.get("completed_levels", {})
	GameState.player_skin = String(data.get("player_skin", "businessman"))
	GameState.language = String(data.get("language", "uz"))
	GameState.skin_changed.emit(GameState.player_skin)
	var inv: Variant = data.get("inventory", {})
	if typeof(inv) == TYPE_DICTIONARY:
		for k in inv.keys():
			GameState.inventory[k] = int(inv[k])
	return true


func clear_save() -> void:
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(SAVE_PATH))
