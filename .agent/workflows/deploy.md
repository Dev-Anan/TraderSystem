---
description: Deploy TraderSystem to Firebase Hosting
---

# Deploy to Firebase Hosting

This workflow deploys the TraderSystem application to Firebase Hosting.

## Prerequisites
- Firebase CLI installed (`firebase --version` to check)
- Logged in to Firebase (`firebase login:list` to verify)

## Steps

1. Navigate to the project directory
```bash
cd /Users/anan.dev/TraderSystem
```

// turbo
2. Deploy to Firebase Hosting
```bash
firebase deploy --only hosting
```

3. Verify deployment
   - Check the deployment URL: https://fir-realtimeweb-8ce12.web.app
   - Verify the application loads correctly

## Troubleshooting

If you encounter authentication errors:
```bash
firebase login --reauth
```

If you need to check which project is active:
```bash
cat .firebaserc
```

## Notes
- All files in the `public/` directory will be deployed
- The deployment typically takes 30-60 seconds
- The live URL is: https://fir-realtimeweb-8ce12.web.app
