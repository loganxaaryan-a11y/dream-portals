import AVFoundation
import Foundation
import MediaPlayer
import SwiftUI

struct Listen: Codable, Identifiable {
    let id, name, subtitle, cover, file, bed: String
    let category: String?
    let count: Int
    let free: Bool
    var isWorld: Bool { count > 0 }
    var isWindow: Bool { isWorld && bed == id }
    static let all: [Listen] = {
        guard let url = Bundle.main.url(forResource: "catalog", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([Listen].self, from: data)) ?? []
    }()
}
struct Mix: Codable {
    var id: String
    var bed: String
    var soundOnly = false
    var minutes = 30
    var voice = 0.85
    var ambience = 0.28
}

@MainActor
final class BedsidePlayer: ObservableObject {
    @Published private(set) var track: Listen?
    @Published private(set) var paused = false
    @Published private(set) var remaining = 0.0
    @Published private(set) var position = 0.0
    @Published private(set) var duration = 0.0
    @Published var mix = Mix(id: "", bed: "none")
    @Published var saved: Mix?
    @Published var problem: String?
    private var voice: AVAudioPlayer?
    private var background: AVAudioPlayer?
    private var detail: AVAudioPlayer?
    private var nextDetail = 0.0
    private var ambientCue = 1
    private var spokenGain = 1.0
    private var queue = [String]()
    private var clock: Timer?
    private var previous = 0.0
    private var wait = 0.0
    private let session = AVAudioSession.sharedInstance()
    private let memoryKey = "bedsideMix"

    init() {
        if let data = UserDefaults.standard.data(forKey: memoryKey) {
            saved = try? JSONDecoder().decode(Mix.self, from: data)
        }
        let commands = MPRemoteCommandCenter.shared()
        commands.playCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.setPaused(false) }
            return .success
        }
        commands.pauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.setPaused(true) }
            return .success
        }
        commands.togglePlayPauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in if let self { self.setPaused(!self.paused) } }
            return .success
        }
        commands.stopCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.stop() }
            return .success
        }
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: session, queue: .main) { [weak self] note in
            if note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.began.rawValue {
                Task { @MainActor in self?.setPaused(true) }
            }
        }
        NotificationCenter.default.addObserver(forName: AVAudioSession.routeChangeNotification, object: session, queue: .main) { [weak self] note in
            if note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue {
                Task { @MainActor in self?.setPaused(true) }
            }
        }
    }

    func start(_ item: Listen, settings: Mix, hasPlus: Bool) {
        guard item.free || hasPlus else { return }
        stop()
        mix = settings
        track = item
        problem = nil
        do {
            try session.setCategory(.playback, mode: .default)
            try session.setActive(true)
            if mix.bed != "none" { try loadBed() }
            if !mix.soundOnly {
                if item.isWorld {
                    let dir = item.file
                    let opening = item.isWindow ? 1 : Int.random(in: 1...3)
                    let ending = item.isWindow ? 1 : Int.random(in: 1...3)
                    let numbers = Array(1...item.count)
                    queue = ["\(dir)/departure_\(opening).mp3"]
                    queue += (item.isWindow ? numbers : numbers.shuffled()).prefix(16).map {
                        dir + String(format: "/drift_%02d.mp3", $0)
                    }
                    queue.append("\(dir)/lucid_seed_\(ending).mp3")
                } else {
                    queue = [item.file]
                }
                try nextVoice()
            }
            remaining = Double(mix.minutes * 60)
            previous = ProcessInfo.processInfo.systemUptime
            clock = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
                Task { @MainActor in self?.tick() }
            }
            nowPlaying()
        } catch { fail() }
    }

    private func file(_ name: String) throws -> AVAudioPlayer {
        guard let base = Bundle.main.resourceURL else { throw CocoaError(.fileNoSuchFile) }
        return try AVAudioPlayer(contentsOf: base.appendingPathComponent(name))
    }

    private func nextVoice() throws {
        guard !queue.isEmpty else { return }
        let path = queue.removeFirst()
        let clip = try file(path)
        spokenGain = 1
        if let item = track, item.isWindow {
            let key = String(path.split(separator: "/").last ?? "")
            if key.hasPrefix("drift") { spokenGain = 0.92 }
            if key.hasPrefix("lucid") { spokenGain = 0.69 }
            if mix.bed == item.bed,
               let number = ["departure_1.mp3":1, "drift_05.mp3":2, "drift_10.mp3":3][key] {
                try playDetail(number)
            }
        }
        clip.volume = Float(mix.voice * spokenGain)
        voice = clip
        duration = clip.duration
        if !paused && !clip.play() { throw CocoaError(.fileReadUnknown) }
    }

    private var windowBed: Listen? {
        Listen.all.first { $0.isWindow && $0.id == mix.bed }
    }

    private var backgroundLevel: Double {
        // Match the guided web mix while preserving full sounds-only levels.
        let guidedRoom = windowBed != nil && !mix.soundOnly
        return mix.ambience * (guidedRoom ? 9.0 / 28.0 : 1.0)
    }

    private func playDetail(_ number: Int) throws {
        guard let room = windowBed else { return }
        let sound = try file("\(room.file)/cue_\(number).mp3")
        sound.volume = Float(backgroundLevel)
        detail = sound
        if !paused && !sound.play() { throw CocoaError(.fileReadUnknown) }
    }

    private func loadBed() throws {
        detail?.stop()
        detail = nil
        nextDetail = 3
        ambientCue = 1
        background?.stop()
        background = nil
        if mix.bed == "none" { return }
        let url = windowBed.map { $0.file + "/room.mp3" } ?? "Beds/\(mix.bed).m4a"
        let player = try file(url)
        player.numberOfLoops = -1
        player.volume = 0
        background = player
        if !paused && !player.play() { throw CocoaError(.fileReadUnknown) }
        player.setVolume(Float(backgroundLevel), fadeDuration: 1.5)
    }

    func changeBed() {
        guard track != nil else { return }
        do { try loadBed() } catch { fail() }
    }

    func changeTimer() { remaining = Double(mix.minutes * 60) }

    private func tick() {
        guard let item = track, !paused else { return }
        let now = ProcessInfo.processInfo.systemUptime
        let dt = max(0, now - previous)
        previous = now
        remaining = max(0, remaining - dt)
        if remaining <= 0 { stop(); return }
        if let detail, !detail.isPlaying { self.detail = nil }
        if windowBed != nil && (mix.soundOnly || mix.bed != item.id) && remaining > 35 {
            nextDetail -= dt
            if nextDetail <= 0 {
                do { try playDetail(ambientCue) } catch { fail(); return }
                ambientCue = ambientCue % 3 + 1
                nextDetail = Double.random(in: 64...113)
            }
        }
        if let current = voice {
            position = current.currentTime
            if !current.isPlaying {
                voice = nil
                if queue.isEmpty {
                    if background == nil { stop(); return }
                    if !item.isWindow { remaining = min(remaining, 45) }
                } else if item.isWindow {
                    // Opening, 14 ordered scenes, then one last goodnight.
                    if queue.count == 1 { wait = Double.random(in: 28...35) }
                    else if queue.count > 8 { wait = Double.random(in: 9...16) }
                    else { wait = Double.random(in: 18...28) }
                } else {
                    wait = Double.random(in: 12...24)
                }
            }
        } else if !queue.isEmpty && remaining > 25 {
            wait -= dt
            if wait <= 0 {
                do { try nextVoice() } catch { fail(); return }
            }
        }
        let release = min(1,remaining/30)
        if let voice {
            let fade = min(1,max(0,(remaining-15)/15))
            voice.setVolume(Float(mix.voice * spokenGain * fade), fadeDuration: 0.23)
        }
        detail?.setVolume(Float(backgroundLevel * release), fadeDuration: 0.23)
        background?.setVolume(Float(backgroundLevel * release), fadeDuration: 0.23)
        if !item.isWorld, voice == nil && background == nil { stop() }
    }

    func seek(to time: Double) {
        guard let player = voice, track?.isWorld == false else { return }
        player.currentTime = min(max(0, time), player.duration)
        position = player.currentTime
        nowPlaying()
    }

    func setPaused(_ value: Bool) {
        guard track != nil, paused != value else { return }
        paused = value
        if paused {
            voice?.pause()
            background?.pause()
            detail?.pause()
        } else {
            do { try session.setActive(true) } catch { fail(); return }
            previous = ProcessInfo.processInfo.systemUptime
            if voice?.play() == false || background?.play() == false || detail?.play() == false { fail(); return }
        }
        nowPlaying()
    }

    func remember() {
        guard let data = try? JSONEncoder().encode(mix) else { return }
        UserDefaults.standard.set(data, forKey: memoryKey)
        saved = mix
    }
    func forget() {
        UserDefaults.standard.removeObject(forKey: memoryKey)
        saved = nil
    }
    private func nowPlaying() {
        guard let item = track else { return }
        var info: [String:Any] = [MPMediaItemPropertyTitle:item.name,
            MPMediaItemPropertyArtist:"Dream Portals", MPNowPlayingInfoPropertyPlaybackRate: paused ? 0.0 : 1.0]
        if !item.isWorld {
            info[MPMediaItemPropertyPlaybackDuration] = duration
            info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = position
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }
    private func fail() {
        stop()
        problem = "Audio could not start. Check the audio output and try again."
    }
    func stop() {
        clock?.invalidate()
        clock = nil
        voice?.stop()
        detail?.stop()
        detail = nil
        background?.stop()
        voice = nil
        background = nil
        queue.removeAll()
        track = nil
        duration = 0
        position = 0
        paused = false
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
        try? session.setActive(false,options:.notifyOthersOnDeactivation)
    }
}

#if DEBUG && targetEnvironment(simulator)
extension BedsidePlayer {
    // Runs only in a debug simulator launched by the build check.
    func checkPlayback() async {
        var results: [String] = []
        let report = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("playback.txt")
        func record(_ name: String) {
            results.append(name)
            try? results.joined(separator: "\n").write(to: report, atomically:true, encoding:.utf8)
        }
        record("App launched")
        guard Listen.all.count == 33, Listen.all.filter({$0.free}).count == 15 else { return }
        for item in Listen.all {
            guard let url = Bundle.main.url(forResource:item.cover, withExtension:"webp", subdirectory:"covers"),
                  UIImage(contentsOfFile:url.path) != nil else { return }
            let fileName = item.isWorld ? item.file + "/departure_1.mp3" : item.file
            guard let clip = try? file(fileName), clip.duration > 0 else { return }
        }
        record("Decoded covers and opened 33 recordings")
        let windows = Listen.all.filter { $0.isWindow }
        guard windows.count == 3 else { return }
        // Check the files before playback. Opening 15 more decoders while
        // timing a short cue can outlast the cue itself on a slow simulator.
        for room in windows {
            let parts = (1...room.count).map { String(format:"drift_%02d", $0) } + ["lucid_seed_1"]
            let stereo = ["room","cue_1","cue_2","cue_3"]
            for part in parts + stereo {
                let path = room.file + "/" + part + ".mp3"
                guard let clip = try? file(path), clip.duration > 1,
                      clip.numberOfChannels == (stereo.contains(part) ? 2 : 1) else {
                    record("Failed to open " + path)
                    return
                }
            }
            record(room.name + " all files opened")
            start(room, settings: Mix(id:room.id, bed:room.bed), hasPlus:false)
            guard voice?.isPlaying == true, detail?.isPlaying == true,
                  detail?.numberOfChannels == 2, background?.numberOfChannels == 2,
                  background?.isPlaying == true, queue.count == 15,
                  queue == parts.map({ room.file + "/" + $0 + ".mp3" }) else {
                record(room.name + " guided failed " + (problem ?? "check audio and queue"))
                return
            }
            setPaused(true)
            guard detail?.isPlaying == false else { record("Detail did not pause"); return }
            setPaused(false)
            guard detail?.isPlaying == true else { record("Detail did not resume"); return }
            try? await Task.sleep(for:.milliseconds(750))
            guard (voice?.currentTime ?? 0) > 0, (background?.currentTime ?? 0) > 0 else {
                record(room.name + " audio clock stalled")
                return
            }
            record(room.name + " guided audio advanced after resume")
            stop()
            start(room, settings:Mix(id:room.id, bed:room.bed, soundOnly:true), hasPlus:false)
            nextDetail = 0
            tick()
            guard voice == nil, detail?.isPlaying == true, background?.isPlaying == true else {
                record(room.name + " sounds only failed")
                return
            }
            stop()
            record(room.name + " stereo ambience, cues, guided and sounds only passed")
        }
        guard let world = Listen.all.first(where: { $0.id == "moon_bus" }), let story = Listen.all.first(where: { !$0.isWorld && $0.free }),
              let premium = Listen.all.first(where: { !$0.free }) else { return }
        start(premium,settings:Mix(id:premium.id, bed:premium.bed),hasPlus:false)
        guard track == nil else { return }
        record("Locked session denied without entitlement")
        start(world,settings:Mix(id:world.id,bed:world.bed),hasPlus:false)
        try? await Task.sleep(for:.seconds(2))
        guard voice?.isPlaying == true, background?.isPlaying == true, position > 0 else {
            record(problem ?? "No guided playback")
            return
        }
        setPaused(true)
        guard background?.isPlaying == false, voice?.isPlaying == false else { return }
        setPaused(false)
        try? await Task.sleep(for:.seconds(1))
        guard voice?.isPlaying == true else { return }
        remember()
        guard saved?.id == world.id else { return }
        forget()
        stop()
        record("Guided audio, ambience, pause, resume, saved mix and stop passed")
        start(story,settings:Mix(id:story.id,bed:"none"),hasPlus:false)
        try? await Task.sleep(for:.seconds(1))
        seek(to: 25)
        guard position > 24 && voice?.isPlaying == true else { return }
        stop()
        record("Story seek passed")
        start(world, settings:Mix(id:world.id,bed:"tide",soundOnly:true),hasPlus:false)
        guard voice == nil && background?.isPlaying == true else { return }
        remaining = 1
        try? await Task.sleep(for:.seconds(2))
        guard track == nil else { return }
        record("Ambience timer passed")
        record("Playback check complete")
    }
}
#endif
