$ErrorActionPreference = 'Stop'

$workspaceRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $workspaceRoot

$gitDirectory = [System.IO.Path]::GetFullPath((Join-Path $workspaceRoot '.git')).TrimEnd('\') + '\'
$sourcePrefix = 'WorkspaceAutoCommit'
$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $workspaceRoot
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]::LastWrite -bor
    [System.IO.NotifyFilters]::FileName -bor
    [System.IO.NotifyFilters]::DirectoryName -bor
    [System.IO.NotifyFilters]::Size
$watcher.EnableRaisingEvents = $true

foreach ($eventName in @('Changed', 'Created', 'Deleted', 'Renamed')) {
    Register-ObjectEvent -InputObject $watcher -EventName $eventName -SourceIdentifier "$sourcePrefix.$eventName" | Out-Null
}

Write-Host 'Watching for workspace changes; committing after 15 seconds without file activity.'
$lastChange = $null

try {
    while ($true) {
        $events = @(Get-Event -ErrorAction SilentlyContinue | Where-Object {
            $_.SourceIdentifier -like "$sourcePrefix.*"
        })

        if ($events.Count -gt 0) {
            $workspaceChanged = $false
            foreach ($event in $events) {
                $eventPath = $event.SourceEventArgs.FullPath
                if ($eventPath -and -not $eventPath.StartsWith($gitDirectory, [System.StringComparison]::OrdinalIgnoreCase)) {
                    $workspaceChanged = $true
                }
                Remove-Event -EventIdentifier $event.EventIdentifier
            }
            if ($workspaceChanged) {
                $lastChange = [DateTime]::UtcNow
            }
        }

        if ($null -ne $lastChange -and ([DateTime]::UtcNow - $lastChange).TotalSeconds -ge 15) {
            $status = @(& git status --porcelain=v1 --untracked-files=all)
            if ($LASTEXITCODE -ne 0) {
                throw 'git status failed.'
            }

            if ($status.Count -gt 0) {
                & git add --all
                if ($LASTEXITCODE -ne 0) {
                    throw 'git add failed.'
                }

                & git diff --cached --quiet --exit-code
                $diffExitCode = $LASTEXITCODE
                if ($diffExitCode -eq 1) {
                    $commitMessage = "Auto-commit $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
                    & git commit -m $commitMessage
                    if ($LASTEXITCODE -ne 0) {
                        throw 'git commit failed.'
                    }
                    Write-Host "Committed workspace changes: $commitMessage"
                }
                elseif ($diffExitCode -ne 0) {
                    throw 'git diff failed.'
                }
            }

            $lastChange = $null
        }

        Start-Sleep -Seconds 1
    }
}
finally {
    $watcher.EnableRaisingEvents = $false
    $watcher.Dispose()
    Get-Event | Where-Object { $_.SourceIdentifier -like "$sourcePrefix.*" } | Remove-Event
    Get-EventSubscriber | Where-Object { $_.SourceIdentifier -like "$sourcePrefix.*" } | Unregister-Event
}
