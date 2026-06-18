# Upload this app to GitHub

Repository: https://github.com/Yakovolf/Pedtrack.git

## Mac / Linux

Open Terminal inside this folder and run:

```bash
./push-to-github.sh
```

## Windows PowerShell

Open PowerShell inside this folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\push-to-github.ps1
```

## What happens

The script will:

1. Initialize Git if needed.
2. Connect this folder to `https://github.com/Yakovolf/Pedtrack.git`.
3. Commit the app files.
4. Push them to GitHub.

GitHub may ask you to sign in. Do not paste passwords or personal access tokens into ChatGPT.

After the upload, open:

https://github.com/Yakovolf/Pedtrack

Then you can deploy the repo with Vercel, Render, Railway, or another Node-compatible host.
