extends Area3D
## E bilan olinadigan / yoqiladigan buyumlar:
## bodom suvi, zaxira batareya va 14/15 bekatlaridagi tugunlar.
## Player `get_prompt()` va `interact()` ni chaqiradi (raycast 4-qatlam).

var kind := "almond"          # "almond" | "battery" | "node"
var one_shot := true
var _used := false


func get_prompt() -> String:
	match kind:
		"almond":
			return Localization.t("interact_almond")
		"battery":
			return Localization.t("interact_battery")
		"node":
			return Localization.t("interact_node")
	return Localization.t("interact")


func interact(_player: Node) -> void:
	if _used and one_shot:
		return

	match kind:
		"almond":
			GameState.add_item("almond")
			AudioManager.play_sfx("almond_drink", -8.0)
			GameState.info.emit(Localization.t("almond_picked") % int(GameState.inventory.get("almond", 0)))
		"battery":
			GameState.add_item("battery")
			AudioManager.play_sfx("switch_breaker", -6.0)
			GameState.info.emit(Localization.t("battery_picked") % int(GameState.inventory.get("battery", 0)))
		"node":
			# Tugun o'chmaydi — bir marta yoqiladi va yonib turadi
			_light_up()
			AudioManager.play_sfx("win", -4.0)
			GameState.add_key()
			_used = true
			return

	if one_shot:
		_used = true
		queue_free()


func _light_up() -> void:
	for child in get_children():
		var mesh_inst := child as MeshInstance3D
		if mesh_inst == null or mesh_inst.mesh == null:
			continue
		var mat := StandardMaterial3D.new()
		mat.albedo_color = Color(0.5, 1.0, 0.95)
		mat.emission_enabled = true
		mat.emission = Color(0.35, 1.0, 0.9)
		mat.emission_energy_multiplier = 2.4
		mesh_inst.material_override = mat

	var lamp := OmniLight3D.new()
	lamp.light_color = Color(0.4, 1.0, 0.9)
	lamp.light_energy = 1.6
	lamp.omni_range = 7.0
	lamp.shadow_enabled = false
	add_child(lamp)
