import { useState } from 'react'
import { describeBackup, makeBackup, restoreBackup } from '../lib/backup'
import { isNativeApp } from '../lib/native'

/** Settings sheet body: copy everything to move it to another phone or into the app. */
export function BackupView() {
  const [copied, setCopied] = useState<string | null>(null)
  const [shown, setShown] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [sure, setSure] = useState(false)
  const check = text.trim() ? describeBackup(text) : null

  async function copy() {
    const b = makeBackup()
    try {
      await navigator.clipboard.writeText(b)
      setCopied('Copied. Now open the other app and paste it under Restore.')
      setShown(null)
    } catch {
      setCopied(null)
      setShown(b) // no clipboard access: show the text to copy by hand
    }
  }

  function saveFile() {
    const url = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `meal-planner-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function openFile(file: File | undefined) {
    if (file) setText(await file.text())
    setSure(false)
  }

  return (
    <div className="backup">
      <p className="intro">
        Everything you've saved lives on this phone: the week plan, favorites, hidden recipes, settings, and Eat Out's
        lists and Google key. A backup copies all of it so you can move it {isNativeApp ? 'from the website into this app' : 'into the Android app'} or to another phone.
      </p>

      <h3>Back up</h3>
      <div className="button-row">
        <button type="button" className="primary" onClick={() => void copy()}>Copy backup</button>
        {!isNativeApp && <button type="button" className="secondary" onClick={saveFile}>Save as a file</button>}
      </div>
      {copied && <p className="fine">{copied}</p>}
      {shown && (
        <>
          <p className="fine">This phone wouldn't let the app copy. Press and hold the text below, Select all, then Copy.</p>
          <textarea readOnly rows={4} value={shown} onFocus={(e) => e.currentTarget.select()} />
        </>
      )}

      <h3>Restore</h3>
      <p className="fine">Paste a backup here, or open a backup file. Restoring replaces what's saved on this phone.</p>
      <textarea rows={4} placeholder="Paste the backup here" value={text} onChange={(e) => (setText(e.target.value), setSure(false))} />
      <label className="secondary file-btn">
        Open a backup file
        <input type="file" accept=".json,application/json,text/plain" onChange={(e) => void openFile(e.target.files?.[0])} hidden />
      </label>
      {check && !check.ok && <p className="warn">{check.error}</p>}
      {check?.ok && (
        <div className="card notice">
          <p className="flush-top">{check.summary}</p>
          {!sure ? (
            <button type="button" className="primary" onClick={() => setSure(true)}>Restore this backup</button>
          ) : (
            <>
              <p>This replaces everything saved on this phone. Sure?</p>
              <div className="button-row">
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    restoreBackup(check.backup)
                    location.reload()
                  }}
                >
                  Yes, restore
                </button>
                <button type="button" className="secondary" onClick={() => setSure(false)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
