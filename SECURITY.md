# Local secret configuration

This project uses DynamoDB Local. Its `test` AWS credentials are dummy values, not cloud credentials.

Before running Docker Compose, create an untracked root `.env` file:

```sh
umask 077
printf 'JWT_SECRET=%s\nENCRYPTION_KEY=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
docker compose up --build
```

Do not overwrite an existing .env file: preserve any existing configuration and generate missing keys separately. For direct backend execution, copy the appropriate .env.*.example into the backend working directory and populate the same keys. Google OAuth configuration is optional for local password authentication. Never use the local DynamoDB dummy credentials for AWS cloud resources.

Changing the signing key invalidates existing sessions; changing the encryption key makes previously encrypted OAuth tokens unreadable. Reconnect those integrations if needed.

Scan all reachable Git history before publishing:
```sh
docker run --rm -v "$PWD:/repo:ro" ghcr.io/gitleaks/gitleaks:latest git /repo --log-opts="--all" --redact
```

If a real secret is ever committed, revoke or rotate it immediately. Removing a file does not erase its history.
