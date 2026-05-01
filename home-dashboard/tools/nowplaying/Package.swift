// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "nowplaying",
    platforms: [.macOS(.v14)],
    products: [.executable(name: "nowplaying", targets: ["nowplaying"])],
    targets: [
        .executableTarget(
            name: "nowplaying",
            path: "Sources/nowplaying"
        )
    ]
)
