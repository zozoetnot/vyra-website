# VYRA Update Manifest Documentation

## Overview

This directory contains JSON manifest files for VYRA's automatic update system. The updater reads these manifests to determine if new versions are available and to download updates.

## Files

### `latest.json`

Contains information about the latest VYRA release. Used by the updater to check for the most recent version.

**Schema:**
```json
{
  "version": "2.4.0",
  "timestamp": "2026-12-26T10:00:00Z",
  "release_notes": "Summary of changes...",
  "download_url": "https://github.com/.../VYRA-x.y.z.exe",
  "sha256": "64-character-hex-hash",
  "size_bytes": 15728640,
  "min_supported_version": "2.0.0",
  "changelog_url": "https://vyra.dev/releases.html",
  "issues_url": "https://github.com/your-org/vyra/issues"
}
```

### `releases.json`

Array of all past releases. Each release object follows the same schema as `latest.json` without `min_supported_version`, `changelog_url`, and `issues_url` (these are optional for historical releases).

## Manifest Structure

### Required Fields

All fields are required unless otherwise noted:

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `version` | string | Version in semver format (e.g., "2.4.0") | "2.4.0" |
| `timestamp` | string | ISO 8601 timestamp | "2026-12-25T16:44:00Z" |
| `release_notes` | string | Markdown-formatted changelog | See examples |
| `download_url` | string | Direct link to .exe installer | GitHub release URL |
| `sha256` | string | 64-character lowercase hex SHA-256 hash | `a1b2c3...` |
| `size_bytes` | integer | File size in bytes | 15728640 |
| `min_supported_version` | string | Oldest version this update supports | "2.0.0" |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `changelog_url` | string | URL to full changelog page |
| `issues_url` | string | URL to report issues |

## How to Update for New Releases

1. **Build the new version** and generate the installer (e.g., `VYRA-x.y.z.exe`)

2. **Calculate SHA-256 hash:**
   ```powershell
   # PowerShell
   Get-FileHash -Path "VYRA-x.y.z.exe" -Algorithm SHA256 | Select-Object -ExpandProperty Hash
   ```

3. **Update `latest.json`:**
   - Set `version` to new version (e.g., "2.5.0")
   - Set `timestamp` to current ISO timestamp
   - Update `release_notes` with v2.5.0 changelog
   - Set `download_url` to the GitHub release URL
   - Set `sha256` to the calculated hash (64 hex characters, lowercase)
   - Set `size_bytes` to the file size
   - Keep `min_supported_version` as-is (unless dropping support for older versions)

4. **Append to `releases.json`:**
   - Add new release object at the beginning of the array
   - Follow the same pattern as `latest.json` (without `min_supported_version` if not applicable)

5. **Deploy** the updated JSON files to your hosting (see Hosting section below)

## Hosting Instructions

### GitHub Pages

1. Place `latest.json` and `releases.json` in the repository root
2. Enable GitHub Pages in repository settings
3. Files will be accessible at:
   - `https://<username>.github.io/<repo>/latest.json`
   - `https://<username>.github.io/<repo>/releases.json`

**For custom domain:**
- `https://vyra.dev/latest.json`

### Netlify

1. Drag and drop the directory containing JSON files, or
2. Use Netlify CLI: `netlify deploy --prod`

JSON files are served automatically with correct `application/json` content type.

### Vercel

1. Deploy via `vercel deploy`
2. JSON files work out of the box with zero configuration

### Any Static Hosting

Ensure:
- Files are served with `Content-Type: application/json` header
- CORS headers allow requests from `https://vyra.dev` (if applicable)
- Files are at the root of your domain (e.g., `https://vyra.dev/latest.json`)

## How the Updater Reads `latest.json`

The updater in `vyra/services/updater.py` performs these steps:

1. **Fetch latest.json** from the configured URL
2. **Parse version** - Extract the `version` field
3. **Check if update needed** - Compare `manifest.version` vs current version using semver comparison
4. **Minimum version check** - Ensure `manifest.min_supported_version` ≤ current version
5. **Download** - Downloads from `manifest.download_url`
6. **Verify SHA-256** - Computes hash and compares with `manifest.sha256`
7. **Install** - Executes installer with appropriate flags

**Important**: The updater MUST verify the SHA-256 hash before executing the installer to prevent man-in-the-middle attacks.

## Security Considerations

### SHA-256 Verification

The updater **MUST** verify the SHA-256 hash before executing the installer to prevent:

- Man-in-the-middle attacks
- Compromised download servers
- Accidental file corruption

The hash must be exactly 64 lowercase hexadecimal characters.

### HTTPS Required

Always use `https://` URLs for downloads. HTTP is vulnerable to tampering.

### Origin Verification

The updater should only accept manifests from trusted origins (configured via `UPDATE_MANIFEST_URL` in `vyra/branding.py`).

## Testing

### Local Testing

1. Place JSON files in a local web server directory
2. Start local server: `python -m http.server 8000`
3. Modify updater to use `http://localhost:8000/latest.json`
4. Test version comparison logic
5. Test SHA-256 verification

### Validate JSON

```powershell
# Validate JSON syntax
Get-Content latest.json | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Check required fields exist
$manifest = Get-Content latest.json | ConvertFrom-Json
@('version', 'timestamp', 'release_notes', 'download_url', 'sha256', 'size_bytes', 'min_supported_version') | ForEach-Object {
    Write-Host "$_ exists: $($manifest.PSObject.Properties.Name -contains $_)"
}
```

### Verify SHA-256 Format

```powershell
# Ensure SHA-256 is exactly 64 lowercase hex characters
$sha256 = $manifest.sha256
if ($sha256 -match '^[a-f0-9]{64}$') {
    Write-Host "SHA-256 format is valid"
} else {
    Write-Host "SHA-256 format is INVALID. Expected 64 lowercase hex chars."
}
```

## Troubleshooting

### Common Issues

1. **Updater can't fetch manifest**
   - Check hosting is accessible
   - Verify CORS headers (if applicable)
   - Ensure HTTPS is used

2. **SHA-256 verification fails**
   - Regenerate hash from actual downloaded file
   - Ensure hash is exactly 64 lowercase hex characters
   - Check for whitespace in JSON

3. **Version comparison doesn't work**
   - Use proper semver format (e.g., "2.4.0" not "v2.4.0")
   - Ensure version strings are comparable

### Debug Mode

Enable debug logging in updater to see:
- Downloaded manifest content
- Version comparison results
- SHA-256 calculation progress

## Version Policy

### Supported Versions

- `min_supported_version` should be set to the oldest version that can safely receive updates
- Currently: `"2.0.0"` (v2.0.0 and above)
- Versions before 2.0.0 are not supported for automatic updates

### Release Cadence

- Major releases: Quarterly
- Minor releases: Monthly
- Patches: As needed for critical bugs

---

**Last Updated:** 2026-12-26  
**VYRA Version:** 2.4.0
