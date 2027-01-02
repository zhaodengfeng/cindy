import Foundation
import AppKit
import Darwin

if CommandLine.arguments.count == 3, CommandLine.arguments[1] == "--cindyz-handoff" {
    guard let sender = Int32(CommandLine.arguments[2]), sender > 1 else { exit(1) }
    for _ in 0..<400 {
        if getppid() != sender { break }
        usleep(20_000)
    }
    if getppid() == sender {
        let alert = NSAlert()
        alert.messageText = "CindyZ 暂未启动"
        alert.informativeText = "启动交接尚未完成。请稍后再打开用户目录中的 CindyZ。"
        alert.runModal()
        exit(1)
    }
}

let home = FileManager.default.homeDirectoryForCurrentUser
let dir = home.appendingPathComponent("Library/Application Support/CindyZ Runtime",isDirectory:true)
let launcher = Process()
launcher.executableURL = URL(fileURLWithPath:"/usr/bin/python3")
launcher.arguments = ["-I","-B",dir.appendingPathComponent("control.py").path,"open"]
launcher.currentDirectoryURL = dir
launcher.standardInput = FileHandle.nullDevice
let pipe = Pipe()
launcher.standardOutput = pipe
launcher.standardError = pipe
do {
    try launcher.run()
    let output = pipe.fileHandleForReading.readDataToEndOfFile()
    launcher.waitUntilExit()
    if launcher.terminationStatus == 0 { exit(0) }
    let dialog = NSAlert()
    dialog.messageText = "CindyZ 暂未启动"
    let reason = String(data: output, encoding:.utf8) ?? ""
    dialog.informativeText = reason.count <= 330 && reason.hasPrefix("CindyZ") ? reason : "请查看 CindyZ 的启动检查记录。官方应用仍然保留。"
    dialog.runModal()
} catch {
    let dialog = NSAlert()
    dialog.messageText = "CindyZ 无法找到本地启动程序"
    dialog.informativeText = dir.path
    dialog.runModal()
}
exit(1)
