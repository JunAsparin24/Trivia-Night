<#
  =========================================================
  buzzer-server.ps1 — The Panalo! buzzer server.

  Start it by double-clicking "Start Buzzer.bat" in the main
  project folder. Nothing to install: it's plain Windows
  PowerShell. It:
    - opens the game on this laptop at      http://localhost:8080/play
    - serves the buzzer to phones at        http://<Wi-Fi address>:8080
      (players type the 4-letter game code shown in the game)
    - serves the HOST SCREEN at             http://<Wi-Fi address>:8080/host
      It shows the host the open question AND its answer, so it
      needs the 4-digit host code (shown in the game's Buzzers
      panel and in this window). Answers never go to the players.

  Phones on the SAME Wi-Fi use the Wi-Fi address. Players anywhere
  else (other Wi-Fi or mobile data) can use the ONLINE link printed
  in this window (a free Cloudflare quick tunnel, new every time).
  The game's Buzzers panel and QR code use the online link once
  it's running.

  Each start gives a new game code and host code. Close this
  window (or press Ctrl+C) to stop the server.

  The first time, Windows needs permission for phones to connect.
  This script asks for administrator permission once and runs
  setup-buzzer.ps1 for you.
  =========================================================
#>
param(
  [int]$Port = 8080,
  [switch]$LocalOnly,   # this laptop only (no phones) - handy for testing
  [switch]$NoBrowser,   # don't open the game automatically
  [switch]$NoOnline     # don't create the online link for players on other Wi-Fi
)

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

$PlayerTimeoutSeconds = 6     # a phone that stops checking in no longer counts
$RoomCodeLetters = "ABCDEFGHJKLMNPQRSTUVWXYZ"   # no I or O (they look like 1 and 0)

# ---------------------------------------------------------
# The game (one room per server start)
# ---------------------------------------------------------
$RoomCode = -join (1..4 | ForEach-Object { $RoomCodeLetters[(Get-Random -Maximum $RoomCodeLetters.Length)] })
$HostKey = -join (1..36 | ForEach-Object { "0123456789abcdef"[(Get-Random -Maximum 16)] })   # proves a request is from the game
$HostCode = "{0:D4}" -f (Get-Random -Minimum 0 -Maximum 10000)                              # typed in on the host's phone

$room = @{
  # Buzzers
  open    = $false   # buzzers only work while the game has a question up
  timeUp  = $false   # the 30 seconds to buzz ran out on this question
  locked  = $false
  winner  = $null    # @{ id; name; color } of the team that buzzed first
  buzzId  = 0        # goes up every time someone buzzes or the host unlocks
  teams   = @()      # sent by the game: @( @{ id; name; color }, ... )
  blocked = @()      # ids of teams that already had their go at this question
  players = @{}      # phone id -> when it last checked in

  # Host's phone: the open question + answer (never sent to players),
  # and the commands it sends back to the game
  hostQuestion = $null
  commandSeq   = 0
  commands     = @()
  controlInfo  = $null

  # The theme color @{ hue; saturation; lightness } ($null = the original red)
  theme = $null

  # Final Wager: amounts stay secret — phones only see WHO has locked in
  fw = @{ active = $false; phase = ""; category = ""; maxes = @{}; wagers = @{} }

  # Fast Money: the answering team plays on their phone. The server keeps the
  # clock and the answers; answers only go back to the host's game.
  fm = @{
    active     = $false
    teamIds    = @()   # the two teams playing, in turn order
    questions  = @()   # question texts only (never the survey answers)
    seconds    = 45
    turnId     = 0     # goes up each time a turn starts
    turnTeamId = $null
    endsAt     = @{}   # teamId -> when their time runs out
    finished   = @{}   # teamId -> $true once their phone says they're done
    answerer   = $null # the phone answering for the current team
    answers    = @{}   # teamId -> @("answer 1", ..., "answer 5")
    taken      = @()   # per question: what the first team said (the second team can't repeat it)
  }
}
$FastMoneyGraceSeconds = 3 # late answers still count for a moment (slow Wi-Fi)

# ---------------------------------------------------------
# Addresses
# ---------------------------------------------------------

# This laptop's Wi-Fi / network addresses, e.g. 192.168.1.20
function Get-LanAddresses {
  $addresses = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
    Where-Object { $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork } |
    ForEach-Object { $_.IPAddressToString } |
    Where-Object { $_ -match '^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)' }
  # Home Wi-Fi is usually 192.168.x.x; 172.x.x.x is often a virtual adapter, so list it last
  $ordered = @($addresses | Sort-Object { if ($_ -like "192.168.*") { 0 } elseif ($_ -like "10.*") { 1 } else { 2 } })
  return @($ordered | Select-Object -Unique)
}

function Get-LanBases {
  if (-not $script:lanReady) { return @() }
  return @(Get-LanAddresses | ForEach-Object { "http://${_}:$Port" })
}

# The address the game shows players: the online link once it's running
# (works on any network), otherwise this laptop's Wi-Fi address
function Get-JoinBase {
  if ($script:onlineStatus -eq "on") { return $script:onlineBase }
  $lan = @(Get-LanBases)
  if ($lan.Count -gt 0) { return $lan[0] }
  return $null
}

# Is this request from the game on this laptop (not a phone, and not
# through the online link — those also arrive "from this laptop", via
# cloudflared, but carry Cloudflare's headers)?
function Test-IsLocalBrowser($request) {
  if (-not $request.IsLocal) { return $false }
  foreach ($header in "Cf-Connecting-Ip", "Cf-Ray", "X-Forwarded-For") {
    if ($request.Headers[$header]) { return $false }
  }
  return $true
}

# ---------------------------------------------------------
# Online link — for players on a different Wi-Fi or mobile data
#
# A free Cloudflare "quick tunnel" gives this laptop a temporary public
# address like https://random-words.trycloudflare.com (a new one every
# time). The helper program, cloudflared.exe, is downloaded into this
# folder the first time — nothing is installed.
# ---------------------------------------------------------
$script:onlineStatus = "off"    # off | starting | on | failed
$script:onlineBase = $null
$script:tunnelProcess = $null
$script:tunnelStartedAt = $null
$TunnelLog = Join-Path $env:TEMP "panalo-buzzer-tunnel.log"
$TunnelExe = Join-Path $PSScriptRoot "cloudflared.exe"

function Start-OnlineTunnel {
  if (-not (Test-Path -LiteralPath $TunnelExe)) {
    Write-Host "   Downloading the online-link helper (cloudflared, about 50 MB - first time only)..." -ForegroundColor Cyan
    try {
      [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
      $arch = if ([Environment]::Is64BitOperatingSystem) { "amd64" } else { "386" }
      $ProgressPreference = "SilentlyContinue"   # the progress bar makes downloads very slow
      Invoke-WebRequest -UseBasicParsing -OutFile "$TunnelExe.part" `
        -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-$arch.exe"
      Move-Item -LiteralPath "$TunnelExe.part" -Destination $TunnelExe -Force
    } catch {
      Remove-Item -LiteralPath "$TunnelExe.part" -ErrorAction SilentlyContinue
      Write-Host "   Couldn't download it: $($_.Exception.Message)" -ForegroundColor Yellow
      Write-Host "   The online link is off for now. Same Wi-Fi still works." -ForegroundColor Yellow
      $script:onlineStatus = "failed"
      return
    }
  }

  # Stop a helper left over from last time (e.g. if this window was closed)
  Get-Process cloudflared -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -eq $TunnelExe } |
    Stop-Process -Force -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $TunnelLog -ErrorAction SilentlyContinue

  try {
    # --http-host-header localhost: requests reach this server looking like normal local ones
    $script:tunnelProcess = Start-Process -FilePath $TunnelExe -PassThru -WindowStyle Hidden `
      -ArgumentList "tunnel --no-autoupdate --url http://localhost:$Port --http-host-header localhost" `
      -RedirectStandardError $TunnelLog
    $script:tunnelStartedAt = Get-Date
    $script:onlineStatus = "starting"
    Write-Host "   Online link: starting up (takes a few seconds)..." -ForegroundColor Cyan
  } catch {
    Write-Host "   Couldn't start the online link: $($_.Exception.Message)" -ForegroundColor Yellow
    $script:onlineStatus = "failed"
  }
}

# Called about once a second: watches for the tunnel's public address
function Update-OnlineTunnel {
  if ($script:onlineStatus -ne "starting") { return }

  if ($script:tunnelProcess.HasExited) {
    Write-Host "   The online link stopped unexpectedly. Same Wi-Fi still works." -ForegroundColor Yellow
    $script:onlineStatus = "failed"
    return
  }

  # cloudflared keeps its log file open, so read it in "shared" mode
  $log = ""
  try {
    $stream = [System.IO.File]::Open($TunnelLog, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    $reader = New-Object System.IO.StreamReader($stream)
    $log = $reader.ReadToEnd()
    $reader.Close()
  } catch { }   # not created yet
  if ($log -match 'https://[a-z0-9-]+\.trycloudflare\.com') {
    $script:onlineBase = $Matches[0]
    $script:onlineStatus = "on"
    Write-Host ""
    Write-Host "   ONLINE (any Wi-Fi or data):  $($script:onlineBase)   code $RoomCode" -ForegroundColor Green
    Write-Host "   Host screen online:          $($script:onlineBase)/host   (host code $HostCode)" -ForegroundColor Cyan
    Write-Host ""
  } elseif (((Get-Date) - $script:tunnelStartedAt).TotalSeconds -gt 60) {
    Write-Host "   The online link didn't start (is this laptop online?). Same Wi-Fi still works." -ForegroundColor Yellow
    $script:onlineStatus = "failed"
  }
}

function Stop-OnlineTunnel {
  if ($script:tunnelProcess -and -not $script:tunnelProcess.HasExited) {
    try { $script:tunnelProcess.Kill() } catch { }
  }
}

# ---------------------------------------------------------
# State
# ---------------------------------------------------------

function Get-PlayerCount {
  $cutoff = (Get-Date).AddSeconds(-$PlayerTimeoutSeconds)
  foreach ($id in @($room.players.Keys)) {
    if ($room.players[$id] -lt $cutoff) { $room.players.Remove($id) }
  }
  return $room.players.Count
}

function Get-FastMoneyRemainingMs([string]$teamId) {
  $fm = $room.fm
  if (-not $teamId -or -not $fm.endsAt.ContainsKey($teamId)) { return 0 }
  return [int][Math]::Max(0, ($fm.endsAt[$teamId] - (Get-Date)).TotalMilliseconds)
}

function Test-FastMoneyTeamDone([string]$teamId) {
  $fm = $room.fm
  if (-not $fm.endsAt.ContainsKey($teamId)) { return $false }
  return [bool]$fm.finished[$teamId] -or (Get-FastMoneyRemainingMs $teamId) -eq 0
}

# What every phone may see: the clock and progress, never anyone's answers.
# Question texts are only included while a team is answering.
function Get-FastMoneyState {
  $fm = $room.fm
  if (-not $fm.active) { return @{ active = $false } }
  $turnTeamId = $fm.turnTeamId
  $turnOver = if ($turnTeamId) { Test-FastMoneyTeamDone $turnTeamId } else { $true }
  $answered = if ($turnTeamId) { @($fm.answers[$turnTeamId] | Where-Object { $_ }).Count } else { 0 }
  return @{
    active      = $true
    teamIds     = @($fm.teamIds)
    seconds     = $fm.seconds
    turnId      = $fm.turnId
    turnTeamId  = $turnTeamId
    remainingMs = Get-FastMoneyRemainingMs $turnTeamId
    turnOver    = $turnOver
    answererId  = $fm.answerer
    answered    = $answered
    doneTeamIds = @($fm.teamIds | Where-Object { Test-FastMoneyTeamDone $_ })
    questions   = @(if (-not $turnOver) { $fm.questions })
    # Only while the second team is answering, so their phone can say "already said"
    taken       = @(if (-not $turnOver -and $fm.teamIds.Count -gt 1 -and $turnTeamId -eq $fm.teamIds[1]) { $fm.taken })
  }
}

function Get-FinalWagerState {
  $fw = $room.fw
  if (-not $fw.active) { return @{ active = $false } }
  return @{
    active        = $true
    phase         = $fw.phase
    category      = $fw.category
    maxes         = $fw.maxes
    lockedTeamIds = @($fw.wagers.Keys)
  }
}

# What every phone may see — never answers or wager amounts
function Get-PublicState {
  return @{
    room       = $RoomCode
    open       = [bool]$room.open
    timeUp     = [bool]$room.timeUp
    locked     = [bool]$room.locked
    winner     = $room.winner
    buzzId     = $room.buzzId
    teams      = @($room.teams)
    blocked    = @($room.blocked)
    players    = Get-PlayerCount
    finalWager = Get-FinalWagerState
    fastMoney  = Get-FastMoneyState
    theme      = $room.theme
    commandSeq = $room.commandSeq   # the game fetches new host commands when this changes
    joinBase   = Get-JoinBase       # the address the game shows players
  }
}

# ---------------------------------------------------------
# Helpers
# ---------------------------------------------------------

function Limit-Text($value, [int]$maxLength) {
  $text = if ($null -eq $value) { "" } else { [string]$value }
  if ($text.Length -gt $maxLength) { $text = $text.Substring(0, $maxLength) }
  return $text
}

function Get-WholeNumber($value) {
  try { return [int][Math]::Round([double]$value) } catch { return 0 }
}

function Send-Bytes($context, [byte[]]$bytes, [string]$contentType, [int]$status = 200, [string]$cache = "no-store") {
  $response = $context.Response
  $response.StatusCode = $status
  $response.ContentType = $contentType
  $response.Headers["Cache-Control"] = $cache
  $response.ContentLength64 = $bytes.Length
  if ($context.Request.HttpMethod -ne "HEAD") { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
}

function Send-Json($context, $data, [int]$status = 200) {
  $json = if ($null -eq $data) { "null" } else { ConvertTo-Json -InputObject $data -Depth 12 -Compress }
  Send-Bytes $context ([System.Text.Encoding]::UTF8.GetBytes($json)) "application/json; charset=utf-8" $status
}

function Send-Text($context, [string]$text, [int]$status) {
  Send-Bytes $context ([System.Text.Encoding]::UTF8.GetBytes($text)) "text/plain; charset=utf-8" $status
}

# The game sends JSON as plain text, so any body is read as JSON ($null if empty or broken)
function Read-JsonBody($context) {
  $reader = New-Object System.IO.StreamReader($context.Request.InputStream, [System.Text.Encoding]::UTF8)
  $body = $reader.ReadToEnd()
  $reader.Close()
  if (-not $body) { return $null }
  try { return ConvertFrom-Json $body } catch { return $null }
}

# Only a JSON object counts (not a list, text or number)
function Get-ObjectOrNull($value) {
  if ($value -is [System.Management.Automation.PSCustomObject]) { return $value }
  return $null
}

# ---------------------------------------------------------
# Files (the game, the buzzer page, the host page)
# ---------------------------------------------------------
$MimeTypes = @{
  ".html"  = "text/html; charset=utf-8"
  ".css"   = "text/css; charset=utf-8"
  ".js"    = "text/javascript; charset=utf-8"
  ".json"  = "application/json; charset=utf-8"
  ".svg"   = "image/svg+xml"
  ".png"   = "image/png"
  ".jpg"   = "image/jpeg"
  ".jpeg"  = "image/jpeg"
  ".gif"   = "image/gif"
  ".webp"  = "image/webp"
  ".ico"   = "image/x-icon"
  ".mp3"   = "audio/mpeg"
  ".woff2" = "font/woff2"
}

$PageAliases = @{
  "/"      = "buzzer/index.html"   # players: enter the code
  "/play"  = "index.html"          # the game itself (this laptop)
  "/buzz"  = "buzzer/index.html"
  "/buzz/" = "buzzer/index.html"
  "/host"  = "host/index.html"
  "/host/" = "host/index.html"
}

function Send-ProjectFile($context, [string]$urlPath) {
  # /play/ would break the game's links to its files: use /play
  if ($urlPath -eq "/play/") { $context.Response.Redirect("/play"); return }

  if ($PageAliases.ContainsKey($urlPath)) {
    $relative = $PageAliases[$urlPath]
  } else {
    try { $relative = [Uri]::UnescapeDataString($urlPath).TrimStart('/') } catch { Send-Text $context "Bad address" 400; return }
  }

  # Never serve hidden files (.git) or the server scripts
  if ($relative -match '(^|[/\\])\.' -or $relative -match '^server[/\\]' -or $relative -eq "") {
    Send-Text $context "Not found" 404; return
  }

  $fullPath = [System.IO.Path]::GetFullPath((Join-Path $ProjectRoot $relative))
  $insideProject = $fullPath.StartsWith($ProjectRoot + [System.IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)
  if (-not $insideProject -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
    Send-Text $context "Not found" 404; return
  }

  $extension = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
  $contentType = if ($MimeTypes.ContainsKey($extension)) { $MimeTypes[$extension] } else { "application/octet-stream" }
  # Pages and code always come fresh (so edits show up on reload); pictures and sounds can be kept
  $cache = if ($extension -in ".html", ".js", ".css") { "no-cache" } else { "public, max-age=86400" }
  Send-Bytes $context ([System.IO.File]::ReadAllBytes($fullPath)) $contentType 200 $cache
}

# ---------------------------------------------------------
# API
# ---------------------------------------------------------
function Send-Forbidden($context) { Send-Json $context @{ error = "Only the host can do that" } 403 }

function Handle-Api($context) {
  $request = $context.Request
  $path = $request.Url.AbsolutePath
  $method = $request.HttpMethod
  $query = $request.QueryString

  # The game asks for the room when it opens. Only the browser on this
  # laptop gets the host key (phones and the online link never do).
  if ($path -eq "/api/rooms" -and $method -eq "POST") {
    $null = Read-JsonBody $context
    if (-not (Test-IsLocalBrowser $request)) { Send-Forbidden $context; return }
    Send-Json $context @{ room = $RoomCode; hostKey = $HostKey; hostCode = $HostCode }; return
  }

  if ([string]$query["room"] -ne $RoomCode) {   # -ne ignores upper/lower case
    Send-Json $context @{ error = "No game with that code" } 404; return
  }

  # Phones say who they are when they check in, so they can be counted
  $playerId = $query["player"]
  if ($playerId) { $room.players[(Limit-Text $playerId 40)] = Get-Date }

  $body = if ($method -eq "POST") { Read-JsonBody $context } else { $null }
  $isHost = $request.Headers["X-Host-Key"] -eq $HostKey
  $route = "$method $path"

  switch ($route) {
    # --- Players ------------------------------------------------------
    "GET /api/state" { Send-Json $context (Get-PublicState); return }

    "POST /api/buzz" {
      $teamId = if ($body) { [string]$body.teamId } else { "" }
      $team = $room.teams | Where-Object { $_.id -eq $teamId } | Select-Object -First 1
      if (-not $team) { Send-Json $context @{ accepted = $false; reason = "unknown team" } 400; return }

      # First one in wins — requests are handled one at a time, so this is fair
      $accepted = $false
      if ($room.open -and -not $room.locked -and $room.blocked -notcontains $team.id) {
        $room.locked = $true
        $room.winner = @{ id = $team.id; name = $team.name; color = $team.color }
        $room.buzzId = $room.buzzId + 1
        $accepted = $true
        Write-Host ("  BUZZ!  {0}   ({1})" -f $team.name, (Get-Date -Format "HH:mm:ss")) -ForegroundColor Yellow
      }
      Send-Json $context @{ accepted = $accepted; state = (Get-PublicState) }; return
    }

    # A phone locks in (or changes) its team's wager, until the question is shown
    "POST /api/fw/wager" {
      $fw = $room.fw
      $teamId = if ($body) { Limit-Text $body.teamId 40 } else { "" }
      $accepted = [bool]($fw.active -and $fw.phase -eq "wager" -and $teamId -and $fw.maxes.ContainsKey($teamId))
      $amount = 0
      if ($accepted) {
        $amount = [Math]::Max(0, [Math]::Min([int]$fw.maxes[$teamId], (Get-WholeNumber $body.amount)))
        $fw.wagers[$teamId] = $amount
      }
      Send-Json $context @{ accepted = $accepted; amount = $amount; finalWager = (Get-FinalWagerState) }; return
    }

    # A phone sends one Fast Money answer (and says when it's finished all five).
    # Only the answering team, only one phone per team, only in time.
    "POST /api/fm/answer" {
      $fm = $room.fm
      $teamId = if ($body) { Limit-Text $body.teamId 40 } else { "" }
      $phoneId = if ($body) { Limit-Text $body.playerId 40 } else { "" }
      $index = if ($body) { Get-WholeNumber $body.index } else { -1 }
      $inTime = $teamId -and $fm.endsAt.ContainsKey($teamId) -and (Get-Date) -lt $fm.endsAt[$teamId].AddSeconds($FastMoneyGraceSeconds)

      $accepted = [bool]($fm.active -and $teamId -and $teamId -eq $fm.turnTeamId -and $inTime -and -not $fm.finished[$teamId] -and
        (-not $fm.answerer -or $fm.answerer -eq $phoneId))
      if ($accepted) {
        $fm.answerer = $phoneId
        if ($index -ge 0 -and $index -lt $fm.answers[$teamId].Count -and $null -ne $body.answer) {
          $fm.answers[$teamId][$index] = (Limit-Text $body.answer 60).Trim()
        }
        if ($body.finished) { $fm.finished[$teamId] = $true }
      }
      Send-Json $context @{ accepted = $accepted; fastMoney = (Get-FastMoneyState) }; return
    }

    # --- The host's phone (needs the 4-digit host code) ----------------
    "GET /api/host" {
      if ($query["code"] -ne $HostCode) { Send-Json $context @{ error = "wrong code" } 403; return }
      Send-Json $context @{
        question = $room.hostQuestion
        locked   = [bool]$room.locked
        winner   = $room.winner
        control  = $room.controlInfo
        theme    = $room.theme
      }; return
    }

    # { action: "goto", target, round } / { action: "fwPick", categoryIndex, questionIndex }
    # / { action: "fwRandom" } / { action: "score", teamId, amount }
    "POST /api/host/command" {
      if ($query["code"] -ne $HostCode) { Send-Json $context @{ error = "wrong code" } 403; return }
      $b = if ($body) { $body } else { [pscustomobject]@{} }
      $optionalNumber = { param($value) if ($null -eq $value) { $null } else { Get-WholeNumber $value } }
      $room.commandSeq = $room.commandSeq + 1
      $command = @{
        id            = $room.commandSeq
        action        = Limit-Text $b.action 20
        target        = Limit-Text $b.target 20
        round         = & $optionalNumber $b.round
        categoryIndex = & $optionalNumber $b.categoryIndex
        questionIndex = & $optionalNumber $b.questionIndex
        teamId        = Limit-Text $b.teamId 40
        amount        = [Math]::Max(-100000, [Math]::Min(100000, (Get-WholeNumber $b.amount)))
      }
      $room.commands = @(@($room.commands) + $command | Select-Object -Last 20)
      Send-Json $context @{ ok = $true; id = $room.commandSeq }; return
    }
  }

  # --- Everything below is the host's game only --------------------
  if (-not $isHost) {
    if ($route -match '^(GET|POST) /api/') { Send-Forbidden $context } else { Send-Json $context @{ error = "Not found" } 404 }
    return
  }

  switch ($route) {
    "POST /api/teams" {
      $room.teams = @($body | Where-Object { $_ } | Select-Object -First 8 | ForEach-Object {
        @{
          id    = Limit-Text $_.id 40
          name  = Limit-Text $_.name 24
          color = if ([string]$_.color -match '^#[0-9a-fA-F]{6}$') { [string]$_.color } else { "#f4c76a" }
        }
      })
      Send-Json $context (Get-PublicState); return
    }

    # The game says whether a question is up, and which teams stay locked out
    "POST /api/unlock" {
      $room.open = [bool]($body -and $body.open)
      $room.timeUp = [bool]($body -and $body.timeUp)
      $room.blocked = @(if ($body -and $body.blocked) { $body.blocked | ForEach-Object { Limit-Text $_ 40 } })
      if ($room.locked) {
        $room.locked = $false
        $room.winner = $null
        $room.buzzId = $room.buzzId + 1
      }
      Send-Json $context (Get-PublicState); return
    }

    # The theme color (THEME_COLOR in questions.js); {} = the original red
    "POST /api/theme" {
      $room.theme = $null
      if ($body -and $null -ne $body.hue -and $null -ne $body.saturation -and $null -ne $body.lightness) {
        try {
          $room.theme = @{ hue = [double]$body.hue; saturation = [double]$body.saturation; lightness = [double]$body.lightness }
        } catch { }
      }
      Send-Json $context @{ ok = $true }; return
    }

    # The open question and its answer, for the host's phone (null = back on the board)
    "POST /api/question" {
      $room.hostQuestion = Get-ObjectOrNull $body
      Send-Json $context @{ ok = $true }; return
    }

    "GET /api/host-info" { Send-Json $context @{ code = $HostCode }; return }

    # Final Wager: the chosen category, and how much each team may wager
    "POST /api/fw/setup" {
      $maxes = @{}
      if ($body -and $body.maxes) {
        foreach ($property in $body.maxes.PSObject.Properties) {
          $maxes[(Limit-Text $property.Name 40)] = [Math]::Max(0, (Get-WholeNumber $property.Value))
        }
      }
      $room.fw = @{ active = $true; phase = "wager"; category = (Limit-Text $body.category 80); maxes = $maxes; wagers = @{} }
      Send-Json $context (Get-FinalWagerState); return
    }

    # "question" = wagers are locked in; "reveal" = answering is over
    "POST /api/fw/phase" {
      $room.fw.phase = if ($body) { Limit-Text $body.phase 20 } else { "" }
      Send-Json $context (Get-FinalWagerState); return
    }

    # The secret wagers — only the host's game can ask
    "GET /api/fw/results" { Send-Json $context @{ wagers = $room.fw.wagers }; return }

    "POST /api/fw/end" {
      $room.fw.active = $false
      Send-Json $context (Get-FinalWagerState); return
    }

    # --- Fast Money: the host's game runs it ---------------------------

    # Fast Money begins: the two teams (in order), the questions, the time limit
    "POST /api/fm/setup" {
      $room.fm = @{
        active     = $true
        teamIds    = @(if ($body) { $body.teamIds | Select-Object -First 2 | ForEach-Object { Limit-Text $_ 40 } })
        questions  = @(if ($body) { $body.questions | Select-Object -First 20 | ForEach-Object { Limit-Text $_ 300 } })
        seconds    = [Math]::Max(5, [Math]::Min(600, (Get-WholeNumber $body.seconds)))
        turnId     = $room.fm.turnId
        turnTeamId = $null
        endsAt     = @{}
        finished   = @{}
        answerer   = $null
        answers    = @{}
        taken      = @()
      }
      Send-Json $context (Get-FastMoneyState); return
    }

    # The first team's answers (and what they matched), so the second team can't repeat them
    "POST /api/fm/taken" {
      $room.fm.taken = @(if ($body) { $body.taken })
      Send-Json $context @{ ok = $true }; return
    }

    # A team's turn starts now: their phones show the questions and the clock
    "POST /api/fm/start" {
      $fm = $room.fm
      $teamId = if ($body) { Limit-Text $body.teamId 40 } else { "" }
      $fm.turnId = $fm.turnId + 1
      $fm.turnTeamId = $teamId
      $fm.endsAt[$teamId] = (Get-Date).AddSeconds($fm.seconds)
      $fm.finished[$teamId] = $false
      $fm.answerer = $null
      $fm.answers[$teamId] = @($fm.questions | ForEach-Object { "" })
      Write-Host ("  FAST MONEY: turn started ({0})" -f (Get-Date -Format "HH:mm:ss")) -ForegroundColor Yellow
      Send-Json $context (Get-FastMoneyState); return
    }

    # The host ends the current turn early
    "POST /api/fm/stop" {
      if ($room.fm.turnTeamId) { $room.fm.endsAt[$room.fm.turnTeamId] = Get-Date }
      Send-Json $context (Get-FastMoneyState); return
    }

    # Everyone's answers — only the host's game can ask
    "GET /api/fm/results" { Send-Json $context @{ answers = $room.fm.answers }; return }

    # Fast Money is over
    "POST /api/fm/end" {
      $room.fm.active = $false
      $room.fm.turnTeamId = $null
      Send-Json $context (Get-FastMoneyState); return
    }

    # The game collects the host-phone commands it hasn't run yet
    "GET /api/commands" {
      $after = Get-WholeNumber $query["after"]
      Send-Json $context @{ commands = @($room.commands | Where-Object { $_.id -gt $after }) }; return
    }

    # The game says what's on screen, for the host's phone
    "POST /api/control" {
      $room.controlInfo = Get-ObjectOrNull $body
      Send-Json $context @{ ok = $true }; return
    }
  }

  Send-Json $context @{ error = "Not found" } 404
}

function Handle-Request($context) {
  $path = $context.Request.Url.AbsolutePath
  $method = $context.Request.HttpMethod
  if ($path.StartsWith("/api/")) { Handle-Api $context; return }
  if ($method -eq "GET" -or $method -eq "HEAD") { Send-ProjectFile $context $path; return }
  Send-Text $context "Not found" 404
}

# ---------------------------------------------------------
# Start listening
# ---------------------------------------------------------
function New-Listener([string]$prefix) {
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add($prefix)
  $listener.Start()
  return $listener
}

function Get-ListenerErrorCode($errorRecord) {
  $exception = $errorRecord.Exception
  while ($exception.InnerException) { $exception = $exception.InnerException }
  if ($exception -is [System.Net.HttpListenerException]) { return $exception.ErrorCode }
  return -1
}

$script:lanReady = $false
$listener = $null

try {
  if ($LocalOnly) {
    $listener = New-Listener "http://localhost:$Port/"
  } else {
    $listener = New-Listener "http://+:$Port/"
    $script:lanReady = $true
  }
} catch {
  $code = Get-ListenerErrorCode $_
  if ($code -eq 183 -or $code -eq 32) {
    Write-Host "Port $Port is already in use. Is the buzzer already running in another window?" -ForegroundColor Red
    Read-Host "Press Enter to close"
    exit 1
  }

  # Access denied: Windows hasn't given permission for phones to connect yet
  Write-Host ""
  Write-Host "First-time setup: Windows needs your permission so phones can connect." -ForegroundColor Cyan
  Write-Host "Click YES on the popup that appears." -ForegroundColor Cyan
  try {
    $setupScript = Join-Path $PSScriptRoot "setup-buzzer.ps1"
    Start-Process powershell.exe -Verb RunAs -Wait -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$setupScript`" -Port $Port"
  } catch {
    Write-Host "Setup was cancelled." -ForegroundColor Yellow
  }

  try {
    $listener = New-Listener "http://+:$Port/"
    $script:lanReady = $true
  } catch {
    # Last resort: this laptop only (the game works, phones can't connect)
    $listener = New-Listener "http://localhost:$Port/"
    Write-Host ""
    Write-Host "Phones can't connect yet (setup didn't finish), but the game still works on this laptop." -ForegroundColor Yellow
  }
}

# ---------------------------------------------------------
# Running
# ---------------------------------------------------------
$gameUrl = "http://localhost:$Port/play"
Write-Host ""
Write-Host "  ============================================" -ForegroundColor Magenta
Write-Host "   Panalo! BUZZER IS RUNNING" -ForegroundColor Yellow
Write-Host "  ============================================" -ForegroundColor Magenta
Write-Host "   Game (this laptop):  $gameUrl" -ForegroundColor White
Write-Host "   Game code:           $RoomCode" -ForegroundColor White
foreach ($base in (Get-LanBases)) {
  Write-Host "   Players (Wi-Fi):     $base" -ForegroundColor Green
}
foreach ($base in (Get-LanBases)) {
  Write-Host "   Host screen:         $base/host   (host code $HostCode)" -ForegroundColor Cyan
}
if (-not $script:lanReady) {
  Write-Host "   Players: not available (see message above)" -ForegroundColor Yellow
} elseif ((Get-LanBases).Count -eq 0) {
  Write-Host "   Players: no Wi-Fi address found - is this laptop connected to Wi-Fi?" -ForegroundColor Yellow
}
Write-Host ""
Write-Host "   Keep this window open during the game. Close it to stop." -ForegroundColor Gray
Write-Host ""

if (-not $NoOnline) { Start-OnlineTunnel }
Write-Host ""

if (-not $NoBrowser) { Start-Process $gameUrl }   # open the game in the default browser

try {
  while ($listener.IsListening) {
    # Wait for the next request in short slices so Ctrl+C still works
    $pending = $listener.BeginGetContext($null, $null)
    $ticks = 0
    while (-not $pending.AsyncWaitHandle.WaitOne(250)) {
      $ticks++
      if ($ticks % 4 -eq 0) { Update-OnlineTunnel }
    }
    Update-OnlineTunnel
    $context = $listener.EndGetContext($pending)

    try {
      Handle-Request $context
    } catch {
      Write-Host "  Problem handling $($context.Request.Url.AbsolutePath): $($_.Exception.Message)" -ForegroundColor Red
      try { Send-Text $context "Server error" 500 } catch { }
    } finally {
      try { $context.Response.Close() } catch { }
    }
  }
} finally {
  Stop-OnlineTunnel
  $listener.Stop()
  $listener.Close()
}
