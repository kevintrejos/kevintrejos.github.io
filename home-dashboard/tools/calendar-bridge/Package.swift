// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "calendar-bridge",
    platforms: [.macOS(.v14)],
    products: [.executable(name: "calendar-bridge", targets: ["calendar-bridge"])],
    targets: [
        .executableTarget(
            name: "calendar-bridge",
            path: "Sources/calendar-bridge"
        )
    ]
)
