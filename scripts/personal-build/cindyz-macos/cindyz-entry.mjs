import { app, dialog } from 'electron/main'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { accessSync, constants, realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'

const args = process.argv.slice(1)
const cli = new Set(['-v', '--version', '-a', '--abi', '--help', '-h', '-i', '--interactive', '-repl', '--test-type=webdriver'])
const hasPath = args.some(arg => isAbsolute(arg) || arg === '.' || arg.startsWith('./') || arg.startsWith('../') || arg.startsWith('--app='))
if (hasPath || args.some(arg => cli.has(arg))) {
  await import('./main.js')
} else {
  try {
    if (process.env.CINDY_PERSONAL_GENERATION) throw new Error('missing managed path')
    const outer = resolve(process.resourcesPath, '../../../../..')
    const launcher = join(outer, 'Contents/MacOS/CindyZLauncher')
    const expected = join(outer, 'Contents/Helpers/CindyZ.app/Contents/MacOS/Electron')
    if (realpathSync(process.execPath) !== expected || realpathSync(launcher) !== launcher) throw new Error('unexpected application layout')
    accessSync(launcher, constants.X_OK)
    const env = {}
    for (const key of ['HOME','USER','LOGNAME','TMPDIR','LANG','LC_ALL','SHELL','__CF_USER_TEXT_ENCODING']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    env.PATH = '/usr/bin:/bin:/usr/sbin:/sbin'
    const next = spawn(launcher, ['--cindyz-handoff', String(process.pid)], {
      cwd: dirname(launcher), detached: true, env, stdio: 'ignore'
    })
    await once(next, 'spawn')
    next.unref()
    process.exit(0)
  } catch {
    dialog.showErrorBox('CindyZ 暂未启动', '无法找到完整的启动器。请从用户目录的「应用程序」打开 CindyZ。')
    app.exit(1)
  }
}
