Option Explicit

Dim shell, files, root, game, node, vite, chrome, url, attempt
Set shell = CreateObject("WScript.Shell")
Set files = CreateObject("Scripting.FileSystemObject")
root = files.GetParentFolderName(WScript.ScriptFullName)
game = files.BuildPath(root, "journey")
url = "http://localhost:5174/"

If Not JourneyIsReady() Then
    node = shell.ExpandEnvironmentStrings("%ProgramFiles%\nodejs\node.exe")
    If Not files.FileExists(node) Then node = files.BuildPath(game, ".runtime\node.exe")
    If Not files.FileExists(node) Then node = "node.exe"
    vite = files.BuildPath(game, "node_modules\vite\bin\vite.js")
    If Not files.FileExists(vite) Then vite = files.BuildPath(root, "node_modules\vite\bin\vite.js")
    If Not files.FileExists(vite) Then
        MsgBox "Journey needs its dependencies installed. Run PLAY JOURNEY.cmd once to install them.", vbExclamation, "Journey"
        WScript.Quit 1
    End If

    shell.CurrentDirectory = game
    On Error Resume Next
    shell.Run Quote(node) & " " & Quote(vite) & " --port 5174 --strictPort", 0, False
    If Err.Number <> 0 Then
        MsgBox "Journey could not start Node.js. Check that Node.js is installed.", vbExclamation, "Journey"
        WScript.Quit 1
    End If
    On Error GoTo 0

    For attempt = 1 To 40
        If JourneyIsReady() Then Exit For
        WScript.Sleep 250
    Next
    If attempt > 40 Then
        MsgBox "Journey could not start on port 5174. Open PLAY JOURNEY.cmd to see the startup error.", vbExclamation, "Journey"
        WScript.Quit 1
    End If
End If

chrome = shell.ExpandEnvironmentStrings("%ProgramFiles%\Google\Chrome\Application\chrome.exe")
If files.FileExists(chrome) Then
    shell.Run Quote(chrome) & " --app=" & Quote(url), 1, False
Else
    shell.Run url, 1, False
End If

Function Quote(value)
    Quote = Chr(34) & value & Chr(34)
End Function

Function JourneyIsReady()
    Dim request
    JourneyIsReady = False
    On Error Resume Next
    Set request = CreateObject("WinHttp.WinHttpRequest.5.1")
    request.SetTimeouts 250, 250, 250, 500
    request.Open "GET", url, False
    request.Send
    If Err.Number = 0 Then
        JourneyIsReady = request.Status = 200 And InStr(1, request.ResponseText, "<title>Journey</title>", vbTextCompare) > 0
    End If
    On Error GoTo 0
End Function
