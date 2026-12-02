extends Area3D
## Chiqish eshigi: barcha kalitlar yig'ilganda ochiladi.
## Player uni ko'z bilan nishonga olib E bosganda `interact()` chaqiriladi.


func get_prompt() -> String:
	if not GameState.require_keys or GameState.keys_collected >= GameState.keys_total:
		return Localization.t("interact_exit")
	return Localization.t("exit_locked") % GameState.keys_total


func interact(_player: Node) -> void:
	if not GameState.require_keys or GameState.keys_collected >= GameState.keys_total:
		AudioManager.play_sfx("switch_breaker")
		GameState.finish_level()
	else:
		AudioManager.play_sfx("keypad_beep", -8.0)
		GameState.info.emit(Localization.t("exit_locked") % GameState.keys_total)
