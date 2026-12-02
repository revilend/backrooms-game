extends Node
## Audio menejeri: 2D/3D SFX va zona musiqasi.
##
## MUHIM: Godot m4a (AAC) ni o'ynata olmaydi. Assetlaringizni .ogg ga
## o'giring (ffmpeg -i x.m4a -c:a libvorbis -q:a 4 x.ogg) va
## res://assets/audio/{sfx,music}/ ichiga tashlang. Kod .ogg → .wav → .mp3
## tartibida qidiradi va topilmasa jimgina o'tkazib yuboradi.

const SFX_DIR := "res://assets/audio/sfx/"
const MUSIC_DIR := "res://assets/audio/music/"
const EXTS := [".ogg", ".wav", ".mp3"]

var _sfx_cache := {}
var _missing := {}
var _music_player: AudioStreamPlayer
var _music_name := ""


func _ready() -> void:
	_music_player = AudioStreamPlayer.new()
	_music_player.bus = "Master"
	_music_player.volume_db = -7.0
	add_child(_music_player)


func _find_stream(dir: String, base_name: String) -> AudioStream:
	for ext in EXTS:
		var path: String = dir + base_name + ext
		if ResourceLoader.exists(path):
			return load(path) as AudioStream
	if not _missing.has(base_name):
		_missing[base_name] = true
		print("[Audio] topilmadi: %s%s{.ogg,.wav,.mp3}" % [dir, base_name])
	return null


func _get_sfx(name: String) -> AudioStream:
	if _sfx_cache.has(name):
		return _sfx_cache[name]
	var stream := _find_stream(SFX_DIR, name)
	_sfx_cache[name] = stream
	return stream


func play_sfx(name: String, volume_db: float = 0.0) -> void:
	var stream := _get_sfx(name)
	if stream == null:
		return
	var p := AudioStreamPlayer.new()
	p.stream = stream
	p.volume_db = volume_db
	add_child(p)
	p.finished.connect(p.queue_free)
	p.play()


func play_sfx_3d(name: String, at: Vector3, volume_db: float = -2.0) -> void:
	var stream := _get_sfx(name)
	if stream == null:
		return
	var p := AudioStreamPlayer3D.new()
	p.stream = stream
	p.volume_db = volume_db
	p.max_distance = 42.0
	p.unit_size = 4.0
	get_tree().current_scene.add_child(p)
	p.global_position = at
	p.finished.connect(p.queue_free)
	p.play()


func play_music(track: String, volume_db: float = -7.0) -> void:
	if _music_name == track and _music_player.playing:
		return
	var stream := _find_stream(MUSIC_DIR, track)
	if stream == null:
		return
	_music_name = track
	_music_player.stream = stream
	_music_player.volume_db = volume_db
	if stream is AudioStreamOggVorbis:
		(stream as AudioStreamOggVorbis).loop = true
	elif stream is AudioStreamMP3:
		(stream as AudioStreamMP3).loop = true
	_music_player.play()


func stop_music() -> void:
	_music_name = ""
	_music_player.stop()


func set_muted(muted: bool) -> void:
	AudioServer.set_bus_mute(AudioServer.get_bus_index("Master"), muted)
