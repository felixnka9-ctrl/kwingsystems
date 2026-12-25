[CmdletBinding()]
param(
    [string] $OutputPath,
    [string] $VendorPath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$publicRoot = Join-Path $projectRoot 'public'
$buildRoot = Join-Path $publicRoot 'build'
$manifestPath = Join-Path $buildRoot 'manifest.json'

if ([string]::IsNullOrWhiteSpace($VendorPath)) {
    $VendorPath = Join-Path $projectRoot 'vendor'
}

$VendorPath = [System.IO.Path]::GetFullPath($VendorPath)

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = Join-Path $PSScriptRoot ("kwings-cpanel-{0}.zip" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))
}

$OutputPath = [System.IO.Path]::GetFullPath($OutputPath)

function Assert-FileExists {
    param(
        [Parameter(Mandatory = $true)][string] $Path,
        [Parameter(Mandatory = $true)][string] $Description
    )

    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        throw "Required $Description is missing: $Path"
    }
}

function Assert-ManifestAsset {
    param(
        [Parameter(Mandatory = $true)][string] $AssetPath,
        [Parameter(Mandatory = $true)][string] $ManifestKey
    )

    $normalizedPath = $AssetPath.Replace('\', '/')

    if ([string]::IsNullOrWhiteSpace($normalizedPath) -or $normalizedPath.StartsWith('/') -or $normalizedPath -match '^[a-zA-Z]:' -or $normalizedPath.Split('/') -contains '..') {
        throw "The Vite manifest contains an unsafe asset path in '$ManifestKey'."
    }

    $resolvedPath = [System.IO.Path]::GetFullPath((Join-Path $buildRoot ($normalizedPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar))))
    $buildPrefix = $buildRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

    if (-not $resolvedPath.StartsWith($buildPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "The Vite manifest asset escapes public/build: $AssetPath"
    }

    Assert-FileExists -Path $resolvedPath -Description "Vite build asset referenced by '$ManifestKey'"
}

function Test-IncludedPackageFile {
    param(
        [Parameter(Mandatory = $true)][string] $ArchivePath,
        [Parameter(Mandatory = $true)][string] $SourceRoot
    )

    $path = $ArchivePath.Replace('\', '/')
    $segments = $path.Split('/')

    if ($segments | Where-Object { $_ -in @('.git', 'node_modules', 'tests', 'test', '__tests__', 'coverage') }) {
        return $false
    }

    if ($segments | Where-Object { $_ -in @('.cache', '.npm', '.yarn', '.pnpm-store') }) {
        return $false
    }

    $fileName = $segments[-1]

    if ($fileName -match '^\.env(?:\..*)?$' -or $fileName -match '\.(?:log|tmp|temp|bak|swp|sqlite(?:-.*)?|db)$' -or $fileName -in @('.DS_Store', 'Thumbs.db', 'desktop.ini', 'auth.json')) {
        return $false
    }

    if ($path -match '^storage/' -and $fileName -ne '.gitignore') {
        return $false
    }

    if ($path -match '^bootstrap/cache/' -and [System.IO.Path]::GetExtension($fileName) -eq '.php') {
        return $false
    }

    if ($path -match '^public/(?:hot|storage)(?:/|$)') {
        return $false
    }

    return $true
}

function Add-PackageDirectoryFiles {
    param(
        [Parameter(Mandatory = $true)][string] $SourceDirectory,
        [Parameter(Mandatory = $true)][string] $ArchivePrefix,
        [Parameter(Mandatory = $true)][AllowEmptyCollection()][System.Collections.Generic.List[object]] $FileList
    )

    if (-not (Test-Path -LiteralPath $SourceDirectory -PathType Container)) {
        throw "Required application folder is missing: $SourceDirectory"
    }

    if ($ArchivePrefix -eq 'storage') {
        $storagePlaceholder = Join-Path $SourceDirectory 'app/.gitignore'

        if (Test-Path -LiteralPath $storagePlaceholder -PathType Leaf) {
            $FileList.Add([pscustomobject]@{
                SourcePath = $storagePlaceholder
                ArchivePath = 'storage/.gitignore'
            })
        }

        $storageDirectoryPlaceholders = @(
            'app/.gitignore',
            'app/private/.gitignore',
            'app/public/.gitignore',
            'framework/.gitignore',
            'framework/cache/.gitignore',
            'framework/cache/data/.gitignore',
            'framework/cache/locks/.gitignore',
            'framework/sessions/.gitignore',
            'framework/views/.gitignore',
            'logs/.gitignore'
        )

        foreach ($relativePlaceholderPath in $storageDirectoryPlaceholders) {
            $placeholderPath = Join-Path $SourceDirectory ($relativePlaceholderPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar))

            if (Test-Path -LiteralPath $placeholderPath -PathType Leaf) {
                $FileList.Add([pscustomobject]@{
                    SourcePath = $placeholderPath
                    ArchivePath = 'storage/' + $relativePlaceholderPath
                })
            }
        }

        return
    }

    $sourcePrefix = $SourceDirectory.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
    $pendingDirectories = New-Object 'System.Collections.Generic.Stack[string]'
    $pendingDirectories.Push($SourceDirectory)

    while ($pendingDirectories.Count -gt 0) {
        $directoryPath = $pendingDirectories.Pop()

        foreach ($entryPath in [System.IO.Directory]::EnumerateFileSystemEntries($directoryPath)) {
            $attributes = [System.IO.File]::GetAttributes($entryPath)

            if (($attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
                continue
            }

            $entryName = [System.IO.Path]::GetFileName($entryPath)
            $relativeToSource = $entryPath.Substring($sourcePrefix.Length)
            $archivePath = ($ArchivePrefix.TrimEnd('/') + '/' + $relativeToSource.Replace('\', '/')).TrimStart('/')

            if (($attributes -band [System.IO.FileAttributes]::Directory) -ne 0) {
                if ($entryName -in @('.git', 'node_modules', 'tests', 'test', '__tests__', 'coverage', '.cache', '.npm', '.yarn', '.pnpm-store')) {
                    continue
                }

                $pendingDirectories.Push($entryPath)
                continue
            }

            if (Test-IncludedPackageFile -ArchivePath $archivePath -SourceRoot $SourceDirectory) {
                $FileList.Add([pscustomobject]@{
                    SourcePath = $entryPath
                    ArchivePath = $archivePath
                })
            }
        }
    }
}

function Get-ZipText {
    param([Parameter(Mandatory = $true)][System.IO.Compression.ZipArchiveEntry] $Entry)

    if ($Entry.Length -gt 5000000) {
        return ''
    }

    $stream = $Entry.Open()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8, $true)

    try {
        return $reader.ReadToEnd()
    } finally {
        $reader.Dispose()
        $stream.Dispose()
    }
}

Assert-FileExists -Path $manifestPath -Description 'Vite build manifest'
Assert-FileExists -Path (Join-Path $VendorPath 'autoload.php') -Description 'Composer autoloader'
Assert-FileExists -Path (Join-Path $VendorPath 'composer/installed.json') -Description 'Composer installed package manifest'
Assert-FileExists -Path (Join-Path $projectRoot 'artisan') -Description 'Laravel artisan entry point'
Assert-FileExists -Path (Join-Path $projectRoot 'composer.json') -Description 'Laravel Composer application metadata'
Assert-FileExists -Path (Join-Path $projectRoot 'index.php') -Description 'Root document-root compatibility front controller'
Assert-FileExists -Path (Join-Path $projectRoot '.htaccess') -Description 'Root document-root compatibility rewrite and protection rules'
Assert-FileExists -Path (Join-Path $projectRoot 'bootstrap/app.php') -Description 'Laravel application bootstrap'
Assert-FileExists -Path (Join-Path $publicRoot 'index.php') -Description 'Laravel public front controller'
Assert-FileExists -Path (Join-Path $publicRoot 'install.php') -Description 'cPanel first-run installer'
Assert-FileExists -Path (Join-Path $publicRoot '.htaccess') -Description 'Apache public rewrite rules'

$rootHtaccess = Get-Content -LiteralPath (Join-Path $projectRoot '.htaccess') -Raw

if (-not $rootHtaccess.Contains('composer\.(?:json|lock)')) {
    throw 'The root .htaccess must block HTTP access to composer.json and composer.lock.'
}

$installed = Get-Content -LiteralPath (Join-Path $VendorPath 'composer/installed.json') -Raw | ConvertFrom-Json
$developmentPackages = @($installed.'dev-package-names')

if ($installed.dev -or $developmentPackages.Count -gt 0) {
    $examples = ($developmentPackages | Select-Object -First 5) -join ', '
    throw "The vendor folder contains Composer development dependencies$(if ($examples) { ": $examples" }). Run 'composer install --no-dev --optimize-autoloader' locally, then package again. This script never runs Composer."
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$manifestEntries = @{}

foreach ($property in $manifest.PSObject.Properties) {
    $manifestEntries[$property.Name] = $property.Value
}

if ($manifestEntries.Count -eq 0) {
    throw 'The Vite manifest is empty.'
}

foreach ($manifestKey in $manifestEntries.Keys) {
    $entry = $manifestEntries[$manifestKey]

    foreach ($assetPropertyName in @('file', 'css', 'assets')) {
        $assetProperty = $entry.PSObject.Properties[$assetPropertyName]

        if ($null -eq $assetProperty) {
            continue
        }

        foreach ($assetPath in @($assetProperty.Value)) {
            Assert-ManifestAsset -AssetPath ([string] $assetPath) -ManifestKey $manifestKey
        }
    }

    foreach ($referencePropertyName in @('imports', 'dynamicImports')) {
        $referenceProperty = $entry.PSObject.Properties[$referencePropertyName]

        if ($null -eq $referenceProperty) {
            continue
        }

        foreach ($reference in @($referenceProperty.Value)) {
            if (-not $manifestEntries.ContainsKey([string] $reference)) {
                throw "The Vite manifest entry '$manifestKey' references missing manifest key '$reference'."
            }
        }
    }
}

if (Test-Path -LiteralPath $OutputPath) {
    throw "The output ZIP already exists; choose a new -OutputPath to avoid replacing it: $OutputPath"
}

$workingZipPath = $OutputPath + '.partial'

if (Test-Path -LiteralPath $workingZipPath) {
    throw "A previous interrupted package left a partial ZIP. Remove it or choose another output path: $workingZipPath"
}

$outputDirectory = Split-Path -Parent $OutputPath

if (-not (Test-Path -LiteralPath $outputDirectory -PathType Container)) {
    throw "The output directory does not exist: $outputDirectory"
}

$files = New-Object 'System.Collections.Generic.List[object]'
Write-Host 'Collecting private Laravel files, public assets, and production vendor files...'

foreach ($source in @(
    @{ Path = (Join-Path $projectRoot 'app'); Archive = 'app' },
    @{ Path = (Join-Path $projectRoot 'bootstrap'); Archive = 'bootstrap' },
    @{ Path = (Join-Path $projectRoot 'config'); Archive = 'config' },
    @{ Path = (Join-Path $projectRoot 'database/migrations'); Archive = 'database/migrations' },
    @{ Path = $publicRoot; Archive = 'public' },
    @{ Path = (Join-Path $projectRoot 'resources/views'); Archive = 'resources/views' },
    @{ Path = (Join-Path $projectRoot 'routes'); Archive = 'routes' },
    @{ Path = (Join-Path $projectRoot 'storage'); Archive = 'storage' },
    @{ Path = $VendorPath; Archive = 'vendor' }
)) {
    Write-Host "  Collecting $($source.Archive)/"
    Add-PackageDirectoryFiles -SourceDirectory $source.Path -ArchivePrefix $source.Archive -FileList $files
}

$files.Add([pscustomobject]@{
    SourcePath = Join-Path $projectRoot 'artisan'
    ArchivePath = 'artisan'
})

$files.Add([pscustomobject]@{
    SourcePath = Join-Path $projectRoot 'composer.json'
    ArchivePath = 'composer.json'
})

$files.Add([pscustomobject]@{
    SourcePath = Join-Path $projectRoot 'index.php'
    ArchivePath = 'index.php'
})

$files.Add([pscustomobject]@{
    SourcePath = Join-Path $projectRoot '.htaccess'
    ArchivePath = '.htaccess'
})

$requiredPackagePaths = @(
	'.htaccess',
	'index.php',
    'artisan',
    'composer.json',
    'config/view.php',
    'app/Models/User.php',
    'bootstrap/app.php',
    'database/migrations/0001_01_01_000000_create_users_table.php',
    'public/.htaccess',
    'public/index.php',
    'public/install.php',
    'public/build/manifest.json',
    'resources/views/app.blade.php',
    'routes/web.php',
    'storage/.gitignore',
	'storage/framework/.gitignore',
	'storage/framework/cache/.gitignore',
	'storage/framework/cache/data/.gitignore',
	'storage/framework/sessions/.gitignore',
	'storage/framework/views/.gitignore',
	'storage/logs/.gitignore',
    'vendor/autoload.php'
)

$packagePathSet = @{}

foreach ($file in $files) {
    $packagePathSet[$file.ArchivePath] = $true
}

foreach ($requiredPath in $requiredPackagePaths) {
    if (-not $packagePathSet.ContainsKey($requiredPath)) {
        throw "The package is missing a required path: $requiredPath"
    }
}

$setupKeyBytes = New-Object byte[] 32
$randomGenerator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$randomGenerator.GetBytes($setupKeyBytes)
$randomGenerator.Dispose()
$setupKey = ([System.BitConverter]::ToString($setupKeyBytes)).Replace('-', '').ToLowerInvariant()
$sha256 = [System.Security.Cryptography.SHA256]::Create()
$setupKeyHash = ([System.BitConverter]::ToString($sha256.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($setupKey)))).Replace('-', '').ToLowerInvariant()
$sha256.Dispose()

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$outputStream = $null
$archive = $null

try {
    Write-Host ("Writing compressed ZIP with {0} files..." -f $files.Count)
    $outputStream = [System.IO.File]::Open($workingZipPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
    $archive = [System.IO.Compression.ZipArchive]::new($outputStream, [System.IO.Compression.ZipArchiveMode]::Create, $false)

    foreach ($file in $files) {
        $entry = $archive.CreateEntry($file.ArchivePath, [System.IO.Compression.CompressionLevel]::Optimal)
        $inputStream = [System.IO.File]::OpenRead($file.SourcePath)
        $entryStream = $entry.Open()

        try {
            $inputStream.CopyTo($entryStream)
        } finally {
            $entryStream.Dispose()
            $inputStream.Dispose()
        }
    }

    $keyHashEntry = $archive.CreateEntry('deployment/setup-key.sha256', [System.IO.Compression.CompressionLevel]::Optimal)
    $keyHashStream = $keyHashEntry.Open()
    $keyHashWriter = New-Object System.IO.StreamWriter($keyHashStream, [System.Text.Encoding]::ASCII)

    try {
        $keyHashWriter.WriteLine($setupKeyHash)
    } finally {
        $keyHashWriter.Dispose()
        $keyHashStream.Dispose()
    }
} catch {
    if ($archive -ne $null) {
        $archive.Dispose()
    }

    if ($outputStream -ne $null) {
        $outputStream.Dispose()
    }

    if (Test-Path -LiteralPath $workingZipPath -PathType Leaf) {
        Remove-Item -LiteralPath $workingZipPath -Force
    }

    throw
} finally {
    if ($archive -ne $null) {
        $archive.Dispose()
    }

    if ($outputStream -ne $null) {
        $outputStream.Dispose()
    }
}

$readArchive = [System.IO.Compression.ZipFile]::OpenRead($workingZipPath)

try {
    Write-Host 'Validating ZIP contents and Vite asset references...'
    $archivePaths = @{}
    $blockedPathPattern = '(^|/)(?:\.git|node_modules|tests|test|__tests__|coverage|\.npm|\.cache)(/|$)|(^|/)\.env(?:\.[^/]*)?$'
    $blockedStorageRuntimeDataPattern = '^storage/(?:framework/(?:cache(?:/(?:data|locks))?|sessions|views)|logs)/'
    $blockedSecretFilePattern = '(?:^|/)(?:auth\.json|id_rsa(?:\.[^/]*)?|[^/]+\.(?:pem|p12|pfx|key|log|sqlite|db))$'
    $secretContentPattern = '-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|APP_KEY\s*=\s*base64:[A-Za-z0-9+/=]{32,}'

    foreach ($entry in $readArchive.Entries) {
        $archivePath = $entry.FullName.Replace('\', '/')

        if (
            $archivePath -match $blockedPathPattern -or
            $archivePath -match $blockedSecretFilePattern -or
            ($archivePath -match $blockedStorageRuntimeDataPattern -and [System.IO.Path]::GetFileName($archivePath) -ne '.gitignore')
        ) {
            throw "The ZIP contains an excluded or secret path: $archivePath"
        }

        $archivePaths[$archivePath] = $true

        if ($archivePath -match '\.(?:php|json|js|css|txt|xml|html|svg|md)$') {
            $contents = Get-ZipText -Entry $entry

            if ($contents -match $secretContentPattern -or $contents.Contains($setupKey)) {
                throw "The ZIP contains a possible credential or secret in: $archivePath"
            }
        }
    }

    foreach ($requiredPath in $requiredPackagePaths) {
        if (-not $archivePaths.ContainsKey($requiredPath)) {
            throw "The finished ZIP is missing a required path: $requiredPath"
        }
    }

    foreach ($manifestKey in $manifestEntries.Keys) {
        $entry = $manifestEntries[$manifestKey]

        foreach ($assetPropertyName in @('file', 'css', 'assets')) {
            $assetProperty = $entry.PSObject.Properties[$assetPropertyName]

            if ($null -eq $assetProperty) {
                continue
            }

            foreach ($assetPath in @($assetProperty.Value)) {
                $zipPath = 'public/build/' + ([string] $assetPath).Replace('\', '/')

                if (-not $archivePaths.ContainsKey($zipPath)) {
                    throw "The finished ZIP is missing a Vite asset referenced by '$manifestKey': $zipPath"
                }
            }
        }
    }

    $hashEntry = $readArchive.GetEntry('deployment/setup-key.sha256')

    if ($hashEntry -eq $null -or (Get-ZipText -Entry $hashEntry).Trim() -ne $setupKeyHash) {
        throw 'The finished ZIP does not contain the expected one-time setup key hash.'
    }
} catch {
    $readArchive.Dispose()

    if (Test-Path -LiteralPath $workingZipPath -PathType Leaf) {
        Remove-Item -LiteralPath $workingZipPath -Force
    }

    throw
} finally {
    if ($readArchive -ne $null) {
        $readArchive.Dispose()
    }
}

$finalArchivePath = [System.IO.Path]::GetFullPath($OutputPath)

if (Test-Path -LiteralPath $finalArchivePath) {
    Remove-Item -LiteralPath $workingZipPath -Force
    throw "The output ZIP appeared during packaging; no file was replaced: $finalArchivePath"
}

[System.IO.File]::Move($workingZipPath, $finalArchivePath)
$zipInfo = Get-Item -LiteralPath $OutputPath

Write-Host "Validated ZIP: $($zipInfo.FullName)"
Write-Host "Files packaged: $($archivePaths.Count)"
Write-Host ("ZIP size: {0:N1} MB" -f ($zipInfo.Length / 1MB))
Write-Host ''
Write-Host 'One-time cPanel setup key (save this value privately; it is not inside the ZIP):' -ForegroundColor Yellow
Write-Host $setupKey -ForegroundColor Yellow
Write-Host ''
Write-Host 'The package contains a production-only vendor tree, the public Vite build, and no local .env or development folders.'
