import Foundation

// CAUTION: This depends on Apple's private MediaRemote.framework. Behavior has
// shifted across macOS releases. If MRMediaRemoteGetNowPlayingInfo is missing
// on the running OS, the binary prints null and exits 0 — the dashboard then
// treats nothing as playing. Keep this file as the single load-bearing dlopen
// site so a single replacement covers all music telemetry.

typealias MRMediaRemoteGetNowPlayingInfoFunction =
    @convention(c) (DispatchQueue, @escaping ([String: Any]) -> Void) -> Void

typealias MRMediaRemoteGetNowPlayingApplicationIsPlayingFunction =
    @convention(c) (DispatchQueue, @escaping (Bool) -> Void) -> Void

typealias MRMediaRemoteGetNowPlayingClientFunction =
    @convention(c) (DispatchQueue, @escaping (AnyObject?) -> Void) -> Void

typealias MRNowPlayingClientGetBundleIdentifierFunction =
    @convention(c) (AnyObject) -> String?

guard let handle = dlopen(
    "/System/Library/PrivateFrameworks/MediaRemote.framework/MediaRemote",
    RTLD_NOW
) else {
    print("null")
    exit(0)
}

func sym<T>(_ name: String) -> T? {
    guard let p = dlsym(handle, name) else { return nil }
    return unsafeBitCast(p, to: T.self)
}

let getInfo: MRMediaRemoteGetNowPlayingInfoFunction? = sym("MRMediaRemoteGetNowPlayingInfo")
let getPlaying: MRMediaRemoteGetNowPlayingApplicationIsPlayingFunction? = sym("MRMediaRemoteGetNowPlayingApplicationIsPlaying")
let getClient: MRMediaRemoteGetNowPlayingClientFunction? = sym("MRMediaRemoteGetNowPlayingClient")
let getBundle: MRNowPlayingClientGetBundleIdentifierFunction? = sym("MRNowPlayingClientGetBundleIdentifier")

guard let getInfo = getInfo, let getPlaying = getPlaying else {
    print("null")
    exit(0)
}

let group = DispatchGroup()
var info: [String: Any] = [:]
var isPlaying = false
var bundleId: String?

group.enter()
getInfo(.main) { i in info = i; group.leave() }

group.enter()
getPlaying(.main) { p in isPlaying = p; group.leave() }

if let getClient = getClient, let getBundle = getBundle {
    group.enter()
    getClient(.main) { c in
        if let c = c { bundleId = getBundle(c) }
        group.leave()
    }
}

_ = group.wait(timeout: .now() + 1.0)

if info.isEmpty {
    print("null")
    exit(0)
}

func source(forBundle id: String?) -> (String, String) {
    switch id {
    case "com.spotify.client": return ("spotify", "Spotify")
    case "com.apple.Music": return ("apple-music", "Music")
    case "com.google.Chrome", "com.apple.Safari", "com.microsoft.edgemac":
        return ("youtube-music", id ?? "Browser")
    case "com.apple.podcasts": return ("podcast", "Podcasts")
    default: return ("unknown", id ?? "Unknown")
    }
}

let (sourceKey, app) = source(forBundle: bundleId)

let title = info["kMRMediaRemoteNowPlayingInfoTitle"] as? String ?? ""
let artist = info["kMRMediaRemoteNowPlayingInfoArtist"] as? String ?? ""
let album = info["kMRMediaRemoteNowPlayingInfoAlbum"] as? String
let durationS = info["kMRMediaRemoteNowPlayingInfoDuration"] as? Double
let positionS = info["kMRMediaRemoteNowPlayingInfoElapsedTime"] as? Double

struct Out: Encodable {
    let source: String
    let app: String
    let title: String
    let artist: String
    let album: String?
    let artworkUrl: String?
    let positionMs: Int?
    let durationMs: Int?
    let isPlaying: Bool
}

let out = Out(
    source: sourceKey,
    app: app,
    title: title,
    artist: artist,
    album: album,
    artworkUrl: nil,
    positionMs: positionS.map { Int($0 * 1000) },
    durationMs: durationS.map { Int($0 * 1000) },
    isPlaying: isPlaying
)

let data = try JSONEncoder().encode(out)
FileHandle.standardOutput.write(data)
FileHandle.standardOutput.write(Data("\n".utf8))
