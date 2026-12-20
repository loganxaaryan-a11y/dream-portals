import SwiftUI
import UIKit

private let gold = Color(red: 0.98, green: 0.86, blue: 0.65)
private let ink = Color(red: 0.04, green: 0.06, blue: 0.12)

struct Artwork: View {
    let cover: String
    // The playback clock redraws its parent several times a second.
    // Share decoded stills between the shelf and the player.
    private static let images: NSCache<NSString, UIImage> = {
        let cache = NSCache<NSString, UIImage>()
        cache.totalCostLimit = 24 * 1024 * 1024
        return cache
    }()
    private var artwork: UIImage? {
        if let image = Self.images.object(forKey: cover as NSString) { return image }
        guard let url = Bundle.main.url(forResource: cover, withExtension: "webp", subdirectory: "covers"),
              let photo = UIImage(contentsOfFile: url.path) else { return nil }
        Self.images.setObject(photo, forKey:cover as NSString, cost:Int(photo.size.width * photo.size.height * 4))
        return photo
    }
    var body: some View {
        GeometryReader { box in
            if let photo = artwork {
                Image(uiImage: photo).resizable().scaledToFill()
                    .frame(width:box.size.width,height:box.size.height,alignment: .trailing).clipped()
            } else {
                LinearGradient(colors: [ink,.indigo], startPoint: .bottom, endPoint: .top)
            }
        }.accessibilityHidden(true)
    }
}

@main
struct DreamPortals: App {
    @StateObject private var store = Membership()
    @StateObject private var player = BedsidePlayer()
    @Environment(\.scenePhase) var phase
    var body: some Scene {
        WindowGroup {
            Shelf()
                .environmentObject(store)
                .environmentObject(player)
                .preferredColorScheme(.dark)
                .tint(gold)
                .task {
                    #if DEBUG && targetEnvironment(simulator)
                    if ProcessInfo.processInfo.arguments.contains("-PlaybackCheck") {
                        await player.checkPlayback()
                    }
                    #endif
                }
                .task { await store.watch() }
                .task { await store.refresh() }
                .onChange(of:phase) { _, state in
                    if state == .active { Task { await store.refresh() } }
                }
        }
    }
}

struct Shelf: View {
    @EnvironmentObject var store: Membership
    @EnvironmentObject var player: BedsidePlayer
    @State private var showPlus = false
    private enum Section: String, CaseIterable {
        case portals = "Portals"
        case meditations = "Meditations"
        case stories = "Stories & Ideas"

        var detail: String {
            switch self {
            case .portals: return "Guided sleep journeys or soundscapes on their own."
            case .meditations: return "Yoga Nidra, Savasana, body scans and guided breathing."
            case .stories: return "Bedtime stories, philosophy, history, nature and space."
            }
        }

        func includes(_ item: Listen) -> Bool {
            if item.isWorld { return self == .portals }
            let practice = item.category == "Yoga Nidra" || item.category == "Meditation"
            return self == (practice ? .meditations : .stories)
        }
    }
    @State private var section = Section.portals
    @State private var ambience = false

    private func play(_ item: Listen, saved: Mix? = nil) {
        guard item.free || store.active else { showPlus = true; return }
        let settings = saved ?? Mix(id:item.id, bed:item.bed, soundOnly:item.isWorld && ambience)
        player.start(item, settings:settings, hasPlus:store.active)
    }
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing:20) {
                    Picker("Listen", selection: $section) {
                        ForEach(Section.allCases, id: \.self) { option in
                            Text(option.rawValue).tag(option)
                        }
                    }.pickerStyle(.segmented)
                    Text(section.detail).font(.subheadline).foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    if section == .portals, let mix = player.saved, let item = Listen.all.first(where: { $0.id == mix.id }) {
                        HStack {
                            Button { play(item,saved:mix) } label: {
                                Label("My mix · "+item.name, systemImage:"play.circle.fill")
                            }
                            Spacer()
                            Button { player.forget() } label: { Image(systemName:"xmark") }
                                .accessibilityLabel("Remove saved mix")
                        }
                    }
                    if section == .portals {
                        Toggle("Sounds only",isOn:$ambience).tint(.indigo)
                    }
                    if Listen.all.isEmpty { Text("The catalogue is unavailable.") }
                    if section == .portals {
                        HStack {
                            Text("Night Windows").font(.system(.title2,design:.serif))
                            Spacer()
                            Label("Stereo", systemImage:"headphones").font(.footnote).foregroundStyle(gold)
                        }
                    }
                    LazyVStack(spacing:18) {
                        ForEach(Listen.all.filter { section.includes($0) }) { item in
                            if item.id == "moon_bus" {
                                Text("Explore worlds").font(.system(.title2,design:.serif))
                                    .frame(maxWidth:.infinity,alignment:.leading).padding(.top,8)
                            }
                            Button { play(item) } label: {
                                ZStack(alignment: .bottomLeading) {
                                    Artwork(cover:item.cover)
                                    LinearGradient(colors:[.clear,.black.opacity(0.87)], startPoint:.center, endPoint:.bottom)
                                    HStack {
                                        VStack(alignment:.leading,spacing:5) {
                                            Text(item.isWorld && ambience && !item.isWindow ? "Sounds only" : item.subtitle)
                                                .font(.subheadline).foregroundStyle(gold)
                                            Text(item.name).font(.system(.title2,design:.serif))
                                                .multilineTextAlignment(.leading)
                                        }
                                        Spacer()
                                        Image(systemName:item.free || store.active ? "play.circle.fill" : "lock.fill")
                                            .font(.title2)
                                    }.padding()
                                }
                                .frame(minHeight:item.isWorld ? 235 : 170)
                                .foregroundStyle(.white)
                                .clipShape(RoundedRectangle(cornerRadius:22))
                            }.buttonStyle(.plain)
                        }
                    }
                }.padding()
            }
            .background(ink.ignoresSafeArea())
            .navigationTitle("Dream Portals")
            .toolbar {
                ToolbarItem(placement:.topBarTrailing) { Button("Portals+") { showPlus = true } }
            }
            .sheet(isPresented:$showPlus) { PlusSheet() }
            .fullScreenCover(isPresented:Binding(get:{player.track != nil},set:{ if !$0 { player.stop() } })) {
                Controls()
            }
            .alert("Playback unavailable", isPresented: Binding(get:{player.problem != nil},set:{if !$0 { player.problem=nil }})) {
                Button("OK") { player.problem=nil }
            } message: { Text(player.problem ?? "") }
        }
    }
}

struct Controls: View {
    @EnvironmentObject var player: BedsidePlayer
    @State private var dim = false
    @State private var saved = false
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            if dim {
                Button { dim=false } label: {
                    Color.black.ignoresSafeArea().contentShape(Rectangle())
                }.accessibilityLabel("Show controls")
            } else if let item = player.track {
                ScrollView {
                    VStack(spacing:20) {
                        Artwork(cover:item.cover)
                            .overlay {
                                if item.isWindow && !player.paused { WindowWeather(world:item.id) }
                            }
                            .frame(height:item.isWindow ? 218 : 175).clipShape(RoundedRectangle(cornerRadius:18))
                        Text(item.name).font(.system(.title,design:.serif))
                        Text(String(format:"%d:%02d remaining",Int(player.remaining)/60,Int(player.remaining)%60))
                            .monospacedDigit().foregroundStyle(gold)
                        HStack(spacing:34) {
                            Button { dim=true } label: { Image(systemName:"moon") }.accessibilityLabel("Dim screen")
                            Button { player.setPaused(!player.paused) } label: {
                                Image(systemName:player.paused ? "play.circle.fill" : "pause.circle.fill").font(.system(size:64))
                            }.accessibilityLabel(player.paused ? "Resume" : "Pause")
                            Button { player.stop() } label: { Image(systemName:"stop") }.accessibilityLabel("End")
                        }.font(.title)
                        if !item.isWorld && player.duration>0 {
                            Slider(value:Binding(get:{player.position},set:{player.seek(to:$0)}),in:0...player.duration)
                                .accessibilityLabel("Story progress")
                        }
                        Picker("Sleep timer",selection:$player.mix.minutes) {
                            ForEach([5,15,30,45,60],id:\.self) { Text("\($0)m").tag($0) }
                        }.pickerStyle(.segmented).onChange(of:player.mix.minutes) { _,_ in player.changeTimer() }
                        if !player.mix.soundOnly {
                            LabeledContent("Voice") { Slider(value:$player.mix.voice, in:0.03...1) }
                        }
                        Picker("Background",selection:$player.mix.bed) {
                            if !item.isWorld { Text("Voice only").tag("none") }
                            ForEach(Listen.all.filter { $0.isWindow }) { world in
                                Text(world.name).tag(world.bed)
                            }
                            Text("Rain").tag("rain")
                            Text("Ocean").tag("tide")
                            Text("Night train").tag("cabin")
                            Text("Orbit").tag("orbit")
                        }.pickerStyle(.menu).onChange(of:player.mix.bed) { _,_ in player.changeBed() }
                        if player.mix.bed != "none" {
                            LabeledContent("Ambience") { Slider(value:$player.mix.ambience, in:0.02...0.8) }
                        }
                        Button(saved ? "Saved to Portals" : "Save this mix") {
                            player.remember()
                            saved = true
                        }.buttonStyle(.bordered)
                    }.padding(24)
                }
            }
        }.tint(gold)
    }
}

// A light layer over the illustration. Respect Reduce Motion and the black dim screen.
private struct WindowWeather: View {
    let world: String
    @Environment(\.accessibilityReduceMotion) private var reduce
    var body: some View {
        if !reduce {
            TimelineView(.animation(minimumInterval:1.0/20)) { frame in
                Canvas { context, size in
                    let t = frame.date.timeIntervalSinceReferenceDate
                    let rain = world == "midnight_tokyo"
                    let sea = world == "underwater_hotel"
                    let height = Double(size.height) * (rain ? 0.80 : 0.70)
                    let width = Double(size.width) * (world == "norwegian_cabin" ? 0.63 : 1)
                    for i in 0..<64 {
                        let f = Double(i)
                        let speed = (rain ? 57.0 : 8.0) + f.truncatingRemainder(dividingBy: 11)
                        let drift = rain ? 0 : 6 * sin(t * 0.47 + f)
                        let x = (f * 137.51).truncatingRemainder(dividingBy:width) + drift
                        let pos = (t * speed + f * 97.43).truncatingRemainder(dividingBy:height)
                        let y = sea ? height - pos : pos
                        let alpha = (rain ? 0.19 : 0.37) * sin(.pi * pos / height)
                        let rect = CGRect(x:CGFloat(x),y:CGFloat(y),width:rain ? 0.8 : 2,height:rain ? 9 : 2)
                        context.fill(Path(ellipseIn:rect),with:.color(.white.opacity(alpha)))
                    }
                }
            }.allowsHitTesting(false).accessibilityHidden(true)
        }
    }
}
