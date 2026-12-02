extends Node
## Yagona pauza boshqaruvi. Pauza menyusi ham, do'kon ham bir xil holatni
## ishlatadi — Esc va Tab faqat shu yerda hal qilinadi, UI faqat
## `overlay_changed` signaliga qarab ko'rinadi/yashiriladi.
##
## Esc: hech narsa ochiq bo'lmasa pauza menyusi; ochiq bo'lsa yopadi.
## Tab: faqat do'konni ochadi/yopadi; pauza menyusi ochiq bo'lsa e'tiborsiz.

signal overlay_changed(kind: String)

const NONE := "none"
const PAUSE := "pause"
const SHOP := "shop"

var current: String = NONE


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS


func _unhandled_input(event: InputEvent) -> void:
	if GameState.is_dead:
		return
	if event.is_action_pressed("pause"):
		press_escape()
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("shop"):
		press_shop()
		get_viewport().set_input_as_handled()


func press_escape() -> void:
	if GameState.is_dead:
		return
	if current == NONE:
		open(PAUSE)
	else:
		close()


func press_shop() -> void:
	if GameState.is_dead:
		return
	toggle_shop()


func open(kind: String) -> void:
	if kind == NONE or current == kind:
		return
	current = kind
	GameState.is_paused = true
	get_tree().paused = true
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	overlay_changed.emit(current)


func close() -> void:
	if current == NONE:
		return
	current = NONE
	GameState.is_paused = false
	get_tree().paused = false
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	overlay_changed.emit(current)


func toggle_shop() -> void:
	if current == SHOP:
		close()
	elif current == NONE:
		open(SHOP)
	# pauza menyusi ochiq bo'lsa Tab hech narsa qilmaydi


func toggle_pause() -> void:
	if current == NONE:
		open(PAUSE)
	elif current == PAUSE:
		close()


func is_open() -> bool:
	return current != NONE
