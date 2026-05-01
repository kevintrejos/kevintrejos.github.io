-- Polymorphic Stardust — voice trigger
-- Drop this into ~/.hammerspoon/init.lua (or `require` it from your existing config).
-- Cmd+Shift+Space starts the voice agent. A small visual flash confirms the trigger.

local VOICE_DIR = os.getenv("HOME") .. "/home-dashboard/apps/voice-agent"
local NPX = "/opt/homebrew/bin/npx"

local recording = false

hs.hotkey.bind({"cmd", "shift"}, "space", function()
    if recording then return end
    recording = true

    hs.alert.show("🎙  listening", { textSize = 24 }, hs.screen.mainScreen(), 1.5)

    local task = hs.task.new(NPX, function(exitCode, stdout, stderr)
        recording = false
        if exitCode ~= 0 then
            hs.alert.show("voice-agent failed: " .. (stderr or ""), 3)
        end
    end, { "tsx", VOICE_DIR .. "/index.ts" })

    task:setEnvironment({
        DASHBOARD_URL = "http://localhost:3000",
        PATH = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
        HOME = os.getenv("HOME"),
    })
    task:start()
end)
