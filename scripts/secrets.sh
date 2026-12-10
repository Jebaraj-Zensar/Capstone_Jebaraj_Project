#!/bin/sh
# Stores or checks capstone secrets in the macOS Keychain (encrypted), so they need not sit in .env.
#   npm run secrets:store -- GITHUB_TOKEN   asks for the value (hidden input) and saves it
#   npm run secrets:import -- GITHUB_TOKEN  moves the value from .env into the Keychain
#   npm run secrets:check                   shows which secrets are stored (never their values)
#   npm run secrets:remove -- GITHUB_TOKEN  deletes the stored value
# CI does not use this: there the token comes from the encrypted GitHub Actions secret.
set -e
SERVICE=aiqe-capstone
NAMES="GITHUB_TOKEN GITHUB_PASSWORD GITHUB_TOTP_SECRET"

if [ "$(uname)" != "Darwin" ]; then
  echo "The Keychain is only available on macOS. Use .env (git-ignored) instead."; exit 1
fi

case "$1" in
  store)
    name="${2:-GITHUB_TOKEN}"
    echo "Paste the value for $name (it will not be shown), press Enter, then paste it again."
    # -w as the last option makes 'security' prompt for the value, so it never appears in shell history.
    security add-generic-password -U -s "$SERVICE" -a "$name" -l "AIQE capstone $name" -w
    echo "Stored $name in the Keychain. Now delete its line from .env."
    ;;
  check)
    for name in $NAMES; do
      if security find-generic-password -s "$SERVICE" -a "$name" >/dev/null 2>&1; then
        echo "$name: stored in Keychain"
      else
        echo "$name: not in Keychain"
      fi
      if grep -Eq "^$name=.+" .env 2>/dev/null && ! grep -Eq "^$name=(your_[a-z_]+)?$" .env; then
        echo "  warning: $name also has a value in .env (plain text): delete that line"
      fi
    done
    ;;
  import)
    # Moves a value that is already in .env into the Keychain, then empties its line in .env.
    name="${2:-GITHUB_TOKEN}"
    value=$(grep -E "^$name=" .env 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//')
    case "$value" in
      ""|your_*) echo "No real $name value found in .env. Use: npm run secrets:store -- $name"; exit 1 ;;
    esac
    security add-generic-password -U -s "$SERVICE" -a "$name" -l "AIQE capstone $name" -w "$value"
    sed -i '' "s/^$name=.*/$name=/" .env
    echo "Moved $name from .env into the Keychain. Its line in .env is now empty."
    ;;
  remove)
    name="${2:-GITHUB_TOKEN}"
    security delete-generic-password -s "$SERVICE" -a "$name" >/dev/null && echo "Removed $name from the Keychain."
    ;;
  *)
    echo "Usage: sh scripts/secrets.sh store|import|check|remove [NAME]"; exit 1
    ;;
esac
