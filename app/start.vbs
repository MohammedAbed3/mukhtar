' Runs the desk server with no window. If it crashes, it starts again after 5 seconds.
' Exit code 0 means another copy already runs, so this one ends.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
sh.CurrentDirectory = fso.GetParentFolderName(WScript.ScriptFullName)
fails = 0
Do
  began = Now
  code = sh.Run("node server.mjs", 0, True)
  If code = 0 Then Exit Do
  If DateDiff("s", began, Now) > 60 Then fails = 0
  fails = fails + 1
  If fails > 10 Then Exit Do
  WScript.Sleep 5000
Loop
