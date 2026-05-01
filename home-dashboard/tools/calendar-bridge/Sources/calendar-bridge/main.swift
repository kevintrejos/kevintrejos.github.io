import Foundation
import EventKit

// Reads --start <iso> --end <iso> from argv, requests EventKit access,
// fetches events from all visible calendars, and writes one JSON object
// per line to stdout. Matches @hd/shared CalendarEvent shape.

struct CLI {
    let start: Date
    let end: Date
}

func parseArgs() -> CLI {
    var start: Date?
    var end: Date?
    let iso = ISO8601DateFormatter()
    iso.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    let args = CommandLine.arguments
    var i = 1
    while i < args.count {
        switch args[i] {
        case "--start":
            i += 1; start = iso.date(from: args[i]) ?? ISO8601DateFormatter().date(from: args[i])
        case "--end":
            i += 1; end = iso.date(from: args[i]) ?? ISO8601DateFormatter().date(from: args[i])
        default: break
        }
        i += 1
    }
    guard let s = start, let e = end else {
        FileHandle.standardError.write(Data("usage: calendar-bridge --start <iso> --end <iso>\n".utf8))
        exit(2)
    }
    return CLI(start: s, end: e)
}

let cli = parseArgs()
let store = EKEventStore()

let sema = DispatchSemaphore(value: 0)
var granted = false

if #available(macOS 14.0, *) {
    store.requestFullAccessToEvents { ok, _ in granted = ok; sema.signal() }
} else {
    store.requestAccess(to: .event) { ok, _ in granted = ok; sema.signal() }
}
sema.wait()

if !granted {
    FileHandle.standardError.write(Data("EventKit access denied. Grant in System Settings → Privacy → Calendars.\n".utf8))
    exit(3)
}

let calendars = store.calendars(for: .event)
let predicate = store.predicateForEvents(withStart: cli.start, end: cli.end, calendars: calendars)
let events = store.events(matching: predicate)

let isoOut = ISO8601DateFormatter()
isoOut.formatOptions = [.withInternetDateTime]

func hex(_ color: CGColor?) -> String? {
    guard let c = color, let comps = c.components, comps.count >= 3 else { return nil }
    let r = Int((comps[0]) * 255)
    let g = Int((comps[1]) * 255)
    let b = Int((comps[2]) * 255)
    return String(format: "#%02x%02x%02x", r, g, b)
}

let stdout = FileHandle.standardOutput
let encoder = JSONEncoder()

struct OutEvent: Encodable {
    let id: String
    let source: String
    let calendarName: String
    let calendarColor: String?
    let title: String
    let location: String?
    let notes: String?
    let start: String
    let end: String
    let allDay: Bool
    let attendees: [String]
}

for ev in events {
    let attendees = (ev.attendees ?? []).compactMap { $0.url.absoluteString.replacingOccurrences(of: "mailto:", with: "") }
    let out = OutEvent(
        id: "icloud:\(ev.eventIdentifier ?? UUID().uuidString)",
        source: "icloud",
        calendarName: ev.calendar.title,
        calendarColor: hex(ev.calendar.cgColor),
        title: ev.title ?? "(no title)",
        location: ev.location,
        notes: ev.notes,
        start: isoOut.string(from: ev.startDate),
        end: isoOut.string(from: ev.endDate),
        allDay: ev.isAllDay,
        attendees: attendees
    )
    let data = try encoder.encode(out)
    stdout.write(data)
    stdout.write(Data("\n".utf8))
}
