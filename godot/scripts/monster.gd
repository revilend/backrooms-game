extends CharacterBody3D
## Sodda ta'qib qiluvchi mahluq. NavigationAgent o'rniga to'g'ridan-to'g'ri
## harakat + devorga urilganda yo'nalishni o'zgartirish ishlatiladi —
## Phase 0 da navmesh bake talab qilmaydi.

const WANDER_SPEED := 2.2
const CHASE_SPEED := 3.5
const SIGHT_RANGE := 34.0
const CATCH_DIST := 1.35
const GRAVITY := 14.0

const MONSTERS_SCRIPT := preload("res://scripts/monsters.gd")

## Tur: bacteria / smiler / skinstealer / wolf — `monsters.gd` dan.
var type_id := "bacteria"
var _sight := SIGHT_RANGE
var _catch := CATCH_DIST
var _type_label := "Bacteria"

var _target: Node3D
var _wander_dir := Vector3.ZERO
var _wander_timer := 0.0

## Bekat mavzusidagi `speedMult` — mahluq tezligi ko'paytiruvchisi.
var speed_mult := 1.0


func _ready() -> void:
	add_to_group("monster")
	collision_layer = 8
	collision_mask = 1

	var col := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.42
	capsule.height = 1.9
	col.shape = capsule
	col.position.y = 0.95
	add_child(col)

	var mesh_inst := MeshInstance3D.new()
	var body_mesh := CapsuleMesh.new()
	body_mesh.radius = 0.42
	body_mesh.height = 2.0
	mesh_inst.mesh = body_mesh
	mesh_inst.position.y = 1.0
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.12, 0.05, 0.06)
	mat.emission_enabled = true
	mat.emission = Color(0.5, 0.06, 0.06)
	mat.emission_energy_multiplier = 0.45
	mesh_inst.material_override = mat
	add_child(mesh_inst)

	_apply_type(mat)
	_pick_wander_dir()


## Tur statistikasini qo'llaydi: rang, ko'rish, ushlash, tezlik.
func _apply_type(mat: StandardMaterial3D) -> void:
	var info := MONSTERS_SCRIPT.get_type(type_id)
	type_id = MONSTERS_SCRIPT.normalize(type_id)
	_type_label = String(info.get("label", "Bacteria"))
	var color := Color(String(info.get("color", "#8b1a1a")))
	speed_mult *= float(info.get("speed", 1.0))
	_sight = float(info.get("sight", SIGHT_RANGE))
	_catch = float(info.get("catch", CATCH_DIST))
	mat.albedo_color = color.darkened(0.55)
	mat.emission = color
	mat.emission_energy_multiplier = 0.55
	print("[Monster] %s sight=%.0f catch=%.2f speed=%.2f" % [type_id, _sight, _catch, speed_mult])


func _physics_process(delta: float) -> void:
	if GameState.is_dead:
		return

	if _target == null:
		_target = get_tree().get_first_node_in_group("player")

	if not is_on_floor():
		velocity.y -= GRAVITY * delta

	var move_dir := Vector3.ZERO
	var speed := WANDER_SPEED * speed_mult

	if _target != null:
		var to_target: Vector3 = _target.global_position - global_position
		var flat := Vector3(to_target.x, 0.0, to_target.z)
		var distance := flat.length()

		if distance < _catch:
			GameState.kill_player("caught")
			return

		if distance < _sight:
			move_dir = flat.normalized()
			speed = CHASE_SPEED * speed_mult
		else:
			_wander_timer -= delta
			if _wander_timer <= 0.0:
				_pick_wander_dir()
			move_dir = _wander_dir

	velocity.x = move_dir.x * speed
	velocity.z = move_dir.z * speed
	move_and_slide()

	# devorga urilgan bo'lsa — yangi yo'nalish
	if is_on_wall() and move_dir != Vector3.ZERO:
		_pick_wander_dir()
		if _target != null:
			# devor bo'ylab sirg'alish uchun yon tomonga burilamiz
			_wander_dir = move_dir.cross(Vector3.UP).normalized()

	if move_dir.length() > 0.01:
		var look := global_position + move_dir
		look_at(Vector3(look.x, global_position.y, look.z), Vector3.UP)


func _pick_wander_dir() -> void:
	var angle := randf_range(0.0, TAU)
	_wander_dir = Vector3(cos(angle), 0.0, sin(angle))
	_wander_timer = randf_range(1.5, 4.0)
