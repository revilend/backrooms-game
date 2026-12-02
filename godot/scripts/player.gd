extends CharacterBody3D
## Birinchi shaxs boshqaruv: yurish, yugurish, o'tirish, sakrash,
## fonar batareyasi, stamina va interaksiya.
## JS: `07_controls_and_loop.js` dagi player qismining ko'chirmasi.

signal prompt_changed(text: String)

const WALK_SPEED := 4.2
const SPRINT_SPEED := 6.4
const CROUCH_SPEED := 2.1
const JUMP_VELOCITY := 4.4
const MOUSE_SENS := 0.0022
const GRAVITY := 14.0

const STAND_HEIGHT := 1.62
const CROUCH_HEIGHT := 1.05

const STAMINA_DRAIN := 21.0
const STAMINA_REGEN := 13.0
const BATTERY_DRAIN := 0.55

var _head: Node3D
var _camera: Camera3D
var _flash: SpotLight3D
var _ray: RayCast3D
var _collider: CollisionShape3D
var _capsule: CapsuleShape3D

var _yaw := 0.0
var _pitch := 0.0
var _crouching := false
var _stamina_delay := 0.0
var _prompt := ""


func _ready() -> void:
	add_to_group("player")
	collision_layer = 2
	collision_mask = 1
	floor_max_angle = deg_to_rad(50.0)

	_collider = CollisionShape3D.new()
	_capsule = CapsuleShape3D.new()
	_capsule.radius = 0.34
	_capsule.height = 1.65
	_collider.shape = _capsule
	_collider.position.y = 0.85
	add_child(_collider)

	_head = Node3D.new()
	_head.position.y = STAND_HEIGHT
	add_child(_head)

	_camera = Camera3D.new()
	_camera.fov = 74.0
	_camera.current = true
	_head.add_child(_camera)

	_flash = SpotLight3D.new()
	_flash.position = Vector3(0.16, -0.12, -0.05)
	_flash.spot_range = 24.0
	_flash.spot_angle = 33.0
	_flash.light_energy = 2.6
	_flash.shadow_enabled = false
	_camera.add_child(_flash)
	_apply_skin_color()
	GameState.skin_changed.connect(_on_skin_changed)

	_ray = RayCast3D.new()
	_ray.target_position = Vector3(0.0, -0.12, -3.0)
	_ray.collision_mask = 4
	_ray.collide_with_areas = true
	_camera.add_child(_ray)

	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _unhandled_input(event: InputEvent) -> void:
	if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		return
	if event is InputEventMouseMotion:
		var motion := event as InputEventMouseMotion
		_yaw -= motion.relative.x * MOUSE_SENS
		_pitch = clampf(_pitch - motion.relative.y * MOUSE_SENS, -1.35, 1.35)


func _physics_process(delta: float) -> void:
	if GameState.is_dead:
		velocity = Vector3.ZERO
		move_and_slide()
		return

	# --- tortishish va sakrash ---
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
		AudioManager.play_sfx("footstep_concrete", -14.0)

	# --- o'tirish / ventilyatsiyada emaklash ---
	var want_crouch := Input.is_action_pressed("crouch")
	if want_crouch != _crouching:
		_crouching = want_crouch
		_apply_crouch()
	_head.position.y = lerpf(_head.position.y, CROUCH_HEIGHT if _crouching else STAND_HEIGHT, clampf(delta * 10.0, 0.0, 1.0))

	# --- harakat ---
	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var moving := input.length() > 0.05
	var sprinting := Input.is_action_pressed("sprint") and moving and not _crouching and GameState.stamina > 1.0
	var speed := CROUCH_SPEED if _crouching else (SPRINT_SPEED if sprinting else WALK_SPEED)

	var direction := (transform.basis * Vector3(input.x, 0.0, input.y)).normalized()
	velocity.x = direction.x * speed
	velocity.z = direction.z * speed

	rotation.y = _yaw
	_head.rotation.x = _pitch

	move_and_slide()

	# 1 — bodom suvi, 2 — zaxira batareya
	if Input.is_action_just_pressed("inventory_1"):
		GameState.drink_almond()
	if Input.is_action_just_pressed("inventory_2"):
		GameState.replace_battery()

	_update_stamina(delta, sprinting)
	_update_flashlight(delta)
	_update_interaction()
	_update_footsteps(delta, moving, sprinting)


## Tanlangan skin rangi fonarga o'tadi (do'konda tanlanganda darhol yangilanadi).
func _apply_skin_color() -> void:
	if _flash != null:
		_flash.light_color = GameState.skin_color()


func _on_skin_changed(_id: String) -> void:
	_apply_skin_color()


## O'tirganda kollayder ham kichrayadi — 1.25 m shiftli ventilyatsiya
## tunnelida emaklash uchun.
func _apply_crouch() -> void:
	if _capsule == null or _collider == null:
		return
	_capsule.height = 1.05 if _crouching else 1.65
	_capsule.radius = 0.30 if _crouching else 0.34
	_collider.position.y = 0.55 if _crouching else 0.85


func _update_stamina(delta: float, sprinting: bool) -> void:
	if sprinting:
		_stamina_delay = 0.9
		GameState.stamina = maxf(0.0, GameState.stamina - STAMINA_DRAIN * delta)
		GameState.stamina_changed.emit(GameState.stamina)
		return
	_stamina_delay = maxf(0.0, _stamina_delay - delta)
	if _stamina_delay <= 0.0 and GameState.stamina < 100.0:
		GameState.stamina = minf(100.0, GameState.stamina + STAMINA_REGEN * delta)
		GameState.stamina_changed.emit(GameState.stamina)


func _update_flashlight(delta: float) -> void:
	if Input.is_action_just_pressed("flashlight") and GameState.battery > 0.0:
		GameState.flashlight_on = not GameState.flashlight_on
		AudioManager.play_sfx("flashlight_click", -6.0)

	if GameState.flashlight_on and GameState.battery > 0.0:
		GameState.spend_battery(BATTERY_DRAIN * delta)

	_flash.visible = GameState.flashlight_on and GameState.battery > 0.0
	# Batareya kamayganda yorug'lik zaiflashadi
	var ratio: float = clampf(GameState.battery / 100.0, 0.0, 1.0)
	_flash.light_energy = lerpf(0.6, 2.6, ratio)


func _update_interaction() -> void:
	var text := ""
	if _ray.is_colliding():
		var target := _ray.get_collider()
		if target and target.has_method("get_prompt"):
			text = String(target.get_prompt())

	if Input.is_action_just_pressed("interact") and _ray.is_colliding():
		var target := _ray.get_collider()
		if target and target.has_method("interact"):
			target.interact(self)

	if text != _prompt:
		_prompt = text
		prompt_changed.emit(text)


var _step_timer := 0.0

func _update_footsteps(delta: float, moving: bool, sprinting: bool) -> void:
	if not moving or not is_on_floor():
		_step_timer = 0.0
		return
	_step_timer -= delta * (1.55 if sprinting else 1.0)
	if _step_timer <= 0.0:
		_step_timer = 0.62
		AudioManager.play_sfx("footstep_concrete", -12.0)
